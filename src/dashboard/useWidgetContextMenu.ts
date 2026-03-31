import { useContext } from 'react';
import { WidgetContextMenuContext } from './WidgetContextMenuProvider';
import type { ContextMenuApi } from './WidgetContextMenuProvider';

function useWidgetContextMenu(): ContextMenuApi {
  const ctx = useContext(WidgetContextMenuContext);
  if (!ctx) throw new Error('useWidgetContextMenu must be used within WidgetContextMenuProvider');
  return ctx;
}

export { useWidgetContextMenu };
