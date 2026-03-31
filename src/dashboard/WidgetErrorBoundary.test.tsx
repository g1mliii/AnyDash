import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { WidgetErrorBoundary } from './WidgetErrorBoundary';

function ThrowingChild({ shouldThrow }: { shouldThrow: boolean }) {
  if (shouldThrow) {
    throw new Error('Widget exploded');
  }
  return <div data-testid="child">OK</div>;
}

describe('WidgetErrorBoundary', () => {
  const originalError = console.error;
  beforeEach(() => {
    console.error = vi.fn();
  });
  afterEach(() => {
    console.error = originalError;
  });

  it('renders children when no error', () => {
    render(
      <WidgetErrorBoundary widgetTitle="Test">
        <ThrowingChild shouldThrow={false} />
      </WidgetErrorBoundary>,
    );
    expect(screen.getByTestId('child')).toBeInTheDocument();
  });

  it('renders error fallback when child throws', () => {
    render(
      <WidgetErrorBoundary widgetTitle="Test">
        <ThrowingChild shouldThrow={true} />
      </WidgetErrorBoundary>,
    );
    expect(screen.getByText('Widget crashed')).toBeInTheDocument();
    expect(screen.getByText('Widget exploded')).toBeInTheDocument();
  });

  it('shows retry button in error state', () => {
    render(
      <WidgetErrorBoundary widgetTitle="Test">
        <ThrowingChild shouldThrow={true} />
      </WidgetErrorBoundary>,
    );
    expect(screen.getByText('Retry')).toBeInTheDocument();
  });

  it('calls onRetry when retry button is clicked', () => {
    const onRetry = vi.fn();
    render(
      <WidgetErrorBoundary widgetTitle="Test" onRetry={onRetry}>
        <ThrowingChild shouldThrow={true} />
      </WidgetErrorBoundary>,
    );
    fireEvent.click(screen.getByText('Retry'));
    expect(onRetry).toHaveBeenCalledOnce();
  });
});
