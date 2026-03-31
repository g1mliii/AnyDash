import { Component } from 'react';
import type { ReactNode, ErrorInfo } from 'react';
import { AlertTriangle } from 'lucide-react';

interface Props {
  children: ReactNode;
  widgetTitle: string;
  onRetry?: () => void;
}

interface State {
  hasError: boolean;
  error: Error | null;
}

class WidgetErrorBoundary extends Component<Props, State> {
  constructor(props: Props) {
    super(props);
    this.state = { hasError: false, error: null };
  }

  static getDerivedStateFromError(error: Error): State {
    return { hasError: true, error };
  }

  componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    console.error(`Widget "${this.props.widgetTitle}" crashed:`, error, errorInfo);
  }

  handleRetry = () => {
    this.props.onRetry?.();
  };

  render() {
    if (this.state.hasError) {
      return (
        <div className="widget-error">
          <AlertTriangle size={24} className="widget-error-icon" />
          <p className="widget-error-title">Widget crashed</p>
          <p className="widget-error-message">
            {this.state.error?.message ?? 'An unexpected error occurred'}
          </p>
          <button className="widget-error-retry" onClick={this.handleRetry}>
            Retry
          </button>
        </div>
      );
    }

    return this.props.children;
  }
}

export { WidgetErrorBoundary };
