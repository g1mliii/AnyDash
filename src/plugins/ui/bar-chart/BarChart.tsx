import { useMemo } from 'react';
import {
  BarChart as RechartsBarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from 'recharts';
import type { BarChartPayload } from '../../../contracts/widget-contract';
import { CHART_COLORS, CHART_FONT, toRechartsData } from '../chart-theme';
import { resolvePalette } from '../palettes';

interface Props {
  payload: BarChartPayload;
  width: number;
  height: number;
  uiState?: Record<string, unknown>;
}

export default function BarChart({ payload, uiState }: Props) {
  const { data, showGrid, showLegend, orientation, palette } = useMemo(() => ({
    data: toRechartsData(payload),
    showGrid: uiState?.showGrid !== undefined ? (uiState.showGrid as boolean) : true,
    showLegend: uiState?.showLegend !== undefined ? (uiState.showLegend as boolean) : true,
    orientation: uiState?.orientation !== undefined ? (uiState.orientation as string) : 'vertical',
    palette: resolvePalette(uiState?.colorPalette as string | undefined),
  }), [payload, uiState]);

  const isHorizontal = orientation === 'horizontal';

  return (
    <ResponsiveContainer width="100%" height="100%">
      <RechartsBarChart
        data={data}
        layout={isHorizontal ? 'vertical' : 'horizontal'}
        margin={{ top: 8, right: 16, bottom: 4, left: 0 }}
      >
        {showGrid && (
          <CartesianGrid strokeDasharray="3 3" stroke={CHART_COLORS.grid} vertical={false} />
        )}
        {isHorizontal ? (
          <>
            <XAxis
              type="number"
              tick={{ fill: CHART_COLORS.axisLabel, fontSize: 12, fontFamily: CHART_FONT }}
              axisLine={{ stroke: CHART_COLORS.axis }}
              tickLine={{ stroke: CHART_COLORS.axis }}
            />
            <YAxis
              type="category"
              dataKey="label"
              tick={{ fill: CHART_COLORS.axisLabel, fontSize: 12, fontFamily: CHART_FONT }}
              axisLine={{ stroke: CHART_COLORS.axis }}
              tickLine={{ stroke: CHART_COLORS.axis }}
            />
          </>
        ) : (
          <>
            <XAxis
              dataKey="label"
              tick={{ fill: CHART_COLORS.axisLabel, fontSize: 12, fontFamily: CHART_FONT }}
              axisLine={{ stroke: CHART_COLORS.axis }}
              tickLine={{ stroke: CHART_COLORS.axis }}
            />
            <YAxis
              tick={{ fill: CHART_COLORS.axisLabel, fontSize: 12, fontFamily: CHART_FONT }}
              axisLine={{ stroke: CHART_COLORS.axis }}
              tickLine={{ stroke: CHART_COLORS.axis }}
            />
          </>
        )}
        <Tooltip
          contentStyle={{
            backgroundColor: CHART_COLORS.tooltipBg,
            border: `1px solid ${CHART_COLORS.tooltipBorder}`,
            borderRadius: 8,
            color: CHART_COLORS.tooltipText,
            fontFamily: CHART_FONT,
            fontSize: 12,
          }}
          cursor={{ fill: CHART_COLORS.cursor, opacity: 0.3 }}
        />
        {showLegend && (
          <Legend
            wrapperStyle={{ fontSize: 12, fontFamily: CHART_FONT, color: CHART_COLORS.axisLabel }}
          />
        )}
        {payload.datasets.map((ds, i) => (
          <Bar
            key={ds.label}
            dataKey={ds.label}
            fill={palette[i % palette.length]}
            radius={[4, 4, 0, 0]}
          />
        ))}
      </RechartsBarChart>
    </ResponsiveContainer>
  );
}
