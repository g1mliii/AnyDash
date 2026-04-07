import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { WidgetContainer } from './WidgetContainer';
import { WidgetContextMenuProvider } from './WidgetContextMenuProvider';
import type { WidgetInstance } from '../contracts/widget-contract';
import { useDashboardStore } from '../stores/dashboardStore';

// Mock the registry to avoid lazy-load issues in tests
vi.mock('../plugins/registry', () => {
  const mockComponent = ({
    payload,
    uiState,
  }: {
    payload: { label: string };
    uiState?: Record<string, unknown>;
  }) => (
    <div data-testid="mock-plugin">
      {payload.label}
      <span data-testid="mock-ui-state">
        {typeof uiState?.tag === 'string' ? uiState.tag : 'none'}
      </span>
    </div>
  );

  return {
    getPlugin: (type: string) => {
      if (type === 'kpi-card') {
        return {
          manifest: {
            widgetType: 'kpi-card',
            version: '1.0.0',
            title: 'KPI Card',
            description: 'Test',
            examplePayload: { label: 'Test', value: 42 },
          },
          component: mockComponent,
          payloadSchema: {
            safeParse: (data: unknown) => {
              const d = data as Record<string, unknown>;
              if (typeof d === 'object' && 'label' in d && 'value' in d) {
                return { success: true as const, data };
              }
              return {
                success: false as const,
                error: { issues: [{ message: 'Invalid payload' }] },
              };
            },
          },
          uiStateSchema: undefined,
        };
      }
      if (type === 'line-chart') {
        return {
          manifest: {
            widgetType: 'line-chart',
            version: '1.0.0',
            title: 'Line Chart',
            description: 'Test',
            examplePayload: { labels: ['Mon'], datasets: [{ label: 'Series', values: [1] }] },
          },
          component: () => <div data-testid="mock-chart">Chart</div>,
          payloadSchema: {
            safeParse: () => ({
              success: true as const,
              data: { labels: ['Mon'], datasets: [{ label: 'Series', values: [1] }] },
            }),
          },
          uiStateSchema: undefined,
        };
      }
      return undefined;
    },
  };
});

function makeWidget(overrides: Record<string, unknown> = {}): WidgetInstance {
  return {
    instanceId: '550e8400-e29b-41d4-a716-446655440000',
    widgetType: 'kpi-card',
    title: 'Test KPI',
    payload: { label: 'Users', value: 100 },
    dataSource: {
      pluginId: 'test',
      endpoint: 'test',
      lastFetched: '2026-03-28T10:00:00Z',
    },
    layout: { x: 0, y: 0, w: 3, h: 2 },
    ...overrides,
  } as unknown as WidgetInstance;
}

function renderWithProvider(ui: React.ReactElement) {
  return render(<WidgetContextMenuProvider>{ui}</WidgetContextMenuProvider>);
}

