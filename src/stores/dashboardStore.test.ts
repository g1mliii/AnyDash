import { describe, it, expect, beforeEach } from 'vitest';
import { useDashboardStore } from './dashboardStore';
import type { WidgetInstance } from '../contracts/widget-contract';

function makeWidget(overrides: Record<string, unknown> = {}): WidgetInstance {
  return {
    instanceId: crypto.randomUUID(),
    widgetType: 'kpi-card',
    title: 'Test Widget',
    payload: { label: 'Test', value: 42 },
    dataSource: {
      pluginId: 'test',
      endpoint: 'test',
      lastFetched: new Date().toISOString(),
    },
    layout: { x: 0, y: 0, w: 6, h: 4 },
    ...overrides,
  } as unknown as WidgetInstance;
}

describe('dashboardStore', () => {
  beforeEach(() => {
    useDashboardStore.getState().clearDashboard();
  });

  it('starts with empty widgets', () => {
    expect(useDashboardStore.getState().widgets).toEqual([]);
  });

  it('adds a widget', () => {
    const widget = makeWidget();
    useDashboardStore.getState().addWidget(widget);
    const widgets = useDashboardStore.getState().widgets;
    expect(widgets).toHaveLength(1);
    const first = widgets[0];
    expect(first).toBeDefined();
    expect(first?.instanceId).toBe(widget.instanceId);
  });

  it('removes a widget', () => {
    const w1 = makeWidget();
    const w2 = makeWidget();
    const store = useDashboardStore.getState();
    store.addWidget(w1);
    store.addWidget(w2);
    useDashboardStore.getState().removeWidget(w1.instanceId);
    const widgets = useDashboardStore.getState().widgets;
    expect(widgets).toHaveLength(1);
    const remaining = widgets[0];
    expect(remaining).toBeDefined();
    expect(remaining?.instanceId).toBe(w2.instanceId);
  });

  it('updates widget layout', () => {
    const widget = makeWidget();
    useDashboardStore.getState().addWidget(widget);
    useDashboardStore.getState().updateWidgetLayout(widget.instanceId, {
      x: 3,
      y: 2,
      w: 4,
      h: 3,
    });
    const updated = useDashboardStore.getState().widgets[0];
    expect(updated).toBeDefined();
    expect(updated?.layout).toEqual({ x: 3, y: 2, w: 4, h: 3 });
  });

  it('refreshWidget updates lastFetched and can restore payload', () => {
    const widget = makeWidget({
      payload: { label: 'Old', value: 1 },
      dataSource: {
        pluginId: 'hardcoded',
        endpoint: 'example',
        lastFetched: '2026-03-28T10:00:00Z',
      },
    });
    useDashboardStore.getState().addWidget(widget);

    useDashboardStore.getState().refreshWidget(widget.instanceId, {
      label: 'New',
      value: 99,
    });

    const updated = useDashboardStore.getState().widgets[0];
    expect(updated?.payload).toEqual({ label: 'New', value: 99 });
    expect(updated?.dataSource.lastFetched).not.toBe('2026-03-28T10:00:00Z');
  });

  it('batch updates layouts', () => {
    const w1 = makeWidget({ layout: { x: 0, y: 0, w: 6, h: 4 } });
    const w2 = makeWidget({ layout: { x: 6, y: 0, w: 6, h: 4 } });
    const store = useDashboardStore.getState();
    store.addWidget(w1);
    store.addWidget(w2);

    useDashboardStore.getState().batchUpdateLayouts([
      { i: w1.instanceId, x: 0, y: 0, w: 12, h: 2 },
      { i: w2.instanceId, x: 0, y: 2, w: 12, h: 2 },
    ]);

    const widgets = useDashboardStore.getState().widgets;
    expect(widgets[0]).toBeDefined();
    expect(widgets[0]?.layout).toEqual({ x: 0, y: 0, w: 12, h: 2 });
    expect(widgets[1]).toBeDefined();
    expect(widgets[1]?.layout).toEqual({ x: 0, y: 2, w: 12, h: 2 });
  });

  it('setWidgets replaces all widgets', () => {
    const w1 = makeWidget();
    useDashboardStore.getState().addWidget(w1);

    const w2 = makeWidget();
    useDashboardStore.getState().setWidgets([w2]);

    const widgets = useDashboardStore.getState().widgets;
    expect(widgets).toHaveLength(1);
    const first = widgets[0];
    expect(first).toBeDefined();
    expect(first?.instanceId).toBe(w2.instanceId);
  });

  it('clearDashboard removes all widgets', () => {
    useDashboardStore.getState().addWidget(makeWidget());
    useDashboardStore.getState().addWidget(makeWidget());
    useDashboardStore.getState().clearDashboard();
    expect(useDashboardStore.getState().widgets).toEqual([]);
  });

  it('updates meta.updatedAt on mutations', () => {
    const before = useDashboardStore.getState().meta.updatedAt;
    useDashboardStore.getState().addWidget(makeWidget());
    const after = useDashboardStore.getState().meta.updatedAt;
    expect(new Date(after).getTime()).toBeGreaterThanOrEqual(new Date(before).getTime());
  });

  it('add then remove leaves clean state', () => {
    const widget = makeWidget();
    useDashboardStore.getState().addWidget(widget);
    useDashboardStore.getState().removeWidget(widget.instanceId);
    expect(useDashboardStore.getState().widgets).toEqual([]);
  });

  it('updateWidgetUiState merges new state into existing widget', () => {
    const widget = makeWidget({ uiState: { showGrid: true } });
    useDashboardStore.getState().addWidget(widget);
    useDashboardStore.getState().updateWidgetUiState(widget.instanceId, { showLegend: false });
    const updated = useDashboardStore.getState().widgets[0];
    expect(updated).toBeDefined();
    expect(updated?.uiState).toEqual({ showGrid: true, showLegend: false });
  });

  it('updateWidgetUiState overwrites existing keys', () => {
    const widget = makeWidget({ uiState: { showGrid: true } });
    useDashboardStore.getState().addWidget(widget);
    useDashboardStore.getState().updateWidgetUiState(widget.instanceId, { showGrid: false });
    const updated = useDashboardStore.getState().widgets[0];
    expect(updated).toBeDefined();
    expect(updated?.uiState).toEqual({ showGrid: false });
  });

  it('updateWidgetUiState creates uiState if undefined', () => {
    const widget = makeWidget();
    useDashboardStore.getState().addWidget(widget);
    useDashboardStore.getState().updateWidgetUiState(widget.instanceId, { showGrid: true });
    const updated = useDashboardStore.getState().widgets[0];
    expect(updated).toBeDefined();
    expect(updated?.uiState).toEqual({ showGrid: true });
  });

  it('resetWidgetUiState clears uiState', () => {
    const widget = makeWidget({ uiState: { showGrid: true, showLegend: false } });
    useDashboardStore.getState().addWidget(widget);
    useDashboardStore.getState().resetWidgetUiState(widget.instanceId);
    const updated = useDashboardStore.getState().widgets[0];
    expect(updated).toBeDefined();
    expect(updated?.uiState).toBeUndefined();
  });

  it('updateWidgetUiState bumps updatedAt', () => {
    const widget = makeWidget();
    useDashboardStore.getState().addWidget(widget);
    const before = useDashboardStore.getState().meta.updatedAt;
    useDashboardStore.getState().updateWidgetUiState(widget.instanceId, { showGrid: true });
    const after = useDashboardStore.getState().meta.updatedAt;
    expect(new Date(after).getTime()).toBeGreaterThanOrEqual(new Date(before).getTime());
  });
});
