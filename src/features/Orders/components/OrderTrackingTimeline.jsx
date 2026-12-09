import { Check, Clock, Truck, XCircle } from "lucide-react";
import { buildOrderTrackingTimeline } from "../utils/orderLogic";

function formatTimelineTimestamp(ts) {
  if (!ts) return "";
  try {
    return new Date(ts).toLocaleString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit"
    });
  } catch {
    return "";
  }
}

export function OrderTrackingTimeline({ order, statusHistory, compact = false }) {
  const timeline = buildOrderTrackingTimeline(order, statusHistory);
  const completedCount = timeline.milestones.filter((m) => m.state === "completed").length;

  return (
    <div
      className={`si-otimeline-wrap ${compact ? "si-otimeline-compact" : ""}`}
      aria-label="Order tracking timeline"
    >
      <div className="si-otimeline-meta">
        <div className="si-otimeline-meta-left">
          <Truck size={16} aria-hidden="true" />
          <span>
            {timeline.isCancelled
              ? "Order Cancelled"
              : timeline.isFailed
                ? "Payment Attention Required"
                : `${completedCount} of ${timeline.milestones.length} milestones completed`}
          </span>
        </div>
        <div className="si-otimeline-meta-right">
          {order.courierPartner ? <span>Courier: {order.courierPartner}</span> : null}
          {order.trackingNumber ? <span>Tracking: {order.trackingNumber}</span> : null}
          {order.expectedDeliveryDate && !timeline.isCancelled ? (
            <span>Est. Delivery: {formatTimelineTimestamp(order.expectedDeliveryDate).split(",")[0]}</span>
          ) : null}
        </div>
      </div>

      {(timeline.isCancelled || timeline.isFailed) && timeline.terminalEvent && (
        <div className="si-otimeline-terminal" role="status">
          <XCircle size={18} aria-hidden="true" />
          <div>
            <strong>{timeline.terminalEvent.stage}</strong>
            <p>
              {timeline.terminalEvent.note ||
                order.cancellationReason ||
                "This order is no longer in active production."}
            </p>
            {timeline.terminalEvent.timestamp && (
              <small className="tabular-nums">
                Updated {formatTimelineTimestamp(timeline.terminalEvent.timestamp)}
              </small>
            )}
          </div>
        </div>
      )}

      <ol className="si-otimeline-list">
        {timeline.milestones.map((step, index) => {
          const isCompleted = step.state === "completed";
          const isCurrent = step.state === "current";
          return (
            <li
              key={step.key}
              className={`si-otimeline-step is-${step.state}`}
              aria-current={isCurrent ? "step" : undefined}
            >
              <div className="si-otimeline-rail" aria-hidden="true">
                <span className="si-otimeline-node">
                  {isCompleted ? (
                    <Check size={13} strokeWidth={2.75} />
                  ) : isCurrent ? (
                    <Clock size={13} strokeWidth={2.5} />
                  ) : (
                    <span className="tabular-nums">{index + 1}</span>
                  )}
                </span>
                {index < timeline.milestones.length - 1 && <span className="si-otimeline-line" />}
              </div>

              <div className="si-otimeline-content">
                <div className="si-otimeline-row">
                  <strong className="si-otimeline-title">{step.label}</strong>
                  <span className="si-otimeline-time tabular-nums">
                    {step.timestamp
                      ? formatTimelineTimestamp(step.timestamp)
                      : isCurrent
                        ? "In progress"
                        : "Pending"}
                  </span>
                </div>
                {!compact && <p className="si-otimeline-desc">{step.description}</p>}
              </div>
            </li>
          );
        })}
      </ol>
    </div>
  );
}