describe('WidgetContainer', () => {
  const OriginalResizeObserver = globalThis.ResizeObserver;

  beforeEach(() => {
    globalThis.ResizeObserver = class ResizeObserver {
      observe = vi.fn();
      disconnect = vi.fn();
      unobserve = vi.fn();
    } as unknown as typeof ResizeObserver;
  });

  afterEach(() => {
    globalThis.ResizeObserver = OriginalResizeObserver;
  });

  it('renders plugin component for valid payload', () => {
    renderWithProvider(<WidgetContainer widget={makeWidget()} />);
    expect(screen.getByTestId('mock-plugin')).toBeInTheDocument();
  });

  it('renders error for unknown widget type', () => {
    const widget = makeWidget({ widgetType: 'unknown-type' });
    renderWithProvider(<WidgetContainer widget={widget} />);
    expect(screen.getByText('Unknown widget type')).toBeInTheDocument();
  });

  it('renders error for invalid payload', () => {
    const widget = makeWidget({ payload: {} });
    renderWithProvider(<WidgetContainer widget={widget} />);
    expect(screen.getByText('Invalid data')).toBeInTheDocument();
  });

  it('shows widget title in toolbar', () => {
    renderWithProvider(<WidgetContainer widget={makeWidget()} />);
    expect(screen.getByText('Test KPI')).toBeInTheDocument();
  });

  it('passes uiState through to plugin component', () => {
    renderWithProvider(<WidgetContainer widget={makeWidget({ uiState: { tag: 'configured' } })} />);
    expect(screen.getByTestId('mock-ui-state')).toHaveTextContent('configured');
  });

  it('renders refresh and expand controls in toolbar', () => {
    renderWithProvider(<WidgetContainer widget={makeWidget()} />);
    expect(screen.getByLabelText('Refresh widget')).toBeInTheDocument();
    expect(screen.getByLabelText('Expand widget')).toBeInTheDocument();
    expect(screen.getByLabelText('Remove widget')).toBeInTheDocument();
  });

  it('requires confirmation before removing from the toolbar', () => {
    useDashboardStore.getState().addWidget(makeWidget());
    renderWithProvider(<WidgetContainer widget={makeWidget()} />);

    fireEvent.click(screen.getByLabelText('Remove widget'));
    expect(screen.getByLabelText('Confirm remove widget')).toBeInTheDocument();
    expect(screen.getByText('Test KPI')).toBeInTheDocument();

    fireEvent.click(screen.getByLabelText('Confirm remove widget'));
    expect(useDashboardStore.getState().widgets).toHaveLength(0);
  });

  it('disconnects ResizeObserver on unmount', () => {
    const disconnect = vi.fn();
    globalThis.ResizeObserver = class ResizeObserver {
      observe = vi.fn();
      disconnect = disconnect;
      unobserve = vi.fn();
    } as unknown as typeof ResizeObserver;

    const view = renderWithProvider(<WidgetContainer widget={makeWidget()} />);
    view.unmount();

    expect(disconnect).toHaveBeenCalled();
  });

  it('removes expanded-mode Escape listener on unmount', () => {
    const addSpy = vi.spyOn(document, 'addEventListener');
    const removeSpy = vi.spyOn(document, 'removeEventListener');

    const view = renderWithProvider(<WidgetContainer widget={makeWidget()} />);
    fireEvent.click(screen.getByLabelText('Expand widget'));
    view.unmount();

    const addedKeydown = addSpy.mock.calls.find(([eventName]) => eventName === 'keydown');
    expect(addedKeydown).toBeDefined();
    expect(removeSpy.mock.calls.some(([eventName, handler]) => (
      eventName === 'keydown' && handler === addedKeydown?.[1]
    ))).toBe(true);

    addSpy.mockRestore();
    removeSpy.mockRestore();
  });

  it('renders expanded widgets through a document-level overlay', () => {
    const { container } = renderWithProvider(<WidgetContainer widget={makeWidget()} />);

    fireEvent.click(screen.getByLabelText('Expand widget'));

    expect(container.querySelector('.widget-card-overlay')).toBeNull();
    expect(document.body.querySelector('.widget-card-overlay')).toBeInTheDocument();
    expect(screen.getByLabelText('Collapse widget')).toBeInTheDocument();
  });

  it('collapses the expanded widget when the overlay is clicked', () => {
    renderWithProvider(<WidgetContainer widget={makeWidget()} />);

    fireEvent.click(screen.getByLabelText('Expand widget'));
    fireEvent.click(document.body.querySelector('.widget-card-overlay') as Element);

    expect(screen.getByLabelText('Expand widget')).toBeInTheDocument();
    expect(document.body.querySelector('.widget-card-overlay')).toBeNull();
  });

  it('keeps chart widgets in a skeleton state until they have a measured size', () => {
    renderWithProvider(
      <WidgetContainer
        widget={makeWidget({
          widgetType: 'line-chart',
          title: 'Trend',
          payload: { labels: ['Mon'], datasets: [{ label: 'Series', values: [1] }] },
        })}
      />,
    );

    expect(screen.getByText('Trend')).toBeInTheDocument();
    expect(screen.queryByTestId('mock-chart')).not.toBeInTheDocument();
    expect(document.querySelector('.widget-skeleton')).toBeInTheDocument();
  });
});
