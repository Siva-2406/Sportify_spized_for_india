import { useEffect } from "react";
import { Link, useLocation } from "react-router-dom";
import { Clock, Package, ShoppingBag } from "lucide-react";
import { AnimatedCheckmark } from "../../../components/feedback/AnimatedCheckmark";
import { soundManager } from "../../../services/sound/SoundManager";
import { formatINR } from "../../../utils/formatters";
import "../../../components/feedback/feedback.css";
import "../styles/orders.css";

const CONFETTI_SPECS = [
  { tx: "-86px", ty: "-58px", rot: "-24deg", color: "#FFD629", delay: "0.3s" },
  { tx: "-54px", ty: "-78px", rot: "18deg", color: "#16A34A", delay: "0.36s" },
  { tx: "-20px", ty: "-88px", rot: "-14deg", color: "#101D35", delay: "0.28s" },
  { tx: "18px", ty: "-90px", rot: "28deg", color: "#FFD629", delay: "0.34s" },
  { tx: "52px", ty: "-74px", rot: "-32deg", color: "#16A34A", delay: "0.32s" },
  { tx: "86px", ty: "-54px", rot: "22deg", color: "#FFD629", delay: "0.38s" },
  { tx: "-96px", ty: "-14px", rot: "16deg", color: "#16A34A", delay: "0.4s" },
  { tx: "94px", ty: "-10px", rot: "-18deg", color: "#101D35", delay: "0.42s" }
];

export function OrderSuccessPage() {
  const { state } = useLocation();
  const order = state?.order;
  const isPendingOnline =
    order && String(order.paymentStatus || "").toLowerCase() === "pending" && order.payment !== "cod";

  useEffect(() => {
    if (!order?.orderId || isPendingOnline) return;
    const guardKey = `disek-celebrated-${order.orderId}`;
    try {
      if (window.sessionStorage.getItem(guardKey) === "1") return;
      window.sessionStorage.setItem(guardKey, "1");
    } catch {
      // Ignore storage access restrictions
    }
    soundManager.play("orderSuccess");
  }, [order?.orderId, isPendingOnline]);

  return (
    <div className="si-order-success-page">
      <div className="si-container">
        <div className="si-card si-success-card" style={{ position: "relative", overflow: "hidden" }}>
          <div className="tricolour-bar" style={{ position: "absolute", top: 0, left: 0, right: 0 }} />

          {!isPendingOnline && order && (
            <div className="dk-confetti-layer" style={{ top: 58 }} aria-hidden="true">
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

          <div style={{ marginTop: 12, marginBottom: 14 }}>
            {isPendingOnline ? (
              <div className="dk-logout-icon-wrap" aria-hidden="true" style={{ width: 78, height: 78 }}>
                <Clock size={34} />
              </div>
            ) : (
              <AnimatedCheckmark size={84} />
            )}
          </div>

          <h1>{isPendingOnline ? "PAYMENT PENDING" : "ORDER PLACED SUCCESSFULLY!"}</h1>
          <p>
            {isPendingOnline
              ? "Your order is saved and awaiting payment confirmation."
              : "Your game. Your style. Your order is confirmed!"}
          </p>

          {order && (
            <div className="si-success-summary">
              <div>
                <span>Order ID</span>
                <strong className="si-mono">{order.orderId}</strong>
              </div>
              <div>
                <span>Status</span>
                <strong>{order.status}</strong>
              </div>
              <div>
                <span>Total (INR)</span>
                <strong className="tabular-nums">{formatINR(order.total)}</strong>
              </div>
            </div>
          )}

          <div className="si-hero-actions" style={{ justifyContent: "center" }}>
            <Link to="/orders" className="si-btn si-btn-primary">
              <Package size={16} />
              VIEW MY ORDER
            </Link>
            <Link to="/products" className="si-btn si-btn-outline">
              <ShoppingBag size={16} />
              CONTINUE SHOPPING
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
