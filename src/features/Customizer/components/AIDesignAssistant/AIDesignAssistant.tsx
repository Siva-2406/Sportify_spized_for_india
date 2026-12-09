import { AlertCircle, RefreshCw, Sparkles } from "lucide-react";
import { useAIDesignAssistant } from "../../hooks/useAIDesignAssistant";
import { AIDesignInput } from "./AIDesignInput";
import { AIDesignSuggestions } from "./AIDesignSuggestions";
import { AIDesignSummary } from "./AIDesignSummary";
import type { CustomizationDesign } from "../../types/customization.types";

interface AIDesignAssistantProps {
  design: CustomizationDesign;
  sportConfig: any;
  activeProduct: any;
  updateDesign: (
    updater:
      | Partial<CustomizationDesign>
      | ((curr: CustomizationDesign) => CustomizationDesign)
  ) => void;
  onResetAll: () => void;
  onShowToast?: (message: string, type?: "success" | "error" | "info") => void;
}

export function AIDesignAssistant({
  design,
  sportConfig,
  activeProduct,
  updateDesign,
  onResetAll,
  onShowToast
}: AIDesignAssistantProps) {
  const {
    prompt,
    setPrompt,
    loading,
    error,
    lastPrompt,
    turns,
    isPreviewPending,
    latestSummary,
    latestUnsupported,
    submitPrompt,
    applyPreview,
    undoPreview,
    regenerate,
    clearAssistant
  } = useAIDesignAssistant({
    design,
    sportSlug: sportConfig.slug,
    productId: activeProduct?.id || design.productId,
    updateDesign,
    onShowToast
  });

  const handleReset = () => {
    clearAssistant();
    onResetAll();
  };

  return (
    <div className="cust-panel-stack cust-ai-panel">
      <div className="cust-ai-header">
        <div className="cust-ai-title-row">
          <span className="cust-ai-badge-icon" aria-hidden="true">
            <Sparkles size={16} />
          </span>
          <div>
            <strong className="cust-ai-title">AI Design Assistant</strong>
            <p className="cust-ai-subtitle">
              Describe your dream sportswear. I&apos;ll design it for you.
            </p>
          </div>
        </div>
        <small className="cust-hint">
          Live target: {sportConfig.name} · {activeProduct?.name || design.productName}
        </small>
      </div>

      <AIDesignInput
        value={prompt}
        onChange={setPrompt}
        onSubmit={() => submitPrompt()}
        onClear={clearAssistant}
        onResetDesign={handleReset}
        loading={loading}
      />

      {loading && (
        <div className="cust-ai-loading-bar" role="status" aria-live="polite">
          <span className="cust-ai-spinner" aria-hidden="true" />
          <span>Understanding your design and updating 3D garment...</span>
        </div>
      )}

      {error && (
        <div className="cust-ai-error-box" role="alert">
          <div className="cust-ai-error-msg">
            <AlertCircle size={15} />
            <span>{error}</span>
          </div>
          {lastPrompt && (
            <button
              type="button"
              className="si-btn si-btn-outline si-btn-sm"
              onClick={() => submitPrompt(lastPrompt)}
            >
              <RefreshCw size={13} />
              Retry
            </button>
          )}
        </div>
      )}

      <AIDesignSummary
        changeSummary={latestSummary}
        unsupportedRequests={latestUnsupported}
        isPreviewPending={isPreviewPending}
        canRegenerate={Boolean(lastPrompt)}
        loading={loading}
        onApply={applyPreview}
        onUndo={undoPreview}
        onRegenerate={regenerate}
      />

      {turns.length > 0 && (
        <div className="cust-ai-history" aria-label="AI Design refinement history">
          <span className="cust-field-label">Refinement Conversation</span>
          <div className="cust-ai-turn-list">
            {turns.slice(-6).map((turn) => (
              <div
                key={turn.id}
                className={`cust-ai-turn ${turn.role === "user" ? "user" : "assistant"}`}
              >
                <span className="cust-ai-turn-role">
                  {turn.role === "user" ? "You" : "Sportify AI"}
                </span>
                <p>{turn.content}</p>
              </div>
            ))}
          </div>
        </div>
      )}

      <AIDesignSuggestions
        disabled={loading}
        onSelectPrompt={(chosen) => {
          setPrompt(chosen);
          submitPrompt(chosen);
        }}
      />
    </div>
  );
}
