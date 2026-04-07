import { describe, it, expect, beforeEach, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import type { ReactNode } from 'react';
import { DashboardGrid } from './DashboardGrid';
import { useDashboardStore } from '../stores/dashboardStore';
import type { WidgetInstance } from '../contracts/widget-contract';

vi.mock('react-grid-layout', () => ({
  Responsive: ({
    children,
    onLayoutChange,
  }: {
    children: ReactNode;
    onLayoutChange?: (current: unknown, allLayouts: { lg: { i: string; x: number; y: number; w: number; h: number }[] }) => void;
  }) => (
    <div data-testid="mock-grid">
      <button
        type="button"
        onClick={() => {
          onLayoutChange?.({}, { lg: [{ i: 'widget-1', x: 1, y: 2, w: 5, h: 6 }] });
        }}
      >
        Apply Layout
      </button>
      {children}
    </div>
  ),
  useContainerWidth: () => ({
    width: 1200,
    mounted: true,
    containerRef: { current: null },
  }),
  verticalCompactor: 'vertical',
}));

vi.mock('./WidgetContainer', () => ({
  WidgetContainer: ({ widget }: { widget: WidgetInstance }) => (
    <div data-testid="widget-container">{widget.title}</div>
  ),
}));

function makeWidget(): WidgetInstance {
  return {
    instanceId: 'widget-1',
    widgetType: 'kpi-card',
    title: 'Users',
    payload: { label: 'Users', value: 100 },
    dataSource: {
      pluginId: 'hardcoded',
      endpoint: 'example',
      lastFetched: '2026-03-28T10:00:00Z',
    },
    layout: { x: 0, y: 0, w: 6, h: 4 },
  };
}

describe('DashboardGrid', () => {
  beforeEach(() => {
    useDashboardStore.getState().clearDashboard();
  });

  it('renders widgets without errors', () => {
    useDashboardStore.getState().setWidgets([makeWidget()]);
    render(<DashboardGrid onAddWidget={vi.fn()} />);
    expect(screen.getByTestId('mock-grid')).toBeInTheDocument();
    expect(screen.getByTestId('widget-container')).toHaveTextContent('Users');
  });

  it('shows the empty dashboard onboarding state', () => {
    render(<DashboardGrid onAddWidget={vi.fn()} />);
    expect(screen.getByText('Your dashboard is empty')).toBeInTheDocument();
    expect(screen.getByText('Add a widget')).toBeInTheDocument();
    expect(screen.getByText('Ask AI to build a dashboard')).toBeInTheDocument();
  });

  it('writes layout changes back to the dashboard store', () => {
    useDashboardStore.getState().setWidgets([makeWidget()]);
    render(<DashboardGrid onAddWidget={vi.fn()} />);

    fireEvent.click(screen.getByText('Apply Layout'));

    expect(useDashboardStore.getState().widgets[0]?.layout).toEqual({
      x: 1,
      y: 2,
      w: 5,
      h: 6,
    });
  });
});
