import { DashboardLayoutSchema } from '../contracts/widget-contract';
import type { DashboardLayout, WidgetInstance } from '../contracts/widget-contract';
import type { DashboardMeta } from '../stores/dashboardStore';
import type { Store } from '@tauri-apps/plugin-store';

const STORAGE_KEY = 'anydash-dashboard';

/** Check if running inside a Tauri webview. */
function isTauri(): boolean {
  return '__TAURI_INTERNALS__' in window;
}

let _tauriStorePromise: Promise<{ Store: typeof Store }> | null = null;

function getTauriStore() {
  _tauriStorePromise ??= import('@tauri-apps/plugin-store');
  return _tauriStorePromise;
}

let _tauriStoreHandle: Store | null = null;

async function getTauriStoreHandle(): Promise<Store> {
  if (_tauriStoreHandle) return _tauriStoreHandle;
  const { Store } = await getTauriStore();
  _tauriStoreHandle = await Store.load('anydash-data.json');
  return _tauriStoreHandle;
}

/** Build a DashboardLayout object from store state. */
function buildLayout(widgets: WidgetInstance[], meta: DashboardMeta): DashboardLayout {
  return {
    id: meta.id,
    name: meta.name,
    description: undefined,
    widgets,
    createdAt: meta.createdAt,
    updatedAt: meta.updatedAt,
    version: meta.version,
  };
}

/** Serialize store state to a validated DashboardLayout JSON string.
 *  message instead of throwing a raw ZodError up the call stack. */
function serializeDashboard(widgets: WidgetInstance[], meta: DashboardMeta): string {
  const layout = buildLayout(widgets, meta);
  const result = DashboardLayoutSchema.safeParse(layout);
  if (!result.success) {
    const msg = result.error.issues.map((i) => i.message).join(', ');
    throw new Error(`Dashboard validation failed: ${msg}`);
  }
  return JSON.stringify(result.data);
}

/** Deserialize and validate a JSON string into a DashboardLayout. */
function deserializeDashboard(json: string): DashboardLayout {
  const raw: unknown = JSON.parse(json);
  return DashboardLayoutSchema.parse(raw);
}

function writeBrowserSnapshot(json: string): void {
  localStorage.setItem(STORAGE_KEY, json);
}

function readBrowserSnapshot(): string | null {
  return localStorage.getItem(STORAGE_KEY);
}

/** Save dashboard to persistent storage. */
async function saveDashboard(widgets: WidgetInstance[], meta: DashboardMeta): Promise<void> {
  const json = serializeDashboard(widgets, meta);
  writeBrowserSnapshot(json);

  if (isTauri()) {
    const store = await getTauriStoreHandle();
    await store.set(STORAGE_KEY, json);
    await store.save();
  }
}

/** Best-effort lifecycle save using a synchronous browser snapshot. */
function flushDashboardSave(widgets: WidgetInstance[], meta: DashboardMeta): void {
  try {
    const json = serializeDashboard(widgets, meta);
    writeBrowserSnapshot(json);
  } catch (err) {
    console.error('Failed to flush dashboard:', err);
  }
}

/** Load dashboard from persistent storage. Returns null if nothing saved. */
async function loadDashboard(): Promise<DashboardLayout | null> {
  try {
    if (isTauri()) {
      const store = await getTauriStoreHandle();
      const value = await store.get<string>(STORAGE_KEY);
      if (value) return deserializeDashboard(value);

      const snapshot = readBrowserSnapshot();
      return snapshot ? deserializeDashboard(snapshot) : null;
    }

    const json = readBrowserSnapshot();
    if (!json) return null;
    return deserializeDashboard(json);
  } catch (err) {
    console.error('Failed to load dashboard:', err);
    return null;
  }
}

export {
  serializeDashboard,
  deserializeDashboard,
  saveDashboard,
  flushDashboardSave,
  loadDashboard,
};
