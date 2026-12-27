import { X } from "lucide-react";

export function ChatbotLauncher({
  isOpen,
  hasUnread,
  inStudio,
  onToggle
}) {
  return (
    <div className={`dk-launcher-wrap ${inStudio ? "in-studio" : ""}`}>
      <button
        type="button"
        className={`dk-launcher-btn ${isOpen ? "is-open" : ""}`}
        onClick={onToggle}
        aria-label={isOpen ? "Close DISEK AI" : "Ask DISEK AI"}
        aria-expanded={isOpen}
        title="DISEK AI – Your Smart Sportswear Assistant"
      >
        <span className="dk-launcher-icon" aria-hidden="true">
          {isOpen ? (
            <X size={20} />
          ) : (
            <svg viewBox="0 0 28 28" width="22" height="22" fill="none">
              <path
                d="M14 3L23.5 8.5V19.5L14 25L4.5 19.5V8.5L14 3Z"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinejoin="round"
              />
              <circle cx="14" cy="14" r="3.6" fill="#FFD629" />
            </svg>
          )}
        </span>
        {!isOpen && (
          <span className="dk-launcher-label">
            Ask DISEK AI
            <span className="dk-launcher-online-dot" aria-hidden="true" />
          </span>
        )}
        {hasUnread && !isOpen && (
          <span className="dk-launcher-unread" aria-label="New message available" />
        )}
      </button>
    </div>
  );
}
