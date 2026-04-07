import { z } from 'zod';

// --- Base schemas ---

const SemverSchema = z.string().regex(/^\d+\.\d+\.\d+$/, 'Must be semver (e.g., 1.0.0)');

const LayoutSchema = z.object({
  x: z.number().int().min(0),
  y: z.number().int().min(0),
  w: z.number().int().min(1).max(12),
  h: z.number().int().min(1).max(12),
}).strict();

const DataSourceSchema = z.object({
  pluginId: z.string().min(1),
  endpoint: z.string().min(1),
  lastFetched: z.string().datetime(),
  refreshInterval: z.number().int().positive().optional(),
}).strict();

const WidgetBaseSchema = z.object({
  instanceId: z.string().uuid(),
  title: z.string().min(1).max(200),
  dataSource: DataSourceSchema,
  layout: LayoutSchema,
  uiState: z.record(z.unknown()).optional(),
}).strict();

// --- Bar Chart ---

const CategoricalChartDatasetSchema = z.object({
  label: z.string(),
  values: z.array(z.number()),
}).strict();

const CategoricalChartPayloadSchema = z.object({
  labels: z.array(z.string()).min(1),
  datasets: z.array(CategoricalChartDatasetSchema).min(1),
}).strict();

const BarChartPayloadSchema = CategoricalChartPayloadSchema;

const BarChartInstanceSchema = WidgetBaseSchema.extend({
  widgetType: z.literal('bar-chart'),
  payload: BarChartPayloadSchema,
});

// --- Line Chart ---

const LineChartPayloadSchema = CategoricalChartPayloadSchema;

const LineChartInstanceSchema = WidgetBaseSchema.extend({
  widgetType: z.literal('line-chart'),
  payload: LineChartPayloadSchema,
});

// --- KPI Card ---

const KPICardPayloadSchema = z.object({
  label: z.string().min(1),
  value: z.union([z.number(), z.string()]),
  change: z.number().optional(),
  changeDirection: z.enum(['up', 'down']).optional(),
}).strict();

const KPICardInstanceSchema = WidgetBaseSchema.extend({
  widgetType: z.literal('kpi-card'),
  payload: KPICardPayloadSchema,
});

// --- Data Table ---

const ColumnSchema = z.object({
  key: z.string().min(1),
  label: z.string().min(1),
  type: z.enum(['string', 'number', 'date', 'boolean']).default('string'),
  sortable: z.boolean().default(true),
}).strict();

const DataTablePayloadSchema = z.object({
  columns: z.array(ColumnSchema).min(1),
  rows: z.array(z.record(z.unknown())),
}).strict();

const DataTableInstanceSchema = WidgetBaseSchema.extend({
  widgetType: z.literal('data-table'),
  payload: DataTablePayloadSchema,
});

// --- Discriminated union ---

const WidgetInstanceSchema = z.discriminatedUnion('widgetType', [
  BarChartInstanceSchema,
  LineChartInstanceSchema,
  KPICardInstanceSchema,
  DataTableInstanceSchema,
]);

// --- Widget Manifest (declared by UI plugins at registration) ---

const WidgetManifestSchema = z.object({
  widgetType: z.string().min(1),
  version: SemverSchema,
  title: z.string().min(1),
  description: z.string().min(1),
  examplePayload: z.unknown(),
  uiStateSchema: z.unknown().optional(),
}).strict();

// --- Dashboard Layout ---

const DashboardLayoutSchema = z.object({
  id: z.string().uuid(),
  name: z.string().min(1).max(100),
  description: z.string().max(500).optional(),
  widgets: z.array(WidgetInstanceSchema),
  createdAt: z.string().datetime(),
  updatedAt: z.string().datetime(),
  version: z.number().int().positive(),
}).strict();

// --- Inferred types ---

type WidgetInstance = z.infer<typeof WidgetInstanceSchema>;
type BarChartInstance = z.infer<typeof BarChartInstanceSchema>;
type LineChartInstance = z.infer<typeof LineChartInstanceSchema>;
type KPICardInstance = z.infer<typeof KPICardInstanceSchema>;
type DataTableInstance = z.infer<typeof DataTableInstanceSchema>;
type WidgetManifest = z.infer<typeof WidgetManifestSchema>;
type DashboardLayout = z.infer<typeof DashboardLayoutSchema>;
type Layout = z.infer<typeof LayoutSchema>;
type DataSource = z.infer<typeof DataSourceSchema>;
type BarChartPayload = z.infer<typeof BarChartPayloadSchema>;
type LineChartPayload = z.infer<typeof LineChartPayloadSchema>;
type KPICardPayload = z.infer<typeof KPICardPayloadSchema>;
type DataTablePayload = z.infer<typeof DataTablePayloadSchema>;

export {
  WidgetInstanceSchema,
  BarChartInstanceSchema,
  BarChartPayloadSchema,
  LineChartInstanceSchema,
  LineChartPayloadSchema,
  KPICardInstanceSchema,
  KPICardPayloadSchema,
  DataTableInstanceSchema,
  DataTablePayloadSchema,
  WidgetManifestSchema,
  DashboardLayoutSchema,
  LayoutSchema,
  DataSourceSchema,
  SemverSchema,
  ColumnSchema,
};

export type {
  WidgetInstance,
  BarChartInstance,
  LineChartInstance,
  KPICardInstance,
  DataTableInstance,
  WidgetManifest,
  DashboardLayout,
  Layout,
  DataSource,
  BarChartPayload,
  LineChartPayload,
  KPICardPayload,
  DataTablePayload,
};
