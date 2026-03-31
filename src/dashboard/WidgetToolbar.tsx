import { memo } from 'react';
import { GripVertical, RefreshCw, X } from 'lucide-react';

interface Props {
  title: string;
  onRefresh?: () => void;
  onRemove: () => void;
}

const WidgetToolbar = memo(function WidgetToolbar({ title, onRefresh, onRemove }: Props) {
  return (
    <div className="widget-toolbar">
      <div className="widget-toolbar-left">
        <span className="widget-drag-handle">
          <GripVertical size={14} />
        </span>
        <span className="widget-toolbar-title">{title}</span>
      </div>
      <div className="widget-toolbar-actions">
        {onRefresh && (
          <button
            className="widget-toolbar-btn"
            onClick={onRefresh}
            aria-label="Refresh widget"
          >
            <RefreshCw size={14} />
          </button>
        )}
        <button
          className="widget-toolbar-btn widget-toolbar-btn-danger"
          onClick={onRemove}
          aria-label="Remove widget"
        >
          <X size={14} />
        </button>
      </div>
    </div>
  );
});

export { WidgetToolbar };
