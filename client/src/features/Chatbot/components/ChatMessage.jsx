import { useState } from "react";
import { Link } from "react-router-dom";
import { ArrowRight, Check, Copy, Headset } from "lucide-react";
import { MarkdownLite } from "../utils/markdownLite";
import { ProductRecommendationCard } from "./ProductRecommendationCard";
import { ChatFeedback } from "./ChatFeedback";

function formatMsgTime(iso) {
  if (!iso) return "";
  try {
    return new Date(iso).toLocaleTimeString([], {
      hour: "2-digit",
      minute: "2-digit"
    });
  } catch {
    return "";
  }
}

export function DisekAvatar({ size = 28 }) {
  return (
    <span className="dk-avatar" style={{ width: size, height: size }} aria-hidden="true">
      <svg viewBox="0 0 28 28" width={size * 0.65} height={size * 0.65} fill="none">
        <path
          d="M14 3L24 8.5V19.5L14 25L4 19.5V8.5L14 3Z"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinejoin="round"
        />
        <circle cx="14" cy="14" r="3.5" fill="#FFD629" />
      </svg>
    </span>
  );
}

export function ChatMessage({
  message,
  isStreaming = false,
  onNavigate,
  onSubmitFeedback,
  onOpenEscalation
}) {
  const isUser = message.role === "user";
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(String(message.content || ""));
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      // Clipboard API may be blocked in restricted contexts
    }
  };

  return (
    <div className={`dk-msg-row ${isUser ? "is-user" : "is-assistant"}`}>
      {!isUser && <DisekAvatar size={28} />}

      <div className="dk-msg-col">
        <div className={`dk-bubble ${isUser ? "is-user" : "is-assistant"}`}>
          {isUser ? (
            <p className="dk-user-text">{message.content}</p>
          ) : (
            <div className="dk-assistant-content">
              {message.content ? (
                <MarkdownLite content={message.content} onNavigate={onNavigate} />
              ) : (
                isStreaming && (
                  <div className="dk-typing" aria-label="Disek is typing">
                    <span />
                    <span />
                    <span />
                  </div>
                )
              )}
              {isStreaming && message.content && (
                <span className="dk-stream-cursor" aria-hidden="true" />
              )}
            </div>
          )}
        </div>

        {!isUser && Array.isArray(message.recommendedProducts) && message.recommendedProducts.length > 0 && (
          <div className="dk-prod-list">
            {message.recommendedProducts.map((prod) => (
              <ProductRecommendationCard
                key={prod.id}
                product={prod}
                onNavigate={onNavigate}
              />
            ))}
          </div>
        )}

        {!isUser && Array.isArray(message.quickActions) && message.quickActions.length > 0 && (
          <div className="dk-msg-actions">
            {message.quickActions.map((act) => (
              <Link
                key={`${act.route}-${act.label}`}
                to={act.route}
                className={`dk-action-btn ${act.variant === "primary" ? "primary" : ""}`}
                onClick={() => onNavigate?.(act.route)}
              >
                <span>{act.label}</span>
                <ArrowRight size={13} />
              </Link>
            ))}
          </div>
        )}

        {!isUser && message.escalationSuggested && !isStreaming && (
          <div className="dk-escalate-strip">
            <button
              type="button"
              className="dk-escalate-btn"
              onClick={() => onOpenEscalation?.()}
            >
              <Headset size={13} />
              Submit Support Enquiry
            </button>
            <Link
              to="/contact"
              className="dk-escalate-link"
              onClick={() => onNavigate?.("/contact")}
            >
              Open Contact Page
            </Link>
          </div>
        )}

        <div className="dk-msg-meta">
          <span className="dk-msg-time">{formatMsgTime(message.createdAt)}</span>
          {!isUser && !isStreaming && message.content && (
            <button
              type="button"
              className="dk-fb-btn"
              onClick={handleCopy}
              aria-label="Copy response"
              title="Copy response"
            >
              {copied ? <Check size={12} /> : <Copy size={12} />}
              <span>{copied ? "Copied" : "Copy"}</span>
            </button>
          )}
          {!isUser && !isStreaming && message.id && !String(message.id).startsWith("WELCOME") && (
            <ChatFeedback
              messageId={message.id}
              initialFeedback={message.feedback}
              onSubmitFeedback={onSubmitFeedback}
            />
          )}
        </div>
      </div>
    </div>
  );
}
