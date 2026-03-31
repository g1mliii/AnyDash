import { memo } from 'react';
import { LayoutDashboard, Plus, Sparkles } from 'lucide-react';
import styles from './EmptyState.module.css';

interface Props {
  onAddWidget: () => void;
}

const SUGGESTIONS = [
  'Show me my GitHub activity this month',
  'Track the weather in three cities',
  'Compare my repo stars over time',
];

const EmptyState = memo(function EmptyState({ onAddWidget }: Props) {
  return (
    <div className={styles.container}>
      <LayoutDashboard size={48} className={styles.icon} />
      <h2 className={styles.heading}>Your dashboard is empty</h2>
      <p className={styles.subtext}>
        Add widgets to start building your personal dashboard.
      </p>

      <div className={styles.actions}>
        <button className={styles.addBtn} onClick={onAddWidget}>
          <Plus size={16} />
          Add a widget
        </button>
        <button className={styles.aiBtn} disabled>
          <Sparkles size={16} />
          Ask AI to build a dashboard
        </button>
      </div>

      <div className={styles.suggestions}>
        <p className={styles.suggestLabel}>Try asking:</p>
        <div className={styles.chips}>
          {SUGGESTIONS.map((s) => (
            <span key={s} className={styles.chip}>
              {s}
            </span>
          ))}
        </div>
      </div>
    </div>
  );
});

export { EmptyState };
