import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { useAuth, useToast } from "../../../hooks";
import { ALL_CATALOG_PRODUCTS, ALL_SPORTS } from "../../Sports";
import { storageService } from "../../../services";
import { adminPortalService } from "../services/adminService";
import { adminNotificationApi } from "../../../services/adminNotificationApi";
import {
  computeAnalyticsFromOrders,
  deriveCustomersFromOrders,
  isAdminRole
} from "../utils/adminLogic";

const AdminDataContext = createContext(null)

const PRODUCT_OVERRIDES_KEY = "sportify-admin-product-overrides";
const SPORT_OVERRIDES_KEY = "sportify-admin-sport-overrides";
const USER_STATUS_KEY = "sportify-admin-user-status-preview";

export function AdminDataProvider({ children }) {
  const { user } = useAuth();
  const { showToast } = useToast();

  const isAdmin = isAdminRole(user?.role);

  const [stats, setStats] = useState(null);
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [updatingOrderId, setUpdatingOrderId] = useState(null);

  const [notifications, setNotifications] = useState([]);
  const [unreadNotifications, setUnreadNotifications] = useState(0);
  const [notificationPreferences, setNotificationPreferences] = useState(null);
  const [notificationLoading, setNotificationLoading] = useState(true);
  const [notificationError, setNotificationError] = useState("");
  const [notificationSaving, setNotificationSaving] = useState(false);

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

  // Design management is fetched on its dedicated page, not from browser drafts.
  const designSubmissions = useMemo(() => [], []);
  const reviewDesign = useCallback(async () => {
    throw new Error("Use Design Management to review a current submission.");
  }, []);

  const applyNotificationData = useCallback((data) => {
    setNotifications(data.notifications || []);
    setUnreadNotifications(data.unreadCount || 0);
    setNotificationPreferences(data.preferences || null);
    setNotificationError("");
  }, []);

  const refreshNotifications = useCallback(
    async (signal) => {
      if (!isAdmin) return;

      try {
        const data =
          await adminNotificationApi.getNotifications(signal);

        if (!signal?.aborted) {
          applyNotificationData(data);
        }
      } catch (err) {
        if (!signal?.aborted && err.name !== "AbortError") {
          setNotificationError(
            err.message || "Unable to load notifications."
          );
        }
      } finally {
        if (!signal?.aborted) {
          setNotificationLoading(false);
        }
      }
    },
    [isAdmin, applyNotificationData]
  );

  useEffect(() => {
    if (!isAdmin || notificationSaving) return;

    const controller = new AbortController();
    let timer;

    async function poll() {
      await refreshNotifications(controller.signal);

      if (!controller.signal.aborted) {
        timer = setTimeout(poll, 15000);
      }
    }

    poll();

    return () => {
      controller.abort();
      clearTimeout(timer);
    };
  }, [isAdmin, user?.id, notificationSaving, refreshNotifications]);

  const markNotificationsRead = useCallback(
    async (ids) => {
      if (notificationSaving || !ids.length) return;

      setNotificationSaving(true);

      try {
        const data = await adminNotificationApi.markRead(ids);
        applyNotificationData(data);
      } catch (err) {
        showToast(
          err.message || "Unable to mark notifications as read.",
          "error"
        );
      } finally {
        setNotificationSaving(false);
      }
    },
    [notificationSaving, applyNotificationData, showToast]
  );

  const markNotificationRead = useCallback(
    (id) => markNotificationsRead([id]),
    [markNotificationsRead]
  );

  const markAllNotificationsRead = useCallback(
    () =>
      markNotificationsRead(
        notifications.filter((n) => !n.read).map((n) => n.id)
      ),
    [notifications, markNotificationsRead]
  );

  const updateNotificationPreferences = useCallback(
    async (preferences) => {
      if (notificationSaving) return;

      setNotificationSaving(true);

      try {
        const data =
          await adminNotificationApi.updatePreferences(preferences);

        applyNotificationData(data);
        showToast("Notification preferences saved.", "success");
      } catch (err) {
        showToast(
          err.message || "Unable to save preferences.",
          "error"
        );
      } finally {
        setNotificationSaving(false);
      }
    },
    [notificationSaving, applyNotificationData, showToast]
  );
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
        notificationPreferences,
        notificationLoading,
        notificationError,
        notificationSaving,
        refreshNotifications,
        updateNotificationPreferences,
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
