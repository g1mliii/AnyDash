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

/** Save dashboard to persistent storage. */
async function saveDashboard(widgets: WidgetInstance[], meta: DashboardMeta): Promise<void> {
  const json = serializeDashboard(widgets, meta);

  if (isTauri()) {
    const store = await getTauriStoreHandle();
    await store.set(STORAGE_KEY, json);
    await store.save();
  } else {
    localStorage.setItem(STORAGE_KEY, json);
  }
}

/** Best-effort lifecycle save that targets the same storage backend as autosave. */
async function flushDashboardSave(widgets: WidgetInstance[], meta: DashboardMeta): Promise<void> {
  if (isTauri()) {
    await saveDashboard(widgets, meta);
    return;
  }

  flushDashboardSaveSync(widgets, meta);
}

/** Synchronous browser-only flush for unload-time persistence. */
function flushDashboardSaveSync(widgets: WidgetInstance[], meta: DashboardMeta): void {
  const json = serializeDashboard(widgets, meta);
  localStorage.setItem(STORAGE_KEY, json);
}

/** Load dashboard from persistent storage. Returns null if nothing saved. */
async function loadDashboard(): Promise<DashboardLayout | null> {
  try {
    let json: string | null = null;

    if (isTauri()) {
      const store = await getTauriStoreHandle();
      const value = await store.get<string>(STORAGE_KEY);
      json = value ?? null;
    } else {
      json = localStorage.getItem(STORAGE_KEY);
    }

    if (!json) return null;
    return deserializeDashboard(json);
  } catch (err) {
    console.error('Failed to load dashboard:', err);
    return null;
  }
}

/** Delete saved dashboard from persistent storage. */
async function deleteSavedDashboard(): Promise<void> {
  if (isTauri()) {
    const store = await getTauriStoreHandle();
    await store.delete(STORAGE_KEY);
    await store.save();
  } else {
    localStorage.removeItem(STORAGE_KEY);
  }
}

export {
  serializeDashboard,
  deserializeDashboard,
  saveDashboard,
  flushDashboardSave,
  flushDashboardSaveSync,
  loadDashboard,
  deleteSavedDashboard,
};
