import { useRef } from "react";
import { RefreshCw, Send } from "lucide-react";

export function ChatInput({
  value,
  onChange,
  onSend,
  disabled = false,
  error = "",
  onRetry,
  placeholder = "Ask Disek about jerseys, 3D Studio, sizing, or orders..."
}) {
  const textareaRef = useRef(null);

  const handleKeyDown = (e) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      if (!disabled && value.trim()) {
        onSend();
      }
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!disabled && value.trim()) {
      onSend();
    }
  };

  return (
    <div className="dk-input-area">
      {error && (
        <div className="dk-error-bar" role="alert">
          <span>{error}</span>
          {onRetry && (
            <button type="button" className="dk-retry-btn" onClick={onRetry}>
              <RefreshCw size={12} />
              Retry
            </button>
          )}
        </div>
      )}

      <form className="dk-input-form" onSubmit={handleSubmit}>
        <textarea
          ref={textareaRef}
          rows={1}
          maxLength={1500}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder={placeholder}
          aria-label="Message Ask Disek"
          disabled={disabled}
          className="dk-textarea"
        />
        <button
          type="submit"
          className="dk-send-btn"
          disabled={disabled || !value.trim()}
          aria-label="Send message"
          title="Send message"
        >
          <Send size={16} />
        </button>
      </form>
      <div className="dk-input-foot">
        <span>Powered by DISEK – Spized for India RAG · 15 Sports</span>
        {value.length > 1100 && (
          <span className="tabular-nums">{value.length}/1500</span>
        )}
      </div>
    </div>
  );
}
