import { describe, it, expect } from 'vitest';
import { getPlugin, getAllPlugins, getRegisteredWidgetTypes } from './registry';

describe('plugin registry', () => {
  it('registers all 4 widget types', () => {
    const types = getRegisteredWidgetTypes();
    expect(types).toContain('bar-chart');
    expect(types).toContain('line-chart');
    expect(types).toContain('kpi-card');
    expect(types).toContain('data-table');
    expect(types).toHaveLength(4);
  });

  it('getPlugin returns correct manifest for bar-chart', () => {
    const plugin = getPlugin('bar-chart');
    expect(plugin).toBeDefined();
    expect(plugin?.manifest.widgetType).toBe('bar-chart');
    expect(plugin?.manifest.title).toBe('Bar Chart');
    expect(plugin?.payloadSchema).toBeDefined();
  });

  it('getPlugin returns correct manifest for kpi-card', () => {
    const plugin = getPlugin('kpi-card');
    expect(plugin).toBeDefined();
    expect(plugin?.manifest.widgetType).toBe('kpi-card');
  });

  it('getPlugin returns undefined for unknown type', () => {
    expect(getPlugin('pie-chart')).toBeUndefined();
  });

  it('getAllPlugins returns all registrations', () => {
    const all = getAllPlugins();
    expect(all).toHaveLength(4);
    const types = all.map((p) => p.manifest.widgetType);
    expect(types).toContain('bar-chart');
    expect(types).toContain('data-table');
  });

  it('each plugin has a lazy component', () => {
    for (const plugin of getAllPlugins()) {
      expect(plugin.component).toBeDefined();
      expect(typeof plugin.component).toBe('object'); // React.lazy returns an object
    }
  });

  it('each plugin has a payload schema that validates its example', () => {
    for (const plugin of getAllPlugins()) {
      const result = plugin.payloadSchema.safeParse(plugin.manifest.examplePayload);
      expect(result.success).toBe(true);
    }
  });
});
