import { z } from 'zod';
import type { WidgetManifest, KPICardPayload } from '../../../contracts/widget-contract';
import { KPICardPayloadSchema } from '../../../contracts/widget-contract';
import { paletteKeys } from '../palettes';

const examplePayload: KPICardPayload = {
  label: 'Active Users',
  value: 1234,
  change: 5.2,
  changeDirection: 'up',
};

const kpiCardManifest: WidgetManifest & { widgetType: 'kpi-card'; examplePayload: KPICardPayload } = {
  widgetType: 'kpi-card',
  version: '1.0.0',
  title: 'KPI Card',
  description: 'Single key metric with optional change indicator',
  examplePayload,
};

const uiStateSchema = z.object({
  colorPalette: z.enum(paletteKeys).describe('Color Palette').optional(),
  showChange: z.boolean().describe('Show Change').optional(),
  valuePrefix: z.string().describe('Value Prefix').optional(),
  valueSuffix: z.string().describe('Value Suffix').optional(),
});

export { kpiCardManifest, examplePayload, KPICardPayloadSchema as payloadSchema, uiStateSchema };
