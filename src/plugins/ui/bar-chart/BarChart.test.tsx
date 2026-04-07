import { describe, it, expect } from 'vitest';
import { render } from '@testing-library/react';
import BarChart from './BarChart';
import { examplePayload } from './manifest';

describe('BarChart', () => {
  it('renders without crashing with example payload', () => {
    const { container } = render(
      <BarChart payload={examplePayload} width={600} height={400} />,
    );
    expect(container.querySelector('.recharts-wrapper')).toBeInTheDocument();
  });

  it('accepts payload with multiple datasets', () => {
    // Verify component doesn't throw with multi-dataset payload
    const { container } = render(
      <BarChart
        payload={{
          labels: ['A', 'B'],
          datasets: [
            { label: 'Set 1', values: [10, 20] },
            { label: 'Set 2', values: [30, 40] },
          ],
        }}
        width={600}
        height={400}
      />,
    );
    expect(container.querySelector('.recharts-wrapper')).toBeInTheDocument();
  });

  it('hides legend when uiState.showLegend is false', () => {
    const { container } = render(
      <BarChart
        payload={examplePayload}
        width={600}
        height={400}
        uiState={{ showLegend: false }}
      />,
    );
    // When showLegend is false, the Legend component is not rendered at all
    expect(container.querySelector('.recharts-legend-wrapper')).not.toBeInTheDocument();
  });

  it('renders with uiState.showGrid false', () => {
    const { container } = render(
      <BarChart
        payload={examplePayload}
        width={600}
        height={400}
        uiState={{ showGrid: false }}
      />,
    );
    expect(container.querySelector('.recharts-wrapper')).toBeInTheDocument();
  });

  it('does not render before the container has a measurable size', () => {
    const { container } = render(
      <BarChart payload={examplePayload} width={600} height={0} />,
    );

    expect(container.firstChild).toBeNull();
  });
});
