import { lazy } from 'react';
import type { ComponentType, LazyExoticComponent } from 'react';
import type { SafeParseReturnType, ZodSchema } from 'zod';
import type { WidgetInstance, WidgetManifest } from '../contracts/widget-contract';

import { barChartManifest, payloadSchema as barChartSchema, uiStateSchema as barChartUiSchema } from './ui/bar-chart/manifest';
import { lineChartManifest, payloadSchema as lineChartSchema, uiStateSchema as lineChartUiSchema } from './ui/line-chart/manifest';
import { kpiCardManifest, payloadSchema as kpiCardSchema, uiStateSchema as kpiCardUiSchema } from './ui/kpi-card/manifest';
import { dataTableManifest, payloadSchema as dataTableSchema, uiStateSchema as dataTableUiSchema } from './ui/data-table/manifest';

/** Props that every UI plugin component receives. */
interface WidgetPluginProps<TPayload = unknown> {
  payload: TPayload;
  width: number;
  height: number;
  uiState?: Record<string, unknown>;
}

type RegisteredWidgetType = WidgetInstance['widgetType'];
type WidgetPayload<TWidgetType extends RegisteredWidgetType> = Extract<WidgetInstance, { widgetType: TWidgetType }>['payload'];
type WidgetManifestFor<TWidgetType extends RegisteredWidgetType> =
  WidgetManifest & { widgetType: TWidgetType; examplePayload: WidgetPayload<TWidgetType> };
type WidgetPluginModule<TWidgetType extends RegisteredWidgetType> =
  Promise<{ default: ComponentType<WidgetPluginProps<WidgetPayload<TWidgetType>>> }>;
interface PayloadSchema<TPayload> {
  safeParse(data: unknown): SafeParseReturnType<unknown, TPayload>;
}
type RegisteredWidgetPayload = WidgetPayload<RegisteredWidgetType>;
type RegisteredWidgetComponent = ComponentType<WidgetPluginProps<RegisteredWidgetPayload>>;

interface UIPluginRegistration {
  manifest: WidgetManifestFor<RegisteredWidgetType>;
  component: LazyExoticComponent<RegisteredWidgetComponent>;
  payloadSchema: PayloadSchema<RegisteredWidgetPayload>;
  uiStateSchema?: ZodSchema;
}

const registry = new Map<string, UIPluginRegistration>();

function toRegistration<TWidgetType extends RegisteredWidgetType>(
  manifest: WidgetManifestFor<TWidgetType>,
  loader: () => WidgetPluginModule<TWidgetType>,
  payloadSchema: PayloadSchema<WidgetPayload<TWidgetType>>,
  uiStateSchema?: ZodSchema,
): UIPluginRegistration {
  return {
    manifest: manifest as WidgetManifestFor<RegisteredWidgetType>,
    component: lazy(loader) as LazyExoticComponent<RegisteredWidgetComponent>,
    payloadSchema: payloadSchema as PayloadSchema<RegisteredWidgetPayload>,
    uiStateSchema,
  };
}

function register<TWidgetType extends RegisteredWidgetType>(
  manifest: WidgetManifestFor<TWidgetType>,
  loader: () => WidgetPluginModule<TWidgetType>,
  payloadSchema: PayloadSchema<WidgetPayload<TWidgetType>>,
  uiStateSchema?: ZodSchema,
) {
  registry.set(manifest.widgetType, toRegistration(manifest, loader, payloadSchema, uiStateSchema));
}

// Register built-in plugins
register(barChartManifest, () => import('./ui/bar-chart/BarChart'), barChartSchema, barChartUiSchema);
register(lineChartManifest, () => import('./ui/line-chart/LineChart'), lineChartSchema, lineChartUiSchema);
register(kpiCardManifest, () => import('./ui/kpi-card/KPICard'), kpiCardSchema, kpiCardUiSchema);
register(dataTableManifest, () => import('./ui/data-table/DataTable'), dataTableSchema, dataTableUiSchema);

function getPlugin(widgetType: string): UIPluginRegistration | undefined {
  return registry.get(widgetType);
}

function getAllPlugins(): UIPluginRegistration[] {
  return Array.from(registry.values());
}

function getRegisteredWidgetTypes(): string[] {
  return Array.from(registry.keys());
}

export { getPlugin, getAllPlugins, getRegisteredWidgetTypes };
export type { WidgetPluginProps, UIPluginRegistration };
