import { useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { CheckCircle2, Eye, FileDown, Package, ShoppingBag } from "lucide-react";
import { formatINR } from "../../../utils/formatters";
import { useToast } from "../../../hooks";
import { downloadOrderProofPdf } from "../services/orderPdfGenerator";
import "../styles/orders.css";

export function OrderSuccessPage() {
  const { state } = useLocation();
  const { showToast } = useToast();
  const [downloadingPdf, setDownloadingPdf] = useState(false);
  const order = state?.order;

  const handleDownloadProof = async () => {
    if (!order) return;
    setDownloadingPdf(true);
    try {
      const filename = await downloadOrderProofPdf(order);
      showToast(`Downloaded ${filename}`, "success");
    } catch (err) {
      showToast(err?.message || "Unable to generate order proof PDF.", "error");
    } finally {
      setDownloadingPdf(false);
    }
  };

  return (
    <div className="si-order-success-page">
      <div className="si-container">
        <div className="si-card si-success-card">
          <div className="tricolour-bar" style={{ borderRadius: 4, marginBottom: 24 }} />
          <CheckCircle2 size={48} className="si-success-icon" />
          <h1>Order Confirmed!</h1>
          <p>
            Thank you for ordering with Sportify India. Your custom sportswear specifications have
            been recorded.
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
            {order?.orderId ? (
              <Link to={`/orders/${order.orderId}`} className="si-btn si-btn-primary">
                <Eye size={16} />
                View Order Details
              </Link>
            ) : null}
            <Link to="/orders" className="si-btn si-btn-outline">
              <Package size={16} />
              My Orders
            </Link>
            {order ? (
              <button
                type="button"
                className="si-btn si-btn-outline"
                onClick={handleDownloadProof}
                disabled={downloadingPdf}
              >
                <FileDown size={16} />
                {downloadingPdf ? "Generating PDF..." : "Download Proof"}
              </button>
            ) : null}
            <Link to="/products" className="si-btn si-btn-ghost">
              <ShoppingBag size={16} />
              Continue Shopping
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
