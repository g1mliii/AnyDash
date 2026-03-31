import { TrendingUp, TrendingDown } from 'lucide-react';
import type { KPICardPayload } from '../../../contracts/widget-contract';
import styles from './KPICard.module.css';

interface Props {
  payload: KPICardPayload;
  width: number;
  height: number;
  uiState?: Record<string, unknown>;
}

export default function KPICard({ payload, uiState }: Props) {
  const isNumericValue = typeof payload.value === 'number';
  const showChange = uiState?.showChange !== undefined ? (uiState.showChange as boolean) : true;
  const valuePrefix = uiState?.valuePrefix !== undefined ? (uiState.valuePrefix as string) : '';
  const valueSuffix = uiState?.valueSuffix !== undefined ? (uiState.valueSuffix as string) : '';

  const formattedValue = typeof payload.value === 'number'
    ? payload.value.toLocaleString()
    : payload.value;

  return (
    <div className={styles.card}>
      <span className={styles.label}>{payload.label}</span>
      <span className={isNumericValue ? styles.valueNumeric : styles.valueText}>
        {valuePrefix}{formattedValue}{valueSuffix}
      </span>
      {showChange && payload.change != null && (
        <span
          className={
            payload.changeDirection === 'up' ? styles.changeUp : styles.changeDown
          }
        >
          {payload.changeDirection === 'up' ? (
            <TrendingUp size={14} />
          ) : (
            <TrendingDown size={14} />
          )}
          {Math.abs(payload.change)}%
        </span>
      )}
    </div>
  );
}
