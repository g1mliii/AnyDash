import type { ReactNode } from 'react';
import { render, waitFor } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import App from './App';

const layoutSerializerMocks = vi.hoisted(() => ({
  saveDashboard: vi.fn().mockResolvedValue(undefined),
  loadDashboard: vi.fn().mockResolvedValue(null),
  flushDashboardSave: vi.fn().mockResolvedValue(undefined),
  flushDashboardSaveSync: vi.fn(),
}));

const tauriWindowMocks = vi.hoisted(() => {
  let closeRequestedHandler:
    | ((event: { preventDefault: () => void }) => Promise<void>)
    | undefined;

  return {
    closeSpy: vi.fn().mockResolvedValue(undefined),
    onCloseRequestedSpy: vi.fn(async (handler: (event: { preventDefault: () => void }) => Promise<void>) => {
      closeRequestedHandler = handler;
      return vi.fn();
    }),
    getHandler: () => closeRequestedHandler,
    reset() {
      closeRequestedHandler = undefined;
    },
  };
});

vi.mock('./ui/Sidebar', () => ({
  Sidebar: () => <div data-testid="sidebar" />,
}));

vi.mock('./ui/TopBar', () => ({
  TopBar: () => <div data-testid="topbar" />,
}));

vi.mock('./dashboard/DashboardGrid', () => ({
  DashboardGrid: () => <div data-testid="dashboard-grid" />,
}));

vi.mock('./ui/WidgetPicker', () => ({
  WidgetPicker: () => null,
}));

vi.mock('./dashboard/WidgetContextMenuProvider', () => ({
  WidgetContextMenuProvider: ({ children }: { children: ReactNode }) => children,
}));

vi.mock('./dashboard/LayoutSerializer', () => layoutSerializerMocks);

vi.mock('@tauri-apps/api/window', () => ({
  getCurrentWindow: () => ({
    onCloseRequested: tauriWindowMocks.onCloseRequestedSpy,
    close: tauriWindowMocks.closeSpy,
  }),
}));

describe('App', () => {
  beforeEach(() => {
    Object.defineProperty(window, '__TAURI_INTERNALS__', {
      configurable: true,
      value: {},
    });
    tauriWindowMocks.closeSpy.mockClear();
    tauriWindowMocks.onCloseRequestedSpy.mockClear();
    tauriWindowMocks.reset();
    layoutSerializerMocks.saveDashboard.mockClear();
    layoutSerializerMocks.loadDashboard.mockClear();
    layoutSerializerMocks.flushDashboardSave.mockReset();
    layoutSerializerMocks.flushDashboardSave.mockResolvedValue(undefined);
    layoutSerializerMocks.flushDashboardSaveSync.mockClear();
  });

  afterEach(() => {
    delete (window as typeof window & { __TAURI_INTERNALS__?: unknown }).__TAURI_INTERNALS__;
  });

  it('still closes the Tauri window when the final flush fails', async () => {
    const consoleErrorSpy = vi.spyOn(console, 'error').mockImplementation(() => {});
    layoutSerializerMocks.flushDashboardSave.mockRejectedValueOnce(new Error('save failed'));

    render(<App />);

    await waitFor(() => expect(tauriWindowMocks.onCloseRequestedSpy).toHaveBeenCalledTimes(1));
    const closeRequestedHandler = tauriWindowMocks.getHandler();
    expect(closeRequestedHandler).toBeDefined();

    const preventDefault = vi.fn();
    await closeRequestedHandler?.({ preventDefault });

    expect(preventDefault).toHaveBeenCalledTimes(1);
    expect(layoutSerializerMocks.flushDashboardSave).toHaveBeenCalledTimes(1);
    expect(tauriWindowMocks.closeSpy).toHaveBeenCalledTimes(1);
    expect(consoleErrorSpy).toHaveBeenCalledWith(
      'Failed to flush dashboard before close:',
      expect.any(Error),
    );

    consoleErrorSpy.mockRestore();
  });
});
