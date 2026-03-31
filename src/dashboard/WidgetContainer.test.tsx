import { describe, it, expect, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import { WidgetContainer } from './WidgetContainer';
import { WidgetContextMenuProvider } from './WidgetContextMenuProvider';
import type { WidgetInstance } from '../contracts/widget-contract';

// Mock the registry to avoid lazy-load issues in tests
vi.mock('../plugins/registry', () => {
  const mockComponent = ({ payload }: { payload: { label: string } }) => (
    <div data-testid="mock-plugin">{payload.label}</div>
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
});
