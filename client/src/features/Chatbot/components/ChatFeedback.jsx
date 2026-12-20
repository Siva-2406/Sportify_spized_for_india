import { useState } from "react";
import { ThumbsDown, ThumbsUp } from "lucide-react";

export function ChatFeedback({ messageId, initialFeedback, onSubmitFeedback }) {
  const [voted, setVoted] = useState(
    initialFeedback === undefined || initialFeedback === null
      ? null
      : initialFeedback.helpful
  );
  const [showReason, setShowReason] = useState(false);
  const [reason, setReason] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [savedNotice, setSavedNotice] = useState(false);

  const handleVote = async (helpful) => {
    setSubmitting(true);
    try {
      await onSubmitFeedback({ messageId, helpful, reason: "" });
      setVoted(helpful);
      if (!helpful) {
        setShowReason(true);
      } else {
        setShowReason(false);
        setSavedNotice(true);
      }
    } catch {
      // handled silently in UI
    } finally {
      setSubmitting(false);
    }
  };

  const handleSendReason = async (e) => {
    e.preventDefault();
    if (!reason.trim()) {
      setShowReason(false);
      return;
    }
    setSubmitting(true);
    try {
      await onSubmitFeedback({ messageId, helpful: false, reason: reason.trim() });
      setShowReason(false);
      setSavedNotice(true);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="dk-feedback-wrap">
      <div className="dk-feedback-row">
        <button
          type="button"
          className={`dk-fb-btn ${voted === true ? "active-up" : ""}`}
          disabled={submitting}
          onClick={() => handleVote(true)}
          aria-label="Helpful"
          title="Helpful"
        >
          <ThumbsUp size={12} />
          <span>Helpful</span>
        </button>
        <button
          type="button"
          className={`dk-fb-btn ${voted === false ? "active-down" : ""}`}
          disabled={submitting}
          onClick={() => handleVote(false)}
          aria-label="Not Helpful"
          title="Not Helpful"
        >
          <ThumbsDown size={12} />
          <span>Not Helpful</span>
        </button>
        {savedNotice && <span className="dk-fb-saved">Thanks for the feedback</span>}
      </div>

      {showReason && (
        <form className="dk-fb-reason-form" onSubmit={handleSendReason}>
          <input
            type="text"
            value={reason}
            onChange={(e) => setReason(e.target.value)}
            placeholder="What went wrong or was missing?"
            aria-label="Feedback details"
            maxLength={200}
          />
          <button type="submit" disabled={submitting}>
            Send
          </button>
        </form>
      )}
    </div>
  );
}
