import { memo } from 'react';

interface Props {
  widgetType?: string;
}

const WidgetSkeleton = memo(function WidgetSkeleton({ widgetType }: Props) {
  if (widgetType === 'kpi-card') {
    return (
      <div className="widget-skeleton">
        <div className="skeleton-line skeleton-short" />
        <div className="skeleton-block skeleton-circle" />
        <div className="skeleton-line skeleton-short" />
      </div>
    );
  }

  if (widgetType === 'data-table') {
    return (
      <div className="widget-skeleton">
        <div className="skeleton-line skeleton-full" />
        <div className="skeleton-line skeleton-long" />
        <div className="skeleton-line skeleton-long" />
        <div className="skeleton-line skeleton-long" />
      </div>
    );
  }

  // Default: chart-like skeleton
  return (
    <div className="widget-skeleton">
      <div className="skeleton-line skeleton-short" />
      <div className="skeleton-block skeleton-rect" />
    </div>
  );
});

export { WidgetSkeleton };
