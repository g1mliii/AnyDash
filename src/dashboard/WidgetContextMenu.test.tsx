import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { z } from 'zod';
import { WidgetContextMenu } from './WidgetContextMenu';
import { useDashboardStore } from '../stores/dashboardStore';
import type { WidgetInstance } from '../contracts/widget-contract';

let mockUiStateSchema: z.ZodTypeAny | undefined = z.object({
  showGrid: z.boolean().describe('Show Grid').optional(),
  showLegend: z.boolean().describe('Show Legend').optional(),
});

vi.mock('../plugins/registry', () => ({
  getPlugin: (type: string) => {
    if (type === 'bar-chart') {
      return {
        manifest: {
          widgetType: 'bar-chart',
          version: '1.0.0',
          title: 'Bar Chart',
          description: 'Test',
          examplePayload: {},
        },
        component: () => null,
        payloadSchema: { safeParse: () => ({ success: true, data: {} }) },
        uiStateSchema: mockUiStateSchema,
      };
    }
    return undefined;
  },
}));

function makeWidget(overrides: Record<string, unknown> = {}): WidgetInstance {
  return {
    instanceId: '550e8400-e29b-41d4-a716-446655440000',
    widgetType: 'bar-chart',
    title: 'Test Bar Chart',
    payload: { labels: ['A'], datasets: [{ label: 'X', values: [1] }] },
    dataSource: {
      pluginId: 'test',
      endpoint: 'test',
      lastFetched: '2026-03-28T10:00:00Z',
    },
    layout: { x: 0, y: 0, w: 6, h: 4 },
    ...overrides,
  } as unknown as WidgetInstance;
}

describe('WidgetContextMenu', () => {
  beforeEach(() => {
    useDashboardStore.getState().clearDashboard();
    mockUiStateSchema = z.object({
      showGrid: z.boolean().describe('Show Grid').optional(),
      showLegend: z.boolean().describe('Show Legend').optional(),
    });
  });

  it('renders widget title and schema-driven controls', () => {
    useDashboardStore.getState().addWidget(makeWidget());
    render(
      <WidgetContextMenu
        instanceId="550e8400-e29b-41d4-a716-446655440000"
        x={100}
        y={100}
        onClose={vi.fn()}
      />,
    );
    expect(screen.getByText('Test Bar Chart')).toBeInTheDocument();
    expect(screen.getByText('Show Grid')).toBeInTheDocument();
    expect(screen.getByText('Show Legend')).toBeInTheDocument();
  });

  it('renders Reset and Remove actions', () => {
    useDashboardStore.getState().addWidget(makeWidget());
    render(
      <WidgetContextMenu
        instanceId="550e8400-e29b-41d4-a716-446655440000"
        x={100}
        y={100}
        onClose={vi.fn()}
      />,
    );
    expect(screen.getByText('Reset to defaults')).toBeInTheDocument();
    expect(screen.getByText('Remove widget')).toBeInTheDocument();
  });

  it('calls onClose when Remove widget is clicked', () => {
    useDashboardStore.getState().addWidget(makeWidget());
    const onClose = vi.fn();
    render(
      <WidgetContextMenu
        instanceId="550e8400-e29b-41d4-a716-446655440000"
        x={100}
        y={100}
        onClose={onClose}
      />,
    );
    fireEvent.click(screen.getByText('Remove widget'));
    expect(onClose).toHaveBeenCalled();
    expect(useDashboardStore.getState().widgets).toHaveLength(0);
  });

  it('dismisses on Escape key', () => {
    useDashboardStore.getState().addWidget(makeWidget());
    const onClose = vi.fn();
    render(
      <WidgetContextMenu
        instanceId="550e8400-e29b-41d4-a716-446655440000"
        x={100}
        y={100}
        onClose={onClose}
      />,
    );
    fireEvent.keyDown(document, { key: 'Escape' });
    expect(onClose).toHaveBeenCalled();
  });

  it('renders nothing if widget not found', () => {
    const { container } = render(
      <WidgetContextMenu
        instanceId="non-existent"
        x={100}
        y={100}
        onClose={vi.fn()}
      />,
    );
    expect(container.innerHTML).toBe('');
  });

  it('skips SchemaForm when plugin uiStateSchema is not an object', () => {
    mockUiStateSchema = z.string();
    useDashboardStore.getState().addWidget(makeWidget());

    render(
      <WidgetContextMenu
        instanceId="550e8400-e29b-41d4-a716-446655440000"
        x={100}
        y={100}
        onClose={vi.fn()}
      />,
    );

    expect(screen.queryByText('Show Grid')).not.toBeInTheDocument();
    expect(screen.getByText('Reset to defaults')).toBeInTheDocument();
  });
});
