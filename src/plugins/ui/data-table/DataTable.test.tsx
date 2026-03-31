import { describe, it, expect } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import DataTable from './DataTable';
import { examplePayload } from './manifest';

describe('DataTable', () => {
  it('renders column headers', () => {
    render(<DataTable payload={examplePayload} width={800} height={400} />);
    expect(screen.getByText('ID')).toBeInTheDocument();
    expect(screen.getByText('Title')).toBeInTheDocument();
    expect(screen.getByText('Status')).toBeInTheDocument();
  });

  it('renders row data', () => {
    render(<DataTable payload={examplePayload} width={800} height={400} />);
    expect(screen.getByText('Fix login bug')).toBeInTheDocument();
    expect(screen.getByText('Add dark mode')).toBeInTheDocument();
  });

  it('sorts when clicking a column header', () => {
    render(<DataTable payload={examplePayload} width={800} height={400} />);
    const titleHeader = screen.getByText('Title');
    fireEvent.click(titleHeader);

    // After clicking Title (asc sort), "Add dark mode" should come first alphabetically
    const cells = screen.getAllByRole('cell');
    // Title column is the 2nd column (index 1) — cells go ID, Title, Status per row
    const titleCells = cells.filter((_, i) => i % 3 === 1);
    expect(titleCells[0]).toBeDefined();
    expect(titleCells[0]?.textContent).toBe('Add dark mode');
  });

  it('renders duplicate rows without key collisions', () => {
    const duplicatePayload = {
      columns: [
        { key: 'name', label: 'Name', type: 'string' as const, sortable: true },
      ],
      rows: [
        { name: 'Same row' },
        { name: 'Same row' },
      ],
    };

    render(<DataTable payload={duplicatePayload} width={800} height={400} />);

    expect(screen.getAllByText('Same row')).toHaveLength(2);
  });
});
