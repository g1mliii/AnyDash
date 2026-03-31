import { useEffect, useLayoutEffect, useRef, useCallback, useMemo } from 'react';
import { createPortal } from 'react-dom';
import { RotateCcw, Trash2 } from 'lucide-react';
import { z } from 'zod';
import type { ZodObject, ZodRawShape } from 'zod';
import { getPlugin } from '../plugins/registry';
import { useDashboardStore } from '../stores/dashboardStore';
import { SchemaForm } from '../ui/SchemaForm';
import styles from './WidgetContextMenu.module.css';

interface Props {
  instanceId: string;
  x: number;
  y: number;
  onClose: () => void;
}

function getObjectSchema(schema: z.ZodTypeAny | undefined): ZodObject<ZodRawShape> | undefined {
  return schema instanceof z.ZodObject ? schema as ZodObject<ZodRawShape> : undefined;
}

function WidgetContextMenu({ instanceId, x, y, onClose }: Props) {
  const menuRef = useRef<HTMLDivElement>(null);
  const posRef = useRef({ x, y });


  const selectWidget = useMemo(
    () => (s: ReturnType<typeof useDashboardStore.getState>) =>
      s.widgets.find((w) => w.instanceId === instanceId),
    [instanceId],
  );
  const widget = useDashboardStore(selectWidget);
  const updateUiState = useDashboardStore((s) => s.updateWidgetUiState);
  const resetUiState = useDashboardStore((s) => s.resetWidgetUiState);
  const removeWidget = useDashboardStore((s) => s.removeWidget);

  // Clamp position to viewport
  useLayoutEffect(() => {
    const el = menuRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const clampedX = Math.min(x, window.innerWidth - rect.width - 8);
    const clampedY = Math.min(y, window.innerHeight - rect.height - 8);
    posRef.current = { x: Math.max(8, clampedX), y: Math.max(8, clampedY) };
    el.style.left = `${String(posRef.current.x)}px`;
    el.style.top = `${String(posRef.current.y)}px`;
    el.style.visibility = 'visible';
  }, [x, y]);

  // Dismiss on click-outside or Escape
  useEffect(() => {
    function handleMouseDown(e: MouseEvent) {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) onClose();
    }
    function handleKeyDown(e: KeyboardEvent) {
      if (e.key === 'Escape') onClose();
    }
    document.addEventListener('mousedown', handleMouseDown);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handleMouseDown);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [onClose]);

  const handleUiStateChange = useCallback(
    (patch: Record<string, unknown>) => {
      updateUiState(instanceId, patch);
    },
    [updateUiState, instanceId],
  );

  const handleReset = useCallback(() => {
    resetUiState(instanceId);
  }, [resetUiState, instanceId]);

  const handleRemove = useCallback(() => {
    removeWidget(instanceId);
    onClose();
  }, [removeWidget, instanceId, onClose]);

  if (!widget) return null;

  const registration = getPlugin(widget.widgetType);
  const uiSchema = getObjectSchema(registration?.uiStateSchema);

  const menu = (
    <div
      ref={menuRef}
      className={styles.menu}
      style={{ left: x, top: y, visibility: 'hidden' }}
      role="menu"
    >
      <div className={styles.header}>
        <span className={styles.title}>{widget.title}</span>
      </div>

      {uiSchema && (
        <div className={styles.section}>
          <SchemaForm
            schema={uiSchema}
            values={widget.uiState ?? {}}
            onChange={handleUiStateChange}
          />
        </div>
      )}

      <div className={styles.divider} />

      <div className={styles.actions}>
        <button className={styles.actionBtn} onClick={handleReset}>
          <RotateCcw size={14} />
          <span>Reset to defaults</span>
        </button>
        <button className={[styles.actionBtn, styles.dangerBtn].join(' ')} onClick={handleRemove}>
          <Trash2 size={14} />
          <span>Remove widget</span>
        </button>
      </div>
    </div>
  );

  return createPortal(menu, document.body);
}

export { WidgetContextMenu };
