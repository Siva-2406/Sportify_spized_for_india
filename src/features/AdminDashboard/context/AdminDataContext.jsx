import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { useAuth, useToast, useUserLibrary } from "../../../hooks";
import { ALL_CATALOG_PRODUCTS, ALL_SPORTS } from "../../Sports";
import { storageService } from "../../../services";
import { adminPortalService } from "../services/adminService";
import {
  computeAnalyticsFromOrders,
  deriveCustomersFromOrders,
  isAdminRole
} from "../utils/adminLogic";

const AdminDataContext = createContext(null);

const READ_NOTIF_KEY = "sportify-admin-read-notifs";
const DESIGN_REVIEWS_KEY = "sportify-admin-design-reviews";
const PRODUCT_OVERRIDES_KEY = "sportify-admin-product-overrides";
const SPORT_OVERRIDES_KEY = "sportify-admin-sport-overrides";
const USER_STATUS_KEY = "sportify-admin-user-status-preview";

export function AdminDataProvider({ children }) {
  const { user } = useAuth();
  const { showToast } = useToast();
  const { savedDesigns } = useUserLibrary();
  const isAdmin = isAdminRole(user?.role);

  const [stats, setStats] = useState(null);
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [updatingOrderId, setUpdatingOrderId] = useState(null);

  const [readNotifIds, setReadNotifIds] = useState(() =>
    storageService.get(READ_NOTIF_KEY, [])
  );
  const [designReviews, setDesignReviews] = useState(() =>
    storageService.get(DESIGN_REVIEWS_KEY, {})
  );
  const [productOverrides, setProductOverrides] = useState(() =>
    storageService.get(PRODUCT_OVERRIDES_KEY, [])
  );
  const [sportOverrides, setSportOverrides] = useState(() =>
    storageService.get(SPORT_OVERRIDES_KEY, {})
  );
  const [userStatusPreview, setUserStatusPreview] = useState(() =>
    storageService.get(USER_STATUS_KEY, {})
  );

  const refreshDashboard = useCallback(
    async (signal) => {
      if (!isAdmin) return;
      setLoading(true);
      try {
        const data = await adminPortalService.getDashboard(signal);
        if (!signal?.aborted) {
          setStats(data?.stats || null);
          setOrders(data?.orders || []);
          setError("");
        }
      } catch (err) {
        if (err.name !== "AbortError") {
          setError(err.message || "Unable to fetch /api/admin/dashboard.");
        }
      } finally {
        if (!signal?.aborted) {
          setLoading(false);
        }
      }
    },
    [isAdmin]
  );

  useEffect(() => {
    if (!isAdmin) return undefined;
    const controller = new AbortController();
    refreshDashboard(controller.signal);
    return () => controller.abort();
  }, [isAdmin, refreshDashboard]);

  const updateOrderStatus = useCallback(
    async (orderId, nextStatus) => {
      setUpdatingOrderId(orderId);
      try {
        await adminPortalService.updateOrderStatus(orderId, nextStatus);
        showToast(`Order ${orderId} updated to "${nextStatus}" in backend.`, "success");
        await refreshDashboard();
        return { ok: true };
      } catch (err) {
        const message = err.message || "Could not update order status.";
        setError(message);
        showToast(message, "error");
        return { ok: false, error: message };
      } finally {
        setUpdatingOrderId(null);
      }
    },
    [refreshDashboard, showToast]
  );

  const customers = useMemo(() => {
    const derived = deriveCustomersFromOrders(orders);
    return derived.map((c) => ({
      ...c,
      status: userStatusPreview[c.id] || c.status
    }));
  }, [orders, userStatusPreview]);

  const toggleCustomerStatus = useCallback(
    async (customerId, currentStatus) => {
      const nextStatus = currentStatus === "Active" ? "Inactive" : "Active";
      const res = await adminPortalService.toggleUserStatus(customerId, nextStatus);
      setUserStatusPreview((prev) => {
        const updated = { ...prev, [customerId]: nextStatus };
        storageService.set(USER_STATUS_KEY, updated);
        return updated;
      });
      showToast(
        res.supported
          ? `Customer status updated to ${nextStatus}.`
          : `Preview updated to ${nextStatus}. Backend endpoint PATCH /api/admin/users/:id/status required for MySQL persistence.`,
        res.supported ? "success" : "info"
      );
    },
    [showToast]
  );

  const analytics = useMemo(
    () => computeAnalyticsFromOrders(orders, ALL_CATALOG_PRODUCTS),
    [orders]
  );

  const managedProducts = useMemo(() => {
    const overrideMap = new Map(productOverrides.map((p) => [p.id, p]));
    const baseMerged = ALL_CATALOG_PRODUCTS.map((p) => {
      const ov = overrideMap.get(p.id);
      return ov ? { ...p, ...ov, source: "Catalog + Local Edit" } : { ...p, active: true, source: "Catalog" };
    });
    const extraCustom = productOverrides
      .filter((p) => !ALL_CATALOG_PRODUCTS.some((base) => base.id === p.id))
      .map((p) => ({ ...p, source: "Local Draft" }));
    return [...extraCustom, ...baseMerged];
  }, [productOverrides]);

  const saveProductDraft = useCallback(
    async (productPayload) => {
      const res = await adminPortalService.upsertProduct(productPayload);
      setProductOverrides((prev) => {
        const idx = prev.findIndex((p) => p.id === productPayload.id);
        const next =
          idx >= 0
            ? prev.map((p, i) => (i === idx ? { ...p, ...productPayload } : p))
            : [productPayload, ...prev];
        storageService.set(PRODUCT_OVERRIDES_KEY, next);
        return next;
      });
      showToast(
        res.supported
          ? "Product saved to backend."
          : "Saved locally for preview. Backend POST /api/admin/products required for MySQL persistence.",
        res.supported ? "success" : "info"
      );
    },
    [showToast]
  );

  const managedSports = useMemo(() => {
    return ALL_SPORTS.map((sport) => ({
      ...sport,
      active: sportOverrides[sport.slug]?.active ?? true,
      customNote: sportOverrides[sport.slug]?.customNote ?? ""
    }));
  }, [sportOverrides]);

  const toggleSportVisibility = useCallback(
    async (slug, currentActive) => {
      const nextActive = !currentActive;
      const res = await adminPortalService.updateSportConfig(slug, { active: nextActive });
      setSportOverrides((prev) => {
        const next = { ...prev, [slug]: { ...(prev[slug] || {}), active: nextActive } };
        storageService.set(SPORT_OVERRIDES_KEY, next);
        return next;
      });
      showToast(
        res.supported
          ? `Sport "${slug}" visibility updated.`
          : `Preview toggled. Backend PATCH /api/admin/sports/${slug} needed for permanent storage.`,
        res.supported ? "success" : "info"
      );
    },
    [showToast]
  );

  const designSubmissions = useMemo(() => {
    return savedDesigns.map((d) => ({
      ...d,
      reviewStatus: designReviews[d.designId]?.decision || "Pending Review",
      reviewNotes: designReviews[d.designId]?.notes || ""
    }));
  }, [savedDesigns, designReviews]);

  const reviewDesign = useCallback(
    async (designId, decision, notes = "") => {
      const res = await adminPortalService.reviewDesignSubmission(designId, decision, notes);
      setDesignReviews((prev) => {
        const next = {
          ...prev,
          [designId]: { decision, notes, reviewedAt: new Date().toISOString() }
        };
        storageService.set(DESIGN_REVIEWS_KEY, next);
        return next;
      });
      showToast(
        res.supported
          ? `Design ${decision}.`
          : `Design marked "${decision}" locally. Backend PATCH /api/admin/designs/:id/review required for MySQL sync.`,
        res.supported ? "success" : "info"
      );
    },
    [showToast]
  );

  const notifications = useMemo(() => {
    const orderNotifs = orders.slice(0, 12).map((o) => ({
      id: `order-${o.orderId}`,
      type: "order",
      title: `Order #${o.orderId} (${o.status})`,
      body: `${o.customerName || "Customer"} placed ${o.items?.length || 0} item(s).`,
      timestamp: o.date,
      link: `/admin/orders/${encodeURIComponent(o.orderId)}`
    }));

    const designNotifs = designSubmissions.slice(0, 6).map((d) => ({
      id: `design-${d.designId}`,
      type: "design",
      title: `3D Draft: ${d.title || d.productName}`,
      body: `${d.sportName || "Sport"} · Review status: ${d.reviewStatus}`,
      timestamp: d.savedAt,
      link: "/admin/designs"
    }));

    return [...orderNotifs, ...designNotifs].map((n) => ({
      ...n,
      read: readNotifIds.includes(n.id)
    }));
  }, [orders, designSubmissions, readNotifIds]);

  const unreadNotifications = useMemo(
    () => notifications.filter((n) => !n.read).length,
    [notifications]
  );

  const markNotificationRead = useCallback((id) => {
    setReadNotifIds((prev) => {
      if (prev.includes(id)) return prev;
      const next = [...prev, id];
      storageService.set(READ_NOTIF_KEY, next);
      return next;
    });
  }, []);

  const markAllNotificationsRead = useCallback(() => {
    const allIds = notifications.map((n) => n.id);
    setReadNotifIds(allIds);
    storageService.set(READ_NOTIF_KEY, allIds);
  }, [notifications]);

  return (
    <AdminDataContext.Provider
      value={{
        stats,
        orders,
        customers,
        analytics,
        managedProducts,
        managedSports,
        designSubmissions,
        notifications,
        unreadNotifications,
        loading,
        error,
        updatingOrderId,
        refreshDashboard,
        updateOrderStatus,
        toggleCustomerStatus,
        saveProductDraft,
        toggleSportVisibility,
        reviewDesign,
        markNotificationRead,
        markAllNotificationsRead
      }}
    >
      {children}
    </AdminDataContext.Provider>
  );
}

export function useAdminData() {
  const ctx = useContext(AdminDataContext);
  if (!ctx) throw new Error("useAdminData must be used within AdminDataProvider");
  return ctx;
}
