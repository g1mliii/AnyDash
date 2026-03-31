import { describe, it, expect } from 'vitest';
import { render } from '@testing-library/react';
import LineChart from './LineChart';
import { examplePayload } from './manifest';

describe('LineChart', () => {
  it('renders without crashing with example payload', () => {
    const { container } = render(
      <LineChart payload={examplePayload} width={600} height={400} />,
    );
    expect(container.querySelector('.recharts-responsive-container')).toBeInTheDocument();
  });

  it('accepts payload with multiple datasets', () => {
    const { container } = render(
      <LineChart
        payload={{
          labels: ['Mon', 'Tue', 'Wed'],
          datasets: [
            { label: 'Series A', values: [1, 2, 3] },
            { label: 'Series B', values: [4, 5, 6] },
          ],
        }}
        width={600}
        height={400}
      />,
    );
    expect(container.querySelector('.recharts-responsive-container')).toBeInTheDocument();
  });
});
