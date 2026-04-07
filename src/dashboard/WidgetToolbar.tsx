import { memo } from 'react';
import { GripVertical, Maximize2, Minimize2, RefreshCw, X } from 'lucide-react';

interface Props {
  title: string;
  isExpanded?: boolean;
  isConfirmingRemove?: boolean;
  onRefresh: () => void;
  onToggleExpand: () => void;
  onRequestRemove: () => void;
}

const WidgetToolbar = memo(function WidgetToolbar({
  title,
  isExpanded = false,
  isConfirmingRemove = false,
  onRefresh,
  onToggleExpand,
  onRequestRemove,
}: Props) {
  return (
    <div className="widget-toolbar">
      <div className="widget-toolbar-left">
        <span className="widget-drag-handle">
          <GripVertical size={14} />
        </span>
        <span className="widget-toolbar-title">{title}</span>
      </div>
      <div className="widget-toolbar-actions">
        <button
          className="widget-toolbar-btn"
          onClick={onRefresh}
          aria-label="Refresh widget"
        >
          <RefreshCw size={14} />
        </button>
        <button
          className="widget-toolbar-btn"
          onClick={onToggleExpand}
          aria-label={isExpanded ? 'Collapse widget' : 'Expand widget'}
          aria-pressed={isExpanded}
        >
          {isExpanded ? <Minimize2 size={14} /> : <Maximize2 size={14} />}
        </button>
        <button
          className="widget-toolbar-btn widget-toolbar-btn-danger"
          onClick={onRequestRemove}
          aria-label={isConfirmingRemove ? 'Confirm remove widget' : 'Remove widget'}
          aria-pressed={isConfirmingRemove}
        >
          <X size={14} />
        </button>
      </div>
    </div>
  );
});

export { WidgetToolbar };
