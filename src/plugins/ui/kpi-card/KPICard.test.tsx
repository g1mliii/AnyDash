import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import KPICard from './KPICard';
import { examplePayload } from './manifest';

describe('KPICard', () => {
  it('renders value and label', () => {
    render(<KPICard payload={examplePayload} width={300} height={200} />);
    expect(screen.getByText('Active Users')).toBeInTheDocument();
    expect(screen.getByText('1,234')).toBeInTheDocument();
  });

  it('renders change indicator', () => {
    render(<KPICard payload={examplePayload} width={300} height={200} />);
    expect(screen.getByText('5.2%')).toBeInTheDocument();
  });

  it('renders without change when not provided', () => {
    const payload = { label: 'Status', value: 'OK' };
    render(<KPICard payload={payload} width={300} height={200} />);
    expect(screen.getByText('Status')).toBeInTheDocument();
    expect(screen.getByText('OK')).toBeInTheDocument();
  });

  it('applies the shared color palette from uiState', () => {
    const { container } = render(
      <KPICard
        payload={examplePayload}
        width={300}
        height={200}
        uiState={{ colorPalette: 'warm' }}
      />,
    );
    expect(container.firstChild).toHaveStyle('--kpi-accent: #f87171');
  });

  it('falls back to the default shared palette when the palette is missing', () => {
    const { container } = render(
      <KPICard
        payload={examplePayload}
        width={300}
        height={200}
      />,
    );
    expect(container.firstChild).toHaveStyle('--kpi-accent: #8b5cf6');
  });

  it('falls back to the default shared palette for an unknown palette name', () => {
    const { container } = render(
      <KPICard
        payload={examplePayload}
        width={300}
        height={200}
        uiState={{ colorPalette: 'unknown-palette' }}
      />,
    );
    expect(container.firstChild).toHaveStyle('--kpi-accent: #8b5cf6');
  });
});
