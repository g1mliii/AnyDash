import { describe, it, expect, vi } from 'vitest';
import fc from 'fast-check';
import { serializeDashboard, deserializeDashboard, flushDashboardSave, flushDashboardSaveSync } from './LayoutSerializer';
import type { DashboardMeta } from '../stores/dashboardStore';
import type { WidgetInstance } from '../contracts/widget-contract';

function makeMeta(overrides: Partial<DashboardMeta> = {}): DashboardMeta {
  return {
    id: '550e8400-e29b-41d4-a716-446655440099',
    name: 'Test Dashboard',
    version: 1,
    createdAt: '2026-03-28T10:00:00Z',
    updatedAt: '2026-03-28T10:00:00Z',
    ...overrides,
  };
}

const sampleWidget = {
  instanceId: '550e8400-e29b-41d4-a716-446655440000',
  widgetType: 'kpi-card' as const,
  title: 'Test KPI',
  payload: { label: 'Users', value: 100 },
  dataSource: {
    pluginId: 'test',
    endpoint: 'test',
    lastFetched: '2026-03-28T10:00:00Z',
  },
  layout: { x: 0, y: 0, w: 3, h: 2 },
} as unknown as WidgetInstance;

describe('LayoutSerializer', () => {
  it('round-trips serialize/deserialize', () => {
    const meta = makeMeta();
    const json = serializeDashboard([sampleWidget], meta);
    const result = deserializeDashboard(json);
    expect(result.id).toBe(meta.id);
    expect(result.name).toBe(meta.name);
    expect(result.widgets).toHaveLength(1);
    expect(result.widgets[0]).toBeDefined();
    expect(result.widgets[0]?.instanceId).toBe(sampleWidget.instanceId);
  });

  it('rejects invalid JSON', () => {
    expect(() => deserializeDashboard('not json')).toThrow();
  });

  it('rejects invalid dashboard structure', () => {
    expect(() => deserializeDashboard(JSON.stringify({ foo: 'bar' }))).toThrow();
  });

  it('preserves all widget fields through round-trip', () => {
    const meta = makeMeta();
    const json = serializeDashboard([sampleWidget], meta);
    const result = deserializeDashboard(json);
    const w = result.widgets[0];
    expect(w).toBeDefined();
    expect(w?.widgetType).toBe('kpi-card');
    expect(w?.title).toBe('Test KPI');
    expect(w?.layout).toEqual({ x: 0, y: 0, w: 3, h: 2 });
  });

  it('handles empty widget list', () => {
    const meta = makeMeta();
    const json = serializeDashboard([], meta);
    const result = deserializeDashboard(json);
    expect(result.widgets).toEqual([]);
  });

  it('flushes browser saves to localStorage immediately', () => {
    const meta = makeMeta();
    const originalLocalStorage = globalThis.localStorage;
    const setItem = vi.fn();

    Object.defineProperty(globalThis, 'localStorage', {
      configurable: true,
      value: { setItem },
    });

    try {
      flushDashboardSaveSync([sampleWidget], meta);

      expect(setItem).toHaveBeenCalledWith('anydash-dashboard', serializeDashboard([sampleWidget], meta));
    } finally {
      Object.defineProperty(globalThis, 'localStorage', {
        configurable: true,
        value: originalLocalStorage,
      });
    }
  });

  it('exposes lifecycle flush completion to callers', async () => {
    const meta = makeMeta();
    const originalLocalStorage = globalThis.localStorage;
    const setItem = vi.fn();

    Object.defineProperty(globalThis, 'localStorage', {
      configurable: true,
      value: { setItem },
    });

    try {
      await expect(flushDashboardSave([sampleWidget], meta)).resolves.toBeUndefined();
      expect(setItem).toHaveBeenCalledTimes(1);
    } finally {
      Object.defineProperty(globalThis, 'localStorage', {
        configurable: true,
        value: originalLocalStorage,
      });
    }
  });

  it('round-trip preserves layout for random widgets (property-based)', () => {
    const validLayoutArb = fc.record({
      x: fc.integer({ min: 0, max: 11 }),
      y: fc.integer({ min: 0, max: 100 }),
      w: fc.integer({ min: 1, max: 12 }),
      h: fc.integer({ min: 1, max: 12 }),
    });

    const validKpiWidgetArb = validLayoutArb.map((layout) => ({
      instanceId: '550e8400-e29b-41d4-a716-446655440000',
      widgetType: 'kpi-card' as const,
      title: 'Test',
      payload: { label: 'Metric', value: 42 },
      dataSource: {
        pluginId: 'test',
        endpoint: 'test',
        lastFetched: '2026-03-28T10:00:00Z',
      },
      layout,
    }));

    fc.assert(
      fc.property(fc.array(validKpiWidgetArb, { maxLength: 10 }), (widgets) => {
        const meta = makeMeta();
        const widgetArray = widgets as unknown as WidgetInstance[];
        const json = serializeDashboard(widgetArray, meta);
        const result = deserializeDashboard(json);
        expect(result.widgets).toHaveLength(widgetArray.length);
        for (let i = 0; i < widgetArray.length; i++) {
          expect(result.widgets[i]?.layout).toEqual(widgetArray[i]?.layout);
        }
      }),
      { numRuns: 100 },
    );
  });
});
