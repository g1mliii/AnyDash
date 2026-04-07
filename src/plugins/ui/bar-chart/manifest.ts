import { z } from 'zod';
import type { WidgetManifest, BarChartPayload } from '../../../contracts/widget-contract';
import { BarChartPayloadSchema } from '../../../contracts/widget-contract';
import { paletteKeys } from '../palettes';

const examplePayload: BarChartPayload = {
  labels: ['Jan', 'Feb', 'Mar', 'Apr', 'May'],
  datasets: [
    { label: 'Revenue', values: [4200, 5800, 4900, 6100, 7300] },
    { label: 'Expenses', values: [3100, 3400, 3800, 3200, 3600] },
  ],
};

const barChartManifest: WidgetManifest & { widgetType: 'bar-chart'; examplePayload: BarChartPayload } = {
  widgetType: 'bar-chart',
  version: '1.0.0',
  title: 'Bar Chart',
  description: 'Categorical bar chart comparing values across labels',
  examplePayload,
};

const uiStateSchema = z.object({
  colorPalette: z.enum(paletteKeys).describe('Color Palette').optional(),
  showGrid: z.boolean().describe('Show Grid').optional(),
  showLegend: z.boolean().describe('Show Legend').optional(),
  orientation: z.enum(['vertical', 'horizontal']).describe('Orientation').optional(),
});

export { barChartManifest, examplePayload, BarChartPayloadSchema as payloadSchema, uiStateSchema };
