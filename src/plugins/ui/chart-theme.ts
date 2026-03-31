/**
 * Shared chart theme for recharts components.
 * Colors mirror CSS custom properties from tokens.css.
 * recharts requires hex values directly — these must stay in sync with tokens.
 */

interface CategoricalPayload {
  labels: string[];
  datasets: { label: string; values: number[] }[];
}

/** Transform a categorical chart payload into recharts row format. */
function toRechartsData(payload: CategoricalPayload): Record<string, unknown>[] {
  return payload.labels.map((label, i) => {
    const point: Record<string, unknown> = { label };
    for (const ds of payload.datasets) {
      point[ds.label] = ds.values[i] ?? 0;
    }
    return point;
  });
}

const CHART_PALETTE = [
  '#8b5cf6', // accent (violet-500)
  '#60a5fa', // info (blue-400)
  '#34d399', // success (emerald-400)
  '#fbbf24', // warning (amber-400)
  '#f87171', // error (red-400)
  '#a78bfa', // accent-glow (violet-400)
  '#38bdf8', // sky-400
  '#fb923c', // orange-400
];


const CHART_COLORS = {
  axis: '#71717a',        // text-muted (zinc-500)
  axisLabel: '#a1a1aa',   // text-dim (zinc-400)
  grid: '#27272a',        // surface-2 (zinc-800)
  tooltipBg: '#18181b',   // surface (zinc-900)
  tooltipBorder: '#3f3f46', // border (zinc-700)
  tooltipText: '#fafafa', // text (zinc-50)
  cursor: '#3f3f46',      // border (zinc-700)
};

const CHART_FONT = "'JetBrains Mono', 'Fira Code', ui-monospace, monospace";

export { CHART_PALETTE, CHART_COLORS, CHART_FONT, toRechartsData };
