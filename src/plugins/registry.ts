import { lazy } from 'react';
import type { ComponentType } from 'react';
import type { ZodSchema } from 'zod';
import type { WidgetManifest } from '../contracts/widget-contract';

import { barChartManifest, payloadSchema as barChartSchema, uiStateSchema as barChartUiSchema } from './ui/bar-chart/manifest';
import { lineChartManifest, payloadSchema as lineChartSchema, uiStateSchema as lineChartUiSchema } from './ui/line-chart/manifest';
import { kpiCardManifest, payloadSchema as kpiCardSchema, uiStateSchema as kpiCardUiSchema } from './ui/kpi-card/manifest';
import { dataTableManifest, payloadSchema as dataTableSchema, uiStateSchema as dataTableUiSchema } from './ui/data-table/manifest';

/** Props that every UI plugin component receives. */
interface WidgetPluginProps {
  payload: unknown;
  width: number;
  height: number;
  uiState?: Record<string, unknown>;
}

interface UIPluginRegistration {
  manifest: WidgetManifest;
  component: React.LazyExoticComponent<ComponentType<WidgetPluginProps>>;
  payloadSchema: ZodSchema;
  uiStateSchema?: ZodSchema;
}

const registry = new Map<string, UIPluginRegistration>();

function register<TProps extends WidgetPluginProps>(
  manifest: WidgetManifest,
  loader: () => Promise<{ default: ComponentType<TProps> }>,
  payloadSchema: ZodSchema,
  uiStateSchema?: ZodSchema,
) {
  registry.set(manifest.widgetType, {
    manifest,
    component: lazy(async () => {
      const module = await loader();
      return {
        default: module.default as unknown as ComponentType<WidgetPluginProps>,
      };
    }),
    payloadSchema,
    uiStateSchema,
  });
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
