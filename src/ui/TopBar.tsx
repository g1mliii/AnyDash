import { Plus } from 'lucide-react';
import { useDashboardStore } from '../stores/dashboardStore';
import styles from './TopBar.module.css';

interface Props {
  onAddWidget: () => void;
}

function TopBar({ onAddWidget }: Props) {
  const dashboardName = useDashboardStore((s) => s.meta.name);

  return (
    <header className={styles.bar}>
      <h1 className={styles.title}>{dashboardName}</h1>
      <div className={styles.actions}>
        <button className={styles.addBtn} onClick={onAddWidget}>
          <Plus size={16} />
          <span>Add Widget</span>
        </button>
      </div>
    </header>
  );
}

export { TopBar };
