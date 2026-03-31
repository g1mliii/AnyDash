import { memo, Suspense, useCallback, useMemo, useRef, useState, useEffect } from 'react';
import { AlertTriangle } from 'lucide-react';
import { getPlugin } from '../plugins/registry';
import { WidgetErrorBoundary } from './WidgetErrorBoundary';
import { WidgetSkeleton } from './WidgetSkeleton';
import { WidgetToolbar } from './WidgetToolbar';
import { useWidgetContextMenu } from './useWidgetContextMenu';
import { useDashboardStore } from '../stores/dashboardStore';
import type { WidgetInstance } from '../contracts/widget-contract';

interface Props {
  widget: WidgetInstance;
}

// Issue 3: memo prevents entire list re-rendering on unrelated store mutations
const WidgetContainer = memo(function WidgetContainer({ widget }: Props) {
  const removeWidget = useDashboardStore((s) => s.removeWidget);
  const { openContextMenu } = useWidgetContextMenu();
  const contentRef = useRef<HTMLDivElement>(null);
  const [size, setSize] = useState({ width: 0, height: 0 });
  const [retryKey, setRetryKey] = useState(0);

  // Issue 12 / 6: skip setSize when rounded value hasn't changed
  useEffect(() => {
    const el = contentRef.current;
    if (!el) return;

    const observer = new ResizeObserver((entries) => {
      const entry = entries[0];
      if (entry) {
        const w = Math.round(entry.contentRect.width);
        const h = Math.round(entry.contentRect.height);
        setSize((prev) => (prev.width === w && prev.height === h ? prev : { width: w, height: h }));
      }
    });

    observer.observe(el);
    return () => { observer.disconnect(); };
  }, []);

  const handleRemove = useCallback(() => {
    removeWidget(widget.instanceId);
  }, [removeWidget, widget.instanceId]);

  const handleRetry = useCallback(() => {
    setRetryKey((k) => k + 1);
  }, []);

  const handleContextMenu = useCallback(
    (e: React.MouseEvent) => {
      e.preventDefault();
      openContextMenu(widget.instanceId, e.clientX, e.clientY);
    },
    [openContextMenu, widget.instanceId],
  );

  const registration = getPlugin(widget.widgetType);

  // Issue 1: memoize validation — safeParse is expensive on discriminated unions;
  // registration is a stable module-level reference, payload changes only on data updates
  const validation = useMemo(
    () => registration ? registration.payloadSchema.safeParse(widget.payload) : null,
    [registration, widget.payload],
  );

  if (!registration || !validation) {
    return (
      <div className="widget-card" onContextMenu={handleContextMenu}>
        <WidgetToolbar title={widget.title} onRemove={handleRemove} />
        <div className="widget-error">
          <AlertTriangle size={24} className="widget-error-icon" />
          <p className="widget-error-title">Unknown widget type</p>
          <p className="widget-error-message">
            No plugin registered for &quot;{widget.widgetType}&quot;
          </p>
        </div>
      </div>
    );
  }

  if (!validation.success) {
    const errors = validation.error.issues.map((i) => i.message).join(', ');
    return (
      <div className="widget-card" onContextMenu={handleContextMenu}>
        <WidgetToolbar title={widget.title} onRemove={handleRemove} />
        <div className="widget-error">
          <AlertTriangle size={24} className="widget-error-icon" />
          <p className="widget-error-title">Invalid data</p>
          <p className="widget-error-message">{errors}</p>
          <button className="widget-error-retry" onClick={handleRetry}>
            Retry
          </button>
        </div>
      </div>
    );
  }

  const PluginComponent = registration.component;

  return (
    <div className="widget-card" onContextMenu={handleContextMenu}>
      <WidgetToolbar title={widget.title} onRemove={handleRemove} />
      <div className="widget-content" ref={contentRef}>
        <WidgetErrorBoundary
          key={retryKey}
          widgetTitle={widget.title}
          onRetry={handleRetry}
        >
          <Suspense fallback={<WidgetSkeleton widgetType={widget.widgetType} />}>
            <PluginComponent
              payload={validation.data as unknown}
              width={size.width}
              height={size.height}
              uiState={widget.uiState}
            />
          </Suspense>
        </WidgetErrorBoundary>
      </div>
    </div>
  );
});

export { WidgetContainer };
