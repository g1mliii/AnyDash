import { useState, useEffect, useCallback, useRef } from 'react';
import { Sidebar } from './ui/Sidebar';
import { TopBar } from './ui/TopBar';
import { DashboardGrid } from './dashboard/DashboardGrid';
import { WidgetPicker } from './ui/WidgetPicker';
import { WidgetContextMenuProvider } from './dashboard/WidgetContextMenuProvider';
import { useDashboardStore } from './stores/dashboardStore';
import { getPlugin } from './plugins/registry';
import { saveDashboard, loadDashboard, flushDashboardSave } from './dashboard/LayoutSerializer';
import { WidgetInstanceSchema } from './contracts/widget-contract';
import type { WidgetInstance } from './contracts/widget-contract';
import styles from './App.module.css';

function getNextWidgetY(widgets: WidgetInstance[]): number {
  return widgets.reduce((maxY, widget) => (
    Math.max(maxY, widget.layout.y + widget.layout.h)
  ), 0);
}

function createWidgetInstance(widgetType: string, widgets: WidgetInstance[]): WidgetInstance | null {
  const registration = getPlugin(widgetType);
  if (!registration) return null;

  const candidate = {
    instanceId: crypto.randomUUID(),
    widgetType,
    title: registration.manifest.title,
    payload: registration.manifest.examplePayload,
    dataSource: {
      pluginId: 'hardcoded',
      endpoint: 'example',
      lastFetched: new Date().toISOString(),
    },
    layout: { x: 0, y: getNextWidgetY(widgets), w: 6, h: 4 },
  };

  const result = WidgetInstanceSchema.safeParse(candidate);
  if (!result.success) {
    console.error(
      `Refused to create widget "${widgetType}" from invalid example payload:`,
      result.error.issues,
    );
    return null;
  }

  return result.data;
}

function App() {
  const [pickerOpen, setPickerOpen] = useState(false);
  const widgets = useDashboardStore((s) => s.widgets);
  const meta = useDashboardStore((s) => s.meta);
  const addWidget = useDashboardStore((s) => s.addWidget);
  const setWidgets = useDashboardStore((s) => s.setWidgets);
  const setMeta = useDashboardStore((s) => s.setMeta);
  const initialized = useRef(false);

  // Load saved dashboard on mount
  useEffect(() => {
    if (initialized.current) return;
    initialized.current = true;

    void loadDashboard().then((layout) => {
      if (layout) {
        setWidgets(layout.widgets);
        setMeta({
          id: layout.id,
          name: layout.name,
          version: layout.version,
          createdAt: layout.createdAt,
          updatedAt: layout.updatedAt,
        });
      }
    });

  }, [setMeta, setWidgets]);

  // Auto-save on changes (debounced)
  useEffect(() => {
    if (!initialized.current) return;
    const timer = setTimeout(() => {
      saveDashboard(widgets, meta).catch((err: unknown) => {
        console.error('Failed to save dashboard:', err);
      });
    }, 500);
    return () => { clearTimeout(timer); };
  }, [widgets, meta]);

  // Sync document title to dashboard name
  useEffect(() => {
    document.title = `AnyDash — ${meta.name}`;
  }, [meta.name]);

  // Flush pending saves to the same backing store used during normal autosave.
  useEffect(() => {
    function flushPendingSave() {
      const { widgets: w, meta: m } = useDashboardStore.getState();
      flushDashboardSave(w, m);
    }

    function handleVisibilityChange() {
      if (document.visibilityState === 'hidden') flushPendingSave();
    }

    window.addEventListener('beforeunload', flushPendingSave);
    window.addEventListener('pagehide', flushPendingSave);
    document.addEventListener('visibilitychange', handleVisibilityChange);
    return () => {
      window.removeEventListener('beforeunload', flushPendingSave);
      window.removeEventListener('pagehide', flushPendingSave);
      document.removeEventListener('visibilitychange', handleVisibilityChange);
    };
  }, []);

  const handleAddWidget = useCallback(() => {
    setPickerOpen(true);
  }, []);

  const handleWidgetSelect = useCallback(
    (widgetType: string) => {
      const widget = createWidgetInstance(widgetType, widgets);
      if (widget) {
        addWidget(widget);
      }
      setPickerOpen(false);
    },
    [addWidget, widgets],
  );

  const handlePickerClose = useCallback(() => {
    setPickerOpen(false);
  }, []);

  return (
    <WidgetContextMenuProvider>
      <div className={styles.shell}>
        <Sidebar />
        <div className={styles.main}>
          <TopBar onAddWidget={handleAddWidget} />
          <div className={styles.content}>
            <DashboardGrid onAddWidget={handleAddWidget} />
          </div>
        </div>
        <WidgetPicker
          isOpen={pickerOpen}
          onSelect={handleWidgetSelect}
          onClose={handlePickerClose}
        />
      </div>
    </WidgetContextMenuProvider>
  );
}

export default App;
