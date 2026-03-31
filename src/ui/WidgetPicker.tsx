import { useEffect, useMemo, useRef } from 'react';
import { BarChart3, TrendingUp, CreditCard, Table, X } from 'lucide-react';
import { getAllPlugins } from '../plugins/registry';
import styles from './WidgetPicker.module.css';

interface Props {
  isOpen: boolean;
  onSelect: (widgetType: string) => void;
  onClose: () => void;
}

const WIDGET_ICONS: Record<string, React.ReactNode> = {
  'bar-chart': <BarChart3 size={20} />,
  'line-chart': <TrendingUp size={20} />,
  'kpi-card': <CreditCard size={20} />,
  'data-table': <Table size={20} />,
};

function WidgetPicker({ isOpen, onSelect, onClose }: Props) {
  const dialogRef = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    if (isOpen && !dialog.open) {
      dialog.showModal();
    } else if (!isOpen && dialog.open) {
      dialog.close();
    }
  }, [isOpen]);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    function handleClose() {
      onClose();
    }

    dialog.addEventListener('close', handleClose);
    return () => { dialog.removeEventListener('close', handleClose); };
  }, [onClose]);

  function handleBackdropClick(e: React.MouseEvent<HTMLDialogElement>) {
    if (e.target === dialogRef.current) {
      onClose();
    }
  }


  const plugins = useMemo(() => getAllPlugins(), []);

  return (
    <dialog ref={dialogRef} className={styles.dialog} onClick={handleBackdropClick}>
      <div className={styles.panel}>
        <div className={styles.header}>
          <h2 className={styles.title}>Add Widget</h2>
          <button className={styles.closeBtn} onClick={onClose} aria-label="Close">
            <X size={16} />
          </button>
        </div>
        <ul className={styles.list}>
          {plugins.map((p) => (
            <li key={p.manifest.widgetType}>
              <button
                className={styles.option}
                onClick={() => { onSelect(p.manifest.widgetType); }}
              >
                <span className={styles.optionIcon}>
                  {WIDGET_ICONS[p.manifest.widgetType] ?? <BarChart3 size={20} />}
                </span>
                <span className={styles.optionText}>
                  <span className={styles.optionName}>{p.manifest.title}</span>
                  <span className={styles.optionDesc}>{p.manifest.description}</span>
                </span>
              </button>
            </li>
          ))}
        </ul>
      </div>
    </dialog>
  );
}

export { WidgetPicker };
