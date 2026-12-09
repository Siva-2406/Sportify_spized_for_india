import type { FormEvent, KeyboardEvent } from "react";
import { RotateCcw, Sparkles, X } from "lucide-react";

interface AIDesignInputProps {
  value: string;
  onChange: (next: string) => void;
  onSubmit: () => void;
  onClear: () => void;
  onResetDesign: () => void;
  loading: boolean;
}

export function AIDesignInput({
  value,
  onChange,
  onSubmit,
  onClear,
  onResetDesign,
  loading
}: AIDesignInputProps) {
  const handleFormSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!loading && value.trim()) {
      onSubmit();
    }
  };

  const handleKeyDown = (e: KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      if (!loading && value.trim()) {
        onSubmit();
      }
    }
  };

  return (
    <form className="cust-ai-input-form" onSubmit={handleFormSubmit}>
      <label className="cust-field-label" htmlFor="ai-design-prompt-input">
        Describe Your 3D Kit
      </label>
      <textarea
        id="ai-design-prompt-input"
        className="cust-ai-textarea"
        rows={3}
        maxLength={800}
        disabled={loading}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        onKeyDown={handleKeyDown}
        placeholder="Describe your jersey... e.g., Blue and saffron cricket jersey with diagonal stripes, full sleeves, name KARTHIK and number 7"
      />
      <div className="cust-ai-btn-row">
        <button
          type="submit"
          className="si-btn si-btn-primary si-btn-sm cust-ai-generate-btn"
          disabled={loading || !value.trim()}
        >
          <Sparkles size={14} />
          {loading ? "Understanding your design..." : "Generate Design"}
        </button>
        <button
          type="button"
          className="si-btn si-btn-outline si-btn-sm"
          disabled={loading}
          onClick={onClear}
          title="Clear prompt & conversation"
        >
          <X size={13} />
          Clear
        </button>
        <button
          type="button"
          className="si-btn si-btn-ghost si-btn-sm"
          disabled={loading}
          onClick={onResetDesign}
          title="Reset 3D garment to sport default"
        >
          <RotateCcw size={13} />
          Reset Design
        </button>
      </div>
    </form>
  );
}
