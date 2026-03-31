import { useMemo } from 'react';
import {
  LineChart as RechartsLineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from 'recharts';
import type { LineChartPayload } from '../../../contracts/widget-contract';
import { CHART_COLORS, CHART_FONT, toRechartsData } from '../chart-theme';
import { resolvePalette } from '../palettes';

interface Props {
  payload: LineChartPayload;
  width: number;
  height: number;
  uiState?: Record<string, unknown>;
}

export default function LineChart({ payload, uiState }: Props) {
  const { data, showGrid, showLegend, curveType, palette } = useMemo(() => ({
    data: toRechartsData(payload),
    showGrid: uiState?.showGrid !== undefined ? (uiState.showGrid as boolean) : true,
    showLegend: uiState?.showLegend !== undefined ? (uiState.showLegend as boolean) : true,
    curveType: uiState?.curveType !== undefined
      ? (uiState.curveType as 'monotone' | 'linear' | 'step')
      : 'monotone',
    palette: resolvePalette(uiState?.colorPalette as string | undefined),
  }), [payload, uiState]);

  return (
    <ResponsiveContainer width="100%" height="100%">
      <RechartsLineChart data={data} margin={{ top: 8, right: 16, bottom: 4, left: 0 }}>
        {showGrid && (
          <CartesianGrid strokeDasharray="3 3" stroke={CHART_COLORS.grid} vertical={false} />
        )}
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
        <Tooltip
          contentStyle={{
            backgroundColor: CHART_COLORS.tooltipBg,
            border: `1px solid ${CHART_COLORS.tooltipBorder}`,
            borderRadius: 8,
            color: CHART_COLORS.tooltipText,
            fontFamily: CHART_FONT,
            fontSize: 12,
          }}
          cursor={{ stroke: CHART_COLORS.cursor }}
        />
        {showLegend && (
          <Legend
            wrapperStyle={{ fontSize: 12, fontFamily: CHART_FONT, color: CHART_COLORS.axisLabel }}
          />
        )}
        {payload.datasets.map((ds, i) => (
          <Line
            key={ds.label}
            type={curveType}
            dataKey={ds.label}
            stroke={palette[i % palette.length]}
            strokeWidth={2}
            dot={{ fill: palette[i % palette.length], r: 3 }}
            activeDot={{ r: 5 }}
          />
        ))}
      </RechartsLineChart>
    </ResponsiveContainer>
  );
}
