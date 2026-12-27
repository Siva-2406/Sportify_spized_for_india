import { useEffect } from "react";
import { Link } from "react-router-dom";
import { Clock, Package, ShoppingBag } from "lucide-react";
import { AnimatedCheckmark } from "./AnimatedCheckmark";
import { soundManager } from "../../services/sound/SoundManager";
import "./feedback.css";

const CONFETTI_SPECS = [
  { tx: "-74px", ty: "-52px", rot: "-24deg", color: "#FFD629", delay: "0.3s" },
  { tx: "-48px", ty: "-72px", rot: "18deg", color: "#16A34A", delay: "0.36s" },
  { tx: "-18px", ty: "-80px", rot: "-14deg", color: "#101D35", delay: "0.28s" },
  { tx: "16px", ty: "-82px", rot: "28deg", color: "#FFD629", delay: "0.34s" },
  { tx: "46px", ty: "-68px", rot: "-32deg", color: "#16A34A", delay: "0.32s" },
  { tx: "76px", ty: "-48px", rot: "22deg", color: "#FFD629", delay: "0.38s" },
  { tx: "-86px", ty: "-14px", rot: "16deg", color: "#16A34A", delay: "0.4s" },
  { tx: "84px", ty: "-10px", rot: "-18deg", color: "#101D35", delay: "0.42s" }
];

export function OrderSuccessModal({ order, open, onClose }) {
  const isPendingPayment =
    order && String(order.paymentStatus || "").toLowerCase() === "pending" && order.payment !== "cod";

  useEffect(() => {
    if (!open || !order?.orderId) return;
    const guardKey = `disek-celebrated-${order.orderId}`;
    try {
      if (window.sessionStorage.getItem(guardKey) === "1") return;
      window.sessionStorage.setItem(guardKey, "1");
    } catch {
      // Ignore storage access restrictions
    }
    if (!isPendingPayment) {
      soundManager.play("orderSuccess");
    }
  }, [open, order?.orderId, isPendingPayment]);

  useEffect(() => {
    if (!open) return undefined;
    const onKey = (e) => {
      if (e.key === "Escape") onClose?.();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, onClose]);

  if (!open || !order) return null;

  return (
    <div
      className="dk-feedback-backdrop"
      role="dialog"
      aria-modal="true"
      aria-labelledby="dk-order-success-title"
    >
      <div className="dk-celebrate-modal">
        <div className="dk-celebrate-top-bar" aria-hidden="true" />
        <div className="dk-celebrate-body">
          {!isPendingPayment && (
            <div className="dk-confetti-layer" aria-hidden="true">
              {CONFETTI_SPECS.map((c, idx) => (
                <span
                  key={idx}
                  className="dk-confetti-dot"
                  style={{
                    "--tx": c.tx,
                    "--ty": c.ty,
                    "--rot": c.rot,
                    background: c.color,
                    animationDelay: c.delay
                  }}
                />
              ))}
            </div>
          )}

          {isPendingPayment ? (
            <div className="dk-logout-icon-wrap" aria-hidden="true" style={{ width: 72, height: 72 }}>
              <Clock size={32} />
            </div>
          ) : (
            <AnimatedCheckmark size={80} />
          )}

          <h2 id="dk-order-success-title">
            {isPendingPayment ? "PAYMENT PENDING" : "ORDER PLACED SUCCESSFULLY!"}
          </h2>

          <p className="dk-celebrate-subtitle">
            {isPendingPayment
              ? "Your order is saved and awaiting payment confirmation."
              : "Your game. Your style. Your order is confirmed!"}
          </p>

          <div className="dk-celebrate-id">
            <span>Order ID:</span>
            <strong>{order.orderId}</strong>
          </div>

          <div className="dk-celebrate-actions">
            <Link to="/orders" className="si-btn si-btn-primary" onClick={onClose}>
              <Package size={16} />
              VIEW MY ORDER
            </Link>
            <Link to="/products" className="si-btn si-btn-outline" onClick={onClose}>
              <ShoppingBag size={16} />
              CONTINUE SHOPPING
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
