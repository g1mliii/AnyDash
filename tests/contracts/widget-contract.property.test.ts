import fc from 'fast-check';
import { describe, expect, it } from 'vitest';
import {
  BarChartPayloadSchema,
  WidgetInstanceSchema,
} from '../../src/contracts/widget-contract';

const dataSourceArb = fc.record({
  pluginId: fc.string({ minLength: 1, maxLength: 20 }),
  endpoint: fc.string({ minLength: 1, maxLength: 20 }),
  lastFetched: fc
    .integer({ min: 1577836800000, max: 1924991999000 })
    .map((ts) => new Date(ts).toISOString()),
  refreshInterval: fc.option(fc.integer({ min: 1, max: 86400 }), { nil: undefined }),
});

const layoutArb = fc.record({
  x: fc.integer({ min: 0, max: 11 }),
  y: fc.integer({ min: 0, max: 11 }),
  w: fc.integer({ min: 1, max: 12 }),
  h: fc.integer({ min: 1, max: 12 }),
});

const barChartPayloadArb = fc.record({
  labels: fc.array(fc.string({ minLength: 1, maxLength: 20 }), {
    minLength: 1,
    maxLength: 10,
  }),
  datasets: fc.array(
    fc.record({
      label: fc.string({ minLength: 1, maxLength: 20 }),
      values: fc.array(fc.double({ noNaN: true, min: -1e6, max: 1e6 }), {
        minLength: 1,
        maxLength: 10,
      }),
    }),
    { minLength: 1, maxLength: 5 }
  ),
});

const validBarChartArb = fc.record({
  instanceId: fc.uuid(),
  widgetType: fc.constant('bar-chart' as const),
  title: fc.string({ minLength: 1, maxLength: 200 }),
  payload: barChartPayloadArb,
  dataSource: dataSourceArb,
  layout: layoutArb,
});

describe('Widget contract property-based tests', () => {
  it('accepts all valid bar chart payloads', () => {
    fc.assert(
      fc.property(validBarChartArb, (widget) => {
        const result = WidgetInstanceSchema.safeParse(widget);
        expect(result.success).toBe(true);
      }),
      { numRuns: 1000 }
    );
  });

  it('round-trips through JSON serialization', () => {
    fc.assert(
      fc.property(validBarChartArb, (widget) => {
        const json = JSON.stringify(widget);
        const roundTripped: unknown = JSON.parse(json);
        const result = WidgetInstanceSchema.safeParse(roundTripped);
        expect(result.success).toBe(true);
      }),
      { numRuns: 500 }
    );
  });

  it('rejects payloads with invalid widgetType', () => {
    fc.assert(
      fc.property(
        fc
          .string({ minLength: 1, maxLength: 30 })
          .filter(
            (s) => !['bar-chart', 'line-chart', 'kpi-card', 'data-table'].includes(s)
          ),
        (badType) => {
          const result = WidgetInstanceSchema.safeParse({
            instanceId: '550e8400-e29b-41d4-a716-446655440000',
            widgetType: badType,
            title: 'Test',
            payload: {},
            dataSource: {
              pluginId: 'x',
              endpoint: 'y',
              lastFetched: '2026-01-01T00:00:00Z',
            },
            layout: { x: 0, y: 0, w: 1, h: 1 },
          });
          expect(result.success).toBe(false);
        }
      ),
      { numRuns: 200 }
    );
  });

  it('rejects bar chart with empty labels array', () => {
    const result = BarChartPayloadSchema.safeParse({
      labels: [],
      datasets: [{ label: 'A', values: [1] }],
    });
    expect(result.success).toBe(false);
  });

  it('rejects payloads with unexpected top-level fields in strict mode', () => {
    const result = BarChartPayloadSchema.safeParse({
      labels: ['Jan'],
      datasets: [{ label: 'Revenue', values: [1] }],
      extra: true,
    });
    expect(result.success).toBe(false);
  });
});
