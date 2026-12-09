import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth, useCart, useToast } from "../../../hooks";
import { orderApi } from "../../../services";
import { shareOrDownloadOrderImage } from "../services/orderImageGenerator";
import { downloadOrderProofPdf } from "../services/orderPdfGenerator";

export function useOrderActions(onOrderUpdated) {
  const { upsertOrder } = useAuth();
  const { addItem } = useCart();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const [busyActionId, setBusyActionId] = useState(null);
  const [cancelTargetOrder, setCancelTargetOrder] = useState(null);
  const [isCancelling, setIsCancelling] = useState(false);

  const handleShareImage = async (order) => {
    if (!order) return;
    setBusyActionId(`share:${order.orderId}`);
    try {
      const result = await shareOrDownloadOrderImage(order);
      if (result.mode === "shared") {
        showToast(`Order summary ${result.filename} shared.`, "success");
      } else if (result.mode === "downloaded") {
        showToast(`Downloaded ${result.filename} for sharing.`, "success");
      }
    } catch (err) {
      showToast(err?.message || "Unable to generate order summary image.", "error");
    } finally {
      setBusyActionId(null);
    }
  };

  const handleDownloadPdf = async (order) => {
    if (!order) return;
    setBusyActionId(`pdf:${order.orderId}`);
    try {
      const filename = await downloadOrderProofPdf(order);
      showToast(`Downloaded ${filename}`, "success");
    } catch (err) {
      showToast(err?.message || "Unable to generate order confirmation PDF.", "error");
    } finally {
      setBusyActionId(null);
    }
  };

  const handleReorder = async (order) => {
    if (!order) return;
    setBusyActionId(`reorder:${order.orderId}`);
    try {
      const res = await orderApi.reorderItems(order.orderId);
      const available = Array.isArray(res?.availableItems) ? res.availableItems : [];
      const unavailable = Array.isArray(res?.unavailableItems) ? res.unavailableItems : [];

      if (available.length === 0) {
        showToast(
          unavailable[0]?.reason || "No items from this order are currently in stock.",
          "error"
        );
        return;
      }

      available.forEach((item) => addItem(item));

      if (unavailable.length > 0) {
        showToast(
          `Added ${available.length} available item(s) to cart. ${unavailable.length} item(s) could not be re-added.`,
          "info"
        );
      } else {
        showToast(`Added ${available.length} item(s) from #${order.orderId} to cart.`, "success");
      }

      navigate("/cart");
    } catch (err) {
      showToast(err?.message || "Unable to verify items for reorder.", "error");
    } finally {
      setBusyActionId(null);
    }
  };

  const handleConfirmCancel = async (order, reason) => {
    if (!order) return;
    setIsCancelling(true);
    try {
      const res = await orderApi.cancelOrder(order.orderId, reason);
      if (res?.order) {
        upsertOrder(res.order);
        if (onOrderUpdated) {
          onOrderUpdated(res.order);
        }
      }
      showToast(`Order #${order.orderId} has been cancelled.`, "success");
      setCancelTargetOrder(null);
    } catch (err) {
      showToast(err?.message || "Unable to cancel order.", "error");
    } finally {
      setIsCancelling(false);
    }
  };

  return {
    busyActionId,
    cancelTargetOrder,
    isCancelling,
    setCancelTargetOrder,
    handleShareImage,
    handleDownloadPdf,
    handleReorder,
    handleConfirmCancel
  };
}
