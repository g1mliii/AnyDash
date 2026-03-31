import { memo } from 'react';
import { LayoutDashboard, MessageSquare, Settings } from 'lucide-react';
import styles from './Sidebar.module.css';

const Sidebar = memo(function Sidebar() {
  return (
    <nav className={styles.sidebar}>
      <div className={styles.top}>
        <button className={[styles.navBtn, styles.active].filter(Boolean).join(' ')} aria-label="Dashboard">
          <LayoutDashboard size={20} />
        </button>
        <button className={styles.navBtn} disabled aria-label="Chat (coming soon)">
          <MessageSquare size={20} />
        </button>
        <button className={styles.navBtn} disabled aria-label="Settings (coming soon)">
          <Settings size={20} />
        </button>
      </div>
      <div className={styles.bottom}>
        <span className={styles.version}>v0.1</span>
      </div>
    </nav>
  );
});

export { Sidebar };
