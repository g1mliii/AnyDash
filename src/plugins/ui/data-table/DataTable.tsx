import { useState, useMemo, useCallback } from 'react';
import { ArrowUp, ArrowDown } from 'lucide-react';
import type { DataTablePayload } from '../../../contracts/widget-contract';
import styles from './DataTable.module.css';

interface Props {
  payload: DataTablePayload;
  width: number;
  height: number;
  uiState?: Record<string, unknown>;
}

interface SortState {
  column: string | null;
  direction: 'asc' | 'desc';
}

const DEFAULT_MAX_ROWS = 200;

function toSafeString(val: unknown): string {
  if (val == null) return '';
  if (typeof val === 'string') return val;
  if (typeof val === 'number' || typeof val === 'boolean') return String(val);
  return JSON.stringify(val);
}

function compareValues(a: unknown, b: unknown, type: string): number {
  if (a == null && b == null) return 0;
  if (a == null) return -1;
  if (b == null) return 1;

  switch (type) {
    case 'number':
      return Number(a) - Number(b);
    case 'boolean':
      return Number(Boolean(a)) - Number(Boolean(b));
    case 'date':
      return new Date(toSafeString(a)).getTime() - new Date(toSafeString(b)).getTime();
    default:
      return toSafeString(a).localeCompare(toSafeString(b));
  }
}

export default function DataTable({ payload, uiState }: Props) {
  const [sort, setSort] = useState<SortState>({ column: null, direction: 'asc' });
  const striped = uiState?.striped !== undefined ? (uiState.striped as boolean) : true;
  const compact = uiState?.compact !== undefined ? (uiState.compact as boolean) : false;
  const maxRows = uiState?.maxRows as number | undefined;

  const sortedRows = useMemo(() => {
    if (!sort.column) return payload.rows;
    const col = payload.columns.find((c) => c.key === sort.column);
    if (!col) return payload.rows;

    return [...payload.rows].sort((a, b) => {
      const cmp = compareValues(
        a[col.key],
        b[col.key],
        col.type,
      );
      return sort.direction === 'asc' ? cmp : -cmp;
    });
  }, [payload.rows, payload.columns, sort]);

  // Issue 17: stable function reference — <th> elements won't get new prop on every render
  const handleSort = useCallback((key: string) => {
    setSort((prev) => ({
      column: key,
      direction: prev.column === key && prev.direction === 'asc' ? 'desc' : 'asc',
    }));
  }, []);

  // Issue 10: enforce row cap — DEFAULT_MAX_ROWS when uiState.maxRows is not set
  const displayRows = sortedRows.slice(0, maxRows ?? DEFAULT_MAX_ROWS);

  const tableClasses = [styles.table, compact && styles.compact].filter(Boolean).join(' ');

  return (
    <div className={styles.wrapper}>
      <table className={tableClasses}>
        <thead>
          <tr>
            {payload.columns.map((col) => (
              <th
                key={col.key}
                className={[styles.header, col.sortable && styles.sortable].filter(Boolean).join(' ')}
                onClick={col.sortable ? () => { handleSort(col.key); } : undefined}
              >
                <span className={styles.headerContent}>
                  {col.label}
                  {sort.column === col.key && (
                    <span className={styles.sortIcon}>
                      {sort.direction === 'asc' ? <ArrowUp size={12} /> : <ArrowDown size={12} />}
                    </span>
                  )}
                </span>
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {displayRows.map((row, rowIdx) => {
            // Composite keys still need a duplicate-safe tiebreaker.
            const compositeKey = payload.columns.length > 0
              ? payload.columns.map((c) => toSafeString(row[c.key])).join('\x00')
              : '';
            const rowKey = `${String(rowIdx)}:${compositeKey}`;
            return (
              <tr key={rowKey} className={striped ? styles.row : styles.rowPlain}>
                {payload.columns.map((col) => (
                  <td
                    key={col.key}
                    className={
                      col.type === 'number' ? styles.cellNumeric : styles.cell
                    }
                  >
                    {toSafeString(row[col.key])}
                  </td>
                ))}
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
