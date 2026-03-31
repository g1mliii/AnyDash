import { useMemo, useCallback } from 'react';
import { Responsive, useContainerWidth, verticalCompactor } from 'react-grid-layout';
import type { Layout, ResponsiveLayouts, DefaultBreakpoints } from 'react-grid-layout';
import { useDashboardStore } from '../stores/dashboardStore';
import { WidgetContainer } from './WidgetContainer';
import { EmptyState } from '../ui/EmptyState';

import 'react-grid-layout/css/styles.css';

interface Props {
  onAddWidget: () => void;
}

function DashboardGrid({ onAddWidget }: Props) {
  const widgets = useDashboardStore((s) => s.widgets);
  const batchUpdateLayouts = useDashboardStore((s) => s.batchUpdateLayouts);
  const { width, containerRef, mounted } = useContainerWidth();

  const layouts = useMemo(
    () => ({
      lg: widgets.map((w) => ({
        i: w.instanceId,
        x: w.layout.x,
        y: w.layout.y,
        w: w.layout.w,
        h: w.layout.h,
        minW: 2,
        minH: 2,
      })),
    }),
    [widgets],
  );

  const handleLayoutChange = useCallback(
    (_current: Layout, allLayouts: ResponsiveLayouts<DefaultBreakpoints>) => {
      const lg = allLayouts.lg;
      if (!lg) return;
      batchUpdateLayouts(
        lg.map((l) => ({ i: l.i, x: l.x, y: l.y, w: l.w, h: l.h })),
      );
    },
    [batchUpdateLayouts],
  );

  if (widgets.length === 0) {
    return <EmptyState onAddWidget={onAddWidget} />;
  }

  return (
    <div className="dashboard-grid" ref={containerRef}>
      {mounted && (
        <Responsive
          className="dashboard-rgl"
          width={width}
          layouts={layouts}
          breakpoints={{ lg: 1200, md: 996, sm: 768, xs: 480, xxs: 0 }}
          cols={{ lg: 12, md: 12, sm: 6, xs: 4, xxs: 2 }}
          rowHeight={80}
          compactor={verticalCompactor}
          dragConfig={{ handle: '.widget-drag-handle' }}
          margin={[16, 16]}
          containerPadding={[0, 0]}
          onLayoutChange={handleLayoutChange}
        >
          {widgets.map((w) => (
            <div key={w.instanceId}>
              <WidgetContainer widget={w} />
            </div>
          ))}
        </Responsive>
      )}
    </div>
  );
}

export { DashboardGrid };
