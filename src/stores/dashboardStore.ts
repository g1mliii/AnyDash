import { create } from 'zustand';
import type { WidgetInstance, Layout } from '../contracts/widget-contract';

interface DashboardMeta {
  id: string;
  name: string;
  version: number;
  createdAt: string;
  updatedAt: string;
}

interface DashboardState {
  widgets: WidgetInstance[];
  meta: DashboardMeta;

  addWidget: (widget: WidgetInstance) => void;
  removeWidget: (instanceId: string) => void;
  refreshWidget: (instanceId: string, payload?: WidgetInstance['payload']) => void;
  updateWidgetLayout: (instanceId: string, layout: Layout) => void;
  batchUpdateLayouts: (layouts: { i: string; x: number; y: number; w: number; h: number }[]) => void;
  updateWidgetUiState: (instanceId: string, uiState: Record<string, unknown>) => void;
  resetWidgetUiState: (instanceId: string) => void;
  setWidgets: (widgets: WidgetInstance[]) => void;
  setMeta: (meta: Partial<DashboardMeta>) => void;
  clearDashboard: () => void;
}

const DEFAULT_META: DashboardMeta = {
  id: crypto.randomUUID(),
  name: 'My Dashboard',
  version: 1,
  createdAt: new Date().toISOString(),
  updatedAt: new Date().toISOString(),
};

function now(): string {
  return new Date().toISOString();
}

const useDashboardStore = create<DashboardState>()((set) => ({
  widgets: [],
  meta: { ...DEFAULT_META },

  addWidget: (widget) => {
    set((state) => ({
      widgets: [...state.widgets, widget],
      meta: { ...state.meta, updatedAt: now() },
    }));
  },

  removeWidget: (instanceId) => {
    set((state) => ({
      widgets: state.widgets.filter((w) => w.instanceId !== instanceId),
      meta: { ...state.meta, updatedAt: now() },
    }));
  },

  refreshWidget: (instanceId, payload) => {
    set((state) => ({
      widgets: state.widgets.map((w) => {
        if (w.instanceId !== instanceId) return w;

        const refreshed = {
          ...w,
          payload: payload ?? w.payload,
          dataSource: {
            ...w.dataSource,
            lastFetched: now(),
          },
        };

        return refreshed as WidgetInstance;
      }),
      meta: { ...state.meta, updatedAt: now() },
    }));
  },

  updateWidgetLayout: (instanceId, layout) => {
    set((state) => ({
      widgets: state.widgets.map((w) =>
        w.instanceId === instanceId ? { ...w, layout } : w,
      ),
      meta: { ...state.meta, updatedAt: now() },
    }));
  },

  batchUpdateLayouts: (layouts) => {
    set((state) => {
      const layoutMap = new Map(layouts.map((l) => [l.i, l]));
      return {
        widgets: state.widgets.map((w) => {
          const l = layoutMap.get(w.instanceId);
          if (!l) return w;
          return {
            ...w,
            layout: { x: l.x, y: l.y, w: l.w, h: l.h },
          };
        }),
      };
    });
  },

  updateWidgetUiState: (instanceId, uiState) => {
    set((state) => ({
      widgets: state.widgets.map((w) =>
        w.instanceId === instanceId
          ? { ...w, uiState: { ...w.uiState, ...uiState } }
          : w,
      ),
      meta: { ...state.meta, updatedAt: now() },
    }));
  },

  resetWidgetUiState: (instanceId) => {
    set((state) => ({
      widgets: state.widgets.map((w) =>
        w.instanceId === instanceId
          ? { ...w, uiState: undefined }
          : w,
      ),
      meta: { ...state.meta, updatedAt: now() },
    }));
  },

  setWidgets: (widgets) => {
    set((state) => ({
      widgets,
      meta: { ...state.meta, updatedAt: now() },
    }));
  },

  setMeta: (partial) => {
    set((state) => ({
      meta: { ...state.meta, ...partial },
    }));
  },

  clearDashboard: () => {
    set({
      widgets: [],
      meta: { ...DEFAULT_META, id: crypto.randomUUID(), createdAt: now(), updatedAt: now() },
    });
  },
}));

export { useDashboardStore };
export type { DashboardState, DashboardMeta };
