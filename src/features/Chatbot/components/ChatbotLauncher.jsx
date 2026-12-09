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
        aria-label="Ask Disek anything you want"
        aria-expanded={isOpen}
        title="Ask Disek anything you want"
      >
        <span className="dk-launcher-glow" aria-hidden="true" />
        <span className="dk-launcher-icon" aria-hidden="true">
          {isOpen ? (
            <X size={22} />
          ) : (
            <svg viewBox="0 0 28 28" width="24" height="24" fill="none">
              <circle cx="14" cy="14" r="12" stroke="currentColor" strokeWidth="2" opacity="0.25" />
              <path
                d="M8.5 11.5C8.5 9.843 9.843 8.5 11.5 8.5H16.5C18.157 8.5 19.5 9.843 19.5 11.5V15.2C19.5 16.857 18.157 18.2 16.5 18.2H13L9.5 21V18.2C8.9 17.8 8.5 17 8.5 15.2V11.5Z"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinejoin="round"
              />
              <circle cx="12" cy="13.5" r="1.2" fill="#FF671F" />
              <circle cx="16" cy="13.5" r="1.2" fill="#046A38" />
            </svg>
          )}
        </span>
        {hasUnread && !isOpen && (
          <span className="dk-launcher-unread" aria-label="New message available" />
        )}
      </button>
      {!isOpen && (
        <div className="dk-launcher-tooltip" role="tooltip">
          Ask Disek anything you want
        </div>
      )}
    </div>
  );
}
