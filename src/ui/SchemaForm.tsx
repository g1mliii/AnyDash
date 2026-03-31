import { useCallback, useMemo } from 'react';
import type { ZodObject, ZodRawShape } from 'zod';
import { getFieldMeta } from './schema-form-utils';
import type { FieldMeta } from './schema-form-utils';
import styles from './SchemaForm.module.css';

interface Props {
  schema: ZodObject<ZodRawShape>;
  values: Record<string, unknown>;
  onChange: (patch: Record<string, unknown>) => void;
}

function SchemaForm({ schema, values, onChange }: Props) {
  const fields = useMemo(() => {
    const result: FieldMeta[] = [];
    for (const [key, field] of Object.entries(schema.shape)) {
      const meta = getFieldMeta(key, field);
      if (meta) result.push(meta);
    }
    return result;
  }, [schema]);

  const handleChange = useCallback(
    (key: string, value: unknown) => {
      onChange({ [key]: value });
    },
    [onChange],
  );

  if (fields.length === 0) return null;

  return (
    <div className={styles.form}>
      {fields.map((field) => (
        <SchemaField
          key={field.key}
          field={field}
          value={values[field.key]}
          onChange={handleChange}
        />
      ))}
    </div>
  );
}

interface FieldProps {
  field: FieldMeta;
  value: unknown;
  onChange: (key: string, value: unknown) => void;
}

function SchemaField({ field, value, onChange }: FieldProps) {
  switch (field.type) {
    case 'boolean':
      return (
        <label className={styles.row}>
          <span className={styles.label}>{field.label}</span>
          <input
            type="checkbox"
            className={styles.toggle}
            checked={value === true}
            onChange={(e) => { onChange(field.key, e.target.checked); }}
          />
        </label>
      );

    case 'enum':
      return (
        <div className={styles.field}>
          <label className={styles.label} htmlFor={`sf-${field.key}`}>
            {field.label}
          </label>
          <select
            id={`sf-${field.key}`}
            className={styles.select}
            value={typeof value === 'string' ? value : ''}
            onChange={(e) => {
              onChange(field.key, e.target.value || undefined);
            }}
          >
            {field.isOptional && <option value="">Default</option>}
            {field.enumValues?.map((v) => (
              <option key={v} value={v}>
                {v}
              </option>
            ))}
          </select>
        </div>
      );

    case 'number':
      return (
        <div className={styles.field}>
          <label className={styles.label} htmlFor={`sf-${field.key}`}>
            {field.label}
          </label>
          <input
            id={`sf-${field.key}`}
            type="number"
            className={styles.input}
            value={value != null ? Number(value) : ''}
            min={field.min}
            max={field.max}
            placeholder={field.isOptional ? 'Default' : undefined}
            onChange={(e) => {
              const raw = e.target.value;
              onChange(field.key, raw === '' ? undefined : Number(raw));
            }}
          />
        </div>
      );

    case 'string':
      return (
        <div className={styles.field}>
          <label className={styles.label} htmlFor={`sf-${field.key}`}>
            {field.label}
          </label>
          <div className={styles.inputWrap}>
            <input
              id={`sf-${field.key}`}
              type="text"
              className={styles.input}
              value={typeof value === 'string' ? value : ''}
              placeholder={field.isOptional ? 'Default' : undefined}
              onChange={(e) => {
                onChange(field.key, e.target.value || undefined);
              }}
            />
          </div>
        </div>
      );

    default:
      return null;
  }
}

export { SchemaForm };
