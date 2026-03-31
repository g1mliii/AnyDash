import { createContext, useState, useCallback, useMemo } from 'react';
import type { ReactNode } from 'react';
import { WidgetContextMenu } from './WidgetContextMenu';

interface ContextMenuState {
  instanceId: string;
  x: number;
  y: number;
}

interface ContextMenuApi {
  openContextMenu: (instanceId: string, x: number, y: number) => void;
}

const WidgetContextMenuContext = createContext<ContextMenuApi | null>(null);

function WidgetContextMenuProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<ContextMenuState | null>(null);

  const openContextMenu = useCallback(
    (instanceId: string, x: number, y: number) => {
      setState({ instanceId, x, y });
    },
    [],
  );

  const handleClose = useCallback(() => {
    setState(null);
  }, []);


  const value = useMemo(() => ({ openContextMenu }), [openContextMenu]);

  return (
    <WidgetContextMenuContext.Provider value={value}>
      {children}
      {state && (
        <WidgetContextMenu
          instanceId={state.instanceId}
          x={state.x}
          y={state.y}
          onClose={handleClose}
        />
      )}
    </WidgetContextMenuContext.Provider>
  );
}

export { WidgetContextMenuProvider, WidgetContextMenuContext };
export type { ContextMenuApi };
