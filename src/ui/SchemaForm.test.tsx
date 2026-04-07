import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { z } from 'zod';
import type { ZodTypeAny } from 'zod';
import { SchemaForm } from './SchemaForm';
import { getFieldMeta, camelToTitle } from './schema-form-utils';

const testSchema = z.object({
  showGrid: z.boolean().describe('Show Grid').optional(),
  curveType: z.enum(['monotone', 'linear', 'step']).describe('Curve Type').optional(),
  valuePrefix: z.string().describe('Value Prefix').optional(),
  maxRows: z.number().int().min(1).max(100).describe('Max Rows').optional(),
});

describe('camelToTitle', () => {
  it('converts camelCase to Title Case', () => {
    expect(camelToTitle('showGrid')).toBe('Show Grid');
    expect(camelToTitle('curveType')).toBe('Curve Type');
    expect(camelToTitle('maxRows')).toBe('Max Rows');
  });
});

describe('getFieldMeta', () => {
  it('extracts boolean field metadata', () => {
    const field = testSchema.shape.showGrid as ZodTypeAny;
    const meta = getFieldMeta('showGrid', field);
    expect(meta).toEqual({
      key: 'showGrid',
      label: 'Show Grid',
      type: 'boolean',
      isOptional: true,
    });
  });

  it('extracts enum field metadata', () => {
    const field = testSchema.shape.curveType as ZodTypeAny;
    const meta = getFieldMeta('curveType', field);
    expect(meta).toEqual({
      key: 'curveType',
      label: 'Curve Type',
      type: 'enum',
      isOptional: true,
      enumValues: ['monotone', 'linear', 'step'],
    });
  });

  it('extracts string field metadata', () => {
    const field = testSchema.shape.valuePrefix as ZodTypeAny;
    const meta = getFieldMeta('valuePrefix', field);
    expect(meta).toEqual({
      key: 'valuePrefix',
      label: 'Value Prefix',
      type: 'string',
      isOptional: true,
    });
  });

  it('extracts number field metadata with min/max', () => {
    const field = testSchema.shape.maxRows as ZodTypeAny;
    const meta = getFieldMeta('maxRows', field);
    expect(meta).toEqual({
      key: 'maxRows',
      label: 'Max Rows',
      type: 'number',
      isOptional: true,
      min: 1,
      max: 100,
    });
  });
});

describe('SchemaForm', () => {
  it('renders a toggle for boolean fields', () => {
    render(<SchemaForm schema={testSchema} values={{}} onChange={vi.fn()} />);
    const checkbox = screen.getByRole('checkbox');
    expect(checkbox).toBeInTheDocument();
    expect(screen.getByText('Show Grid')).toBeInTheDocument();
  });

  it('renders a select for enum fields', () => {
    render(<SchemaForm schema={testSchema} values={{}} onChange={vi.fn()} />);
    const select = screen.getByRole('combobox');
    expect(select).toBeInTheDocument();
    expect(screen.getByText('Curve Type')).toBeInTheDocument();
  });

  it('renders a text input for string fields', () => {
    render(<SchemaForm schema={testSchema} values={{}} onChange={vi.fn()} />);
    expect(screen.getByText('Value Prefix')).toBeInTheDocument();
  });

  it('adds name and autocomplete attributes to generated inputs', () => {
    render(<SchemaForm schema={testSchema} values={{}} onChange={vi.fn()} />);

    expect(screen.getByRole('checkbox')).toHaveAttribute('name', 'showGrid');
    expect(screen.getByRole('combobox')).toHaveAttribute('name', 'curveType');
    expect(screen.getByRole('spinbutton')).toHaveAttribute('name', 'maxRows');
    expect(screen.getByRole('spinbutton')).toHaveAttribute('autocomplete', 'off');
    expect(screen.getByRole('textbox', { name: 'Value Prefix' })).toHaveAttribute('name', 'valuePrefix');
    expect(screen.getByRole('textbox', { name: 'Value Prefix' })).toHaveAttribute('autocomplete', 'off');
  });

  it('renders a number input for number fields', () => {
    render(<SchemaForm schema={testSchema} values={{}} onChange={vi.fn()} />);
    const numberInput = screen.getByRole('spinbutton');
    expect(numberInput).toBeInTheDocument();
    expect(screen.getByText('Max Rows')).toBeInTheDocument();
  });

  it('calls onChange with correct patch for boolean toggle', () => {
    const onChange = vi.fn();
    render(<SchemaForm schema={testSchema} values={{}} onChange={onChange} />);
    fireEvent.click(screen.getByRole('checkbox'));
    expect(onChange).toHaveBeenCalledWith({ showGrid: true });
  });

  it('calls onChange with correct patch for enum select', () => {
    const onChange = vi.fn();
    render(<SchemaForm schema={testSchema} values={{}} onChange={onChange} />);
    fireEvent.change(screen.getByRole('combobox'), { target: { value: 'step' } });
    expect(onChange).toHaveBeenCalledWith({ curveType: 'step' });
  });

  it('calls onChange with correct patch for number input', () => {
    const onChange = vi.fn();
    render(<SchemaForm schema={testSchema} values={{}} onChange={onChange} />);
    fireEvent.change(screen.getByRole('spinbutton'), { target: { value: '25' } });
    expect(onChange).toHaveBeenCalledWith({ maxRows: 25 });
  });

  it('does not emit invalid partial state', () => {
    const onChange = vi.fn();
    render(<SchemaForm schema={testSchema} values={{}} onChange={onChange} />);
    fireEvent.change(screen.getByRole('spinbutton'), { target: { value: '0' } });
    expect(onChange).not.toHaveBeenCalled();
  });

  it('renders a clear button for optional strings with a value', () => {
    const onChange = vi.fn();
    render(
      <SchemaForm
        schema={testSchema}
        values={{ valuePrefix: '$' }}
        onChange={onChange}
      />,
    );
    fireEvent.click(screen.getByLabelText('Clear Value Prefix'));
    expect(onChange).toHaveBeenCalledWith({ valuePrefix: undefined });
  });

  it('reflects current values', () => {
    render(
      <SchemaForm
        schema={testSchema}
        values={{ showGrid: true, curveType: 'step', maxRows: 50 }}
        onChange={vi.fn()}
      />,
    );
    expect(screen.getByRole('checkbox')).toBeChecked();
    expect(screen.getByRole('combobox')).toHaveValue('step');
    expect(screen.getByRole('spinbutton')).toHaveValue(50);
  });
});
