/**
 * Shared named color palettes available to any UI plugin.
 *
 * Plugins are NOT required to use this. It exists as an opt-in convenience —
 * import `SHARED_PALETTES` and `paletteKeys` if you want built-in palette
 * support, or define your own palette map entirely, or skip palettes altogether.
 *
 * Usage in a plugin manifest:
 *
 *   import { paletteKeys } from '../palettes';
 *   const uiStateSchema = z.object({
 *     colorPalette: z.enum(paletteKeys).describe('Color Palette').optional(),
 *   });
 *
 * Usage in a plugin component:
 *
 *   import { resolvePalette } from '../palettes';
 *   const palette = resolvePalette(uiState?.colorPalette as string | undefined);
 */

import { CHART_PALETTE } from './chart-theme';

const SHARED_PALETTES = {
  default:    CHART_PALETTE,
  warm:       ['#f87171', '#fb923c', '#fbbf24', '#f59e0b', '#ef4444', '#dc2626', '#b45309', '#d97706'],
  cool:       ['#60a5fa', '#38bdf8', '#34d399', '#a78bfa', '#2563eb', '#0891b2', '#059669', '#7c3aed'],
  monochrome: ['#fafafa', '#d4d4d8', '#a1a1aa', '#71717a', '#52525b', '#3f3f46', '#27272a', '#18181b'],
} as const;

type PaletteName = keyof typeof SHARED_PALETTES;

/** Typed tuple of palette names — pass directly to z.enum(). */
const paletteKeys = Object.keys(SHARED_PALETTES) as [PaletteName, ...PaletteName[]];

/**
 * Resolve a palette name to its color array.
 * Returns the default palette if the name is missing, unknown, or the plugin
 * chose not to use the shared palette system at all.
 */
function resolvePalette(name: string | undefined): readonly string[] {
  if (name && name in SHARED_PALETTES) {
    return SHARED_PALETTES[name as PaletteName];
  }
  return CHART_PALETTE;
}

export { SHARED_PALETTES, paletteKeys, resolvePalette };
export type { PaletteName };
