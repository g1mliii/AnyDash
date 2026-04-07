# Plugin Authoring

This document describes the UI plugin contract that exists in the repo today.

It is a living spec for plugin authors. It should only describe behavior that
is already implemented in the app.

## Status

Current state:

- Built-in UI plugins are registered in [`src/plugins/registry.ts`](../src/plugins/registry.ts)
- Widget payloads are validated at render time
- Widgets can optionally declare a `uiStateSchema`
- The widget context menu renders controls from that schema automatically
- Widgets can optionally opt into the shared `colorPalette` contract

Not implemented yet:

- Marketplace packaging and install flow
- External plugin discovery/loading from disk or network
- Plugin signing, permissions, or version negotiation for third-party plugins

## UI Plugin Shape

Each UI plugin currently provides:

- A manifest
- A payload schema
- An optional `uiStateSchema`
- A React component

The host app registers them in [`src/plugins/registry.ts`](../src/plugins/registry.ts).

At runtime the widget container:

1. Looks up the plugin by `widgetType`
2. Validates `payload` against the plugin's schema
3. Passes validated `payload` and optional `uiState` into the component
4. Shows generic error UI if validation fails

## Manifest Contract

The base manifest shape is defined in [`src/contracts/widget-contract.ts`](../src/contracts/widget-contract.ts).

Current manifest fields:

- `widgetType`
- `version`
- `title`
- `description`
- `examplePayload`
- `uiStateSchema` (optional)

`examplePayload` is used by the built-in dashboard flow to create hardcoded demo
widgets and by tests to verify the plugin renders valid data.

## Payload Schema

Every widget must provide a payload schema. The host uses it as a hard boundary.

Rules:

- Invalid payloads are rejected before the plugin renders
- Schemas should be strict where appropriate
- Plugin components should assume `payload` is already validated

This is the most important contract for plugin authors. The host should stay
generic; the plugin owns its own data shape.

## uiStateSchema

`uiStateSchema` is optional.

If a widget declares it:

- the widget context menu renders a configuration form automatically
- updates are validated before being written into widget `uiState`
- the widget receives `uiState` in its component props

If a widget does not declare it:

- no schema-driven configuration controls are shown
- the widget still renders normally

The current schema-to-form bridge is implemented in:

- [`src/dashboard/WidgetContextMenu.tsx`](../src/dashboard/WidgetContextMenu.tsx)
- [`src/ui/SchemaForm.tsx`](../src/ui/SchemaForm.tsx)
- [`src/ui/schema-form-utils.ts`](../src/ui/schema-form-utils.ts)

## Built-In Schema Form Support

The generated form currently supports these Zod field types:

- `z.boolean()` -> checkbox/toggle
- `z.enum([...])` -> select
- `z.string()` -> text input
- `z.number()` -> number input
- optional string fields -> text input with clear action

Labels come from:

- `.describe("...")` when present
- otherwise the field name is converted from `camelCase` to title case

Example:

```ts
const uiStateSchema = z.object({
  showLegend: z.boolean().describe('Show Legend').optional(),
  valuePrefix: z.string().describe('Value Prefix').optional(),
});
```

## Shared Palette Contract

The app exposes an optional shared palette registry in
[`src/plugins/ui/palettes.ts`](../src/plugins/ui/palettes.ts).

Plugin authors may choose one of three approaches:

1. Use the built-in shared palette contract
2. Define their own palette system inside the plugin
3. Skip palette support entirely

### Opting Into Shared Palettes

In a manifest:

```ts
import { paletteKeys } from '../palettes';

const uiStateSchema = z.object({
  colorPalette: z.enum(paletteKeys).describe('Color Palette').optional(),
});
```

In the component:

```ts
import { resolvePalette } from '../palettes';

const palette = resolvePalette(uiState?.colorPalette as string | undefined);
```

### Shared Palette Names

Current built-in palette names:

- `default`
- `warm`
- `cool`
- `monochrome`

### Fallback Behavior

If a plugin uses `resolvePalette(...)`:

- missing palette name falls back to the default palette
- unknown palette name falls back to the default palette
- no exception should be thrown for bad palette input

If a plugin does not declare `colorPalette` in `uiStateSchema`:

- the context menu will not show palette controls
- the host will not attempt to apply palette behavior automatically

The palette system is opt-in convenience, not a required host contract.

## Built-In Widget Examples

Current built-in widgets show the intended patterns:

- Bar Chart:
  [`src/plugins/ui/bar-chart/manifest.ts`](../src/plugins/ui/bar-chart/manifest.ts)
- Line Chart:
  [`src/plugins/ui/line-chart/manifest.ts`](../src/plugins/ui/line-chart/manifest.ts)
- KPI Card:
  [`src/plugins/ui/kpi-card/manifest.ts`](../src/plugins/ui/kpi-card/manifest.ts)
- Data Table:
  [`src/plugins/ui/data-table/manifest.ts`](../src/plugins/ui/data-table/manifest.ts)

These are useful references for:

- payload schema structure
- `uiStateSchema` usage
- shared palette opt-in
- runtime fallback behavior

## Widget Component Props

Plugins currently receive props in this shape:

```ts
interface WidgetPluginProps<TPayload = unknown> {
  payload: TPayload;
  width: number;
  height: number;
  uiState?: Record<string, unknown>;
}
```

`width` and `height` are measured by the widget container and passed down so the
plugin can adapt its rendering to the grid cell size.

## What The Host Provides Automatically

When a widget is rendered through the built-in dashboard system, the host
already provides:

- payload validation
- per-widget error boundary
- loading skeleton fallback for lazy-loaded components
- right-click configuration menu when `uiStateSchema` exists
- "Reset to defaults" action
- "Remove widget" action
- `uiState` persistence as part of widget layout save/load

Plugin authors do not need to build these pieces themselves if they stay within
the current host contract.

## Current Limitations

These constraints are important for authors:

- Only primitive `uiStateSchema` fields are auto-rendered today
- Nested objects, arrays, unions, and custom widgets do not yet have a generic
  schema-to-form renderer
- The plugin registry is still compile-time/static in this repo
- This document does not define marketplace packaging yet

If the host later supports third-party plugins, the goal should be to extend
this document rather than replace it.

## Guidance For Future Plugin Docs

As more plugin infrastructure is implemented, this file should grow to include:

- plugin package layout
- discovery/loading rules
- version compatibility
- permission model
- migration guidance for breaking schema changes
- marketplace publishing requirements

Until then, this file should stay implementation-grounded and conservative.
