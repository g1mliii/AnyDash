import { z } from 'zod';
import type { WidgetManifest, LineChartPayload } from '../../../contracts/widget-contract';
import { LineChartPayloadSchema } from '../../../contracts/widget-contract';
import { paletteKeys } from '../palettes';

const examplePayload: LineChartPayload = {
  labels: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'],
  datasets: [
    { label: 'Commits', values: [5, 12, 8, 15, 3, 7, 2] },
    { label: 'PRs Merged', values: [2, 4, 3, 6, 1, 3, 0] },
  ],
};

const lineChartManifest: WidgetManifest & { widgetType: 'line-chart'; examplePayload: LineChartPayload } = {
  widgetType: 'line-chart',
  version: '1.0.0',
  title: 'Line Chart',
  description: 'Time-series line chart showing trends over labels',
  examplePayload,
};

const uiStateSchema = z.object({
  colorPalette: z.enum(paletteKeys).describe('Color Palette').optional(),
  showGrid: z.boolean().describe('Show Grid').optional(),
  showLegend: z.boolean().describe('Show Legend').optional(),
  curveType: z.enum(['monotone', 'linear', 'step']).describe('Curve Type').optional(),
});

export { lineChartManifest, examplePayload, LineChartPayloadSchema as payloadSchema, uiStateSchema };
