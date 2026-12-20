import { AlertTriangle, Check, RefreshCw, Undo2 } from "lucide-react";

interface AIDesignSummaryProps {
  changeSummary: string[];
  unsupportedRequests: string[];
  isPreviewPending: boolean;
  canRegenerate: boolean;
  loading: boolean;
  onApply: () => void;
  onUndo: () => void;
  onRegenerate: () => void;
}

export function AIDesignSummary({
  changeSummary,
  unsupportedRequests,
  isPreviewPending,
  canRegenerate,
  loading,
  onApply,
  onUndo,
  onRegenerate
}: AIDesignSummaryProps) {
  if (
    changeSummary.length === 0 &&
    unsupportedRequests.length === 0 &&
    !isPreviewPending
  ) {
    return null;
  }

  return (
    <div className="cust-ai-summary-card">
      {isPreviewPending && (
        <div className="cust-ai-preview-banner">
          <span className="cust-ai-preview-dot" />
          <strong>Live 3D Preview Updated</strong>
        </div>
      )}

      {changeSummary.length > 0 && (
        <div className="cust-ai-summary-section">
          <span className="cust-field-label">Applied Changes</span>
          <ul className="cust-ai-change-list">
            {changeSummary.map((item, idx) => (
              <li key={`${idx}-${item.slice(0, 12)}`}>{item}</li>
            ))}
          </ul>
        </div>
      )}

      {unsupportedRequests.length > 0 && (
        <div className="cust-ai-unsupported-box" role="status">
          <div className="cust-ai-unsupported-head">
            <AlertTriangle size={14} />
            <span>Unsupported / Notes</span>
          </div>
          <ul>
            {unsupportedRequests.map((item, idx) => (
              <li key={`${idx}-${item.slice(0, 12)}`}>{item}</li>
            ))}
          </ul>
        </div>
      )}

      <div className="cust-ai-action-row">
        {isPreviewPending && (
          <>
            <button
              type="button"
              className="si-btn si-btn-green si-btn-sm"
              disabled={loading}
              onClick={onApply}
            >
              <Check size={14} />
              Apply Changes
            </button>
            <button
              type="button"
              className="si-btn si-btn-outline si-btn-sm"
              disabled={loading}
              onClick={onUndo}
            >
              <Undo2 size={14} />
              Undo AI Changes
            </button>
          </>
        )}

        {canRegenerate && (
          <button
            type="button"
            className="si-btn si-btn-outline si-btn-sm"
            disabled={loading}
            onClick={onRegenerate}
          >
            <RefreshCw size={13} />
            Regenerate
          </button>
        )}
      </div>
    </div>
  );
}
