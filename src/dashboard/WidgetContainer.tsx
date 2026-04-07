import { memo, Suspense, useCallback, useMemo, useState, useEffect } from 'react';
import type { ReactNode } from 'react';
import { createPortal } from 'react-dom';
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
  const refreshWidget = useDashboardStore((s) => s.refreshWidget);
  const { openContextMenu } = useWidgetContextMenu();
  const [contentEl, setContentEl] = useState<HTMLDivElement | null>(null);
  const [size, setSize] = useState({ width: 0, height: 0 });
  const [retryKey, setRetryKey] = useState(0);
  const [isExpanded, setIsExpanded] = useState(false);
  const [isConfirmingRemove, setIsConfirmingRemove] = useState(false);

  const contentRef = useCallback((node: HTMLDivElement | null) => {
    setContentEl(node);

    if (!node) {
      setSize({ width: 0, height: 0 });
      return;
    }

    const rect = node.getBoundingClientRect();
    const width = Math.round(rect.width);
    const height = Math.round(rect.height);
    setSize((prev) => (
      prev.width === width && prev.height === height ? prev : { width, height }
    ));
  }, []);

  // Issue 12 / 6: skip setSize when rounded value hasn't changed
  useEffect(() => {
    if (!contentEl) return undefined;

    const observer = new ResizeObserver((entries) => {
      const entry = entries[0];
      if (entry) {
        const w = Math.round(entry.contentRect.width);
        const h = Math.round(entry.contentRect.height);
        setSize((prev) => (prev.width === w && prev.height === h ? prev : { width: w, height: h }));
      }
    });

    observer.observe(contentEl);
    return () => { observer.disconnect(); };
  }, [contentEl]);

  const handleRemove = useCallback(() => {
    removeWidget(widget.instanceId);
  }, [removeWidget, widget.instanceId]);

  const handleRequestRemove = useCallback(() => {
    if (isConfirmingRemove) {
      handleRemove();
      return;
    }

    setIsConfirmingRemove(true);
  }, [handleRemove, isConfirmingRemove]);

  const registration = getPlugin(widget.widgetType);

  const handleRefresh = useCallback(() => {
    setIsConfirmingRemove(false);

    if (registration?.manifest.examplePayload && widget.dataSource.pluginId === 'hardcoded') {
      refreshWidget(widget.instanceId, structuredClone(registration.manifest.examplePayload));
    } else {
      refreshWidget(widget.instanceId);
    }

    setRetryKey((k) => k + 1);
  }, [refreshWidget, registration, widget.dataSource.pluginId, widget.instanceId]);

  const handleRetry = useCallback(() => {
    handleRefresh();
  }, [handleRefresh]);

  const handleToggleExpand = useCallback(() => {
    setIsConfirmingRemove(false);
    setIsExpanded((expanded) => !expanded);
  }, []);

  const handleContextMenu = useCallback(
    (e: React.MouseEvent) => {
      e.preventDefault();
      openContextMenu(widget.instanceId, e.clientX, e.clientY);
    },
    [openContextMenu, widget.instanceId],
  );

  useEffect(() => {
    if (!isExpanded) return undefined;

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === 'Escape') {
        setIsExpanded(false);
      }
    }

    document.addEventListener('keydown', handleKeyDown);
    return () => { document.removeEventListener('keydown', handleKeyDown); };
  }, [isExpanded]);

  useEffect(() => {
    if (!isExpanded) return undefined;

    const originalOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = originalOverflow;
    };
  }, [isExpanded]);

  useEffect(() => {
    if (!isConfirmingRemove) return undefined;

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === 'Escape') {
        setIsConfirmingRemove(false);
      }
    }

    document.addEventListener('keydown', handleKeyDown);
    return () => { document.removeEventListener('keydown', handleKeyDown); };
  }, [isConfirmingRemove]);

  // Issue 1: memoize validation — safeParse is expensive on discriminated unions;
  // registration is a stable module-level reference, payload changes only on data updates
  const validation = useMemo(
    () => registration ? registration.payloadSchema.safeParse(widget.payload) : null,
    [registration, widget.payload],
  );
  const needsMeasuredContainer = widget.widgetType === 'bar-chart' || widget.widgetType === 'line-chart';
  const hasMeasuredSize = size.width > 0 && size.height > 0;

  const cardClassName = isExpanded ? 'widget-card widget-card-expanded' : 'widget-card';
  const renderCard = (content: ReactNode) => {
    const card = (
      <div
        className={cardClassName}
        onClick={(event) => {
          if (isExpanded) event.stopPropagation();
        }}
        onContextMenu={handleContextMenu}
      >
        <WidgetToolbar
          title={widget.title}
          isExpanded={isExpanded}
          isConfirmingRemove={isConfirmingRemove}
          onRefresh={handleRefresh}
          onToggleExpand={handleToggleExpand}
          onRequestRemove={handleRequestRemove}
        />
        {content}
      </div>
    );

    if (!isExpanded) return card;

    return createPortal(
      <div className="widget-card-overlay" onClick={handleToggleExpand}>
        {card}
      </div>,
      document.body,
    );
  };

  if (!registration || !validation) {
    return renderCard(
        <div className="widget-error">
          <AlertTriangle size={24} className="widget-error-icon" />
          <p className="widget-error-title">Unknown widget type</p>
          <p className="widget-error-message">
            No plugin registered for &quot;{widget.widgetType}&quot;
          </p>
        </div>
    );
  }

  if (!validation.success) {
    const errors = validation.error.issues.map((i) => i.message).join(', ');
    return renderCard(
        <div className="widget-error">
          <AlertTriangle size={24} className="widget-error-icon" />
          <p className="widget-error-title">Invalid data</p>
          <p className="widget-error-message">{errors}</p>
          <button className="widget-error-retry" onClick={handleRetry}>
            Retry
          </button>
        </div>
    );
  }

  const PluginComponent = registration.component;

  return renderCard(
      <div className="widget-content" ref={contentRef}>
        <WidgetErrorBoundary
          key={retryKey}
          widgetTitle={widget.title}
          onRetry={handleRetry}
        >
          {!needsMeasuredContainer || hasMeasuredSize ? (
            <Suspense fallback={<WidgetSkeleton widgetType={widget.widgetType} />}>
              <PluginComponent
                payload={validation.data}
                width={size.width}
                height={size.height}
                uiState={widget.uiState}
              />
            </Suspense>
          ) : (
            <WidgetSkeleton widgetType={widget.widgetType} />
          )}
        </WidgetErrorBoundary>
      </div>
  );
});

export { WidgetContainer };
