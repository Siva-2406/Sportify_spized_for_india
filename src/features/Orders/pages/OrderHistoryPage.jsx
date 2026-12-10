import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { useTranslation } from "react-i18next";
import {
  Box,
  ChevronLeft,
  ChevronRight,
  Package,
  RefreshCw,
  Search,
  ShoppingBag
} from "lucide-react";
import { Breadcrumbs } from "../../Navigation";
import { ReviewModalForm } from "../../Reviews";
import { useAuth } from "../../../hooks";
import { CancelOrderModal } from "../components/CancelOrderModal";
import { OrderCard } from "../components/OrderCard";
import { useOrderActions } from "../hooks/useOrderActions";
import {
  computeCustomerOrderStats,
  filterAndSortCustomerOrders,
  paginateOrders
} from "../utils/orderLogic";
import "../styles/orders.css";

const KPI_CARDS = [
  { key: "all", label: "Total Orders", statField: "total" },
  { key: "pending", label: "Pending", statField: "pending" },
  { key: "confirmed", label: "Confirmed", statField: "confirmed" },
  { key: "in_production", label: "In Production", statField: "inProduction" },
  { key: "shipped", label: "Shipped", statField: "shipped" },
  { key: "delivered", label: "Delivered", statField: "delivered" },
  { key: "cancelled", label: "Cancelled", statField: "cancelled" }
];

const SORT_OPTIONS = [
  { value: "newest", label: "Newest first" },
  { value: "oldest", label: "Oldest first" },
  { value: "highest", label: "Highest value" },
  { value: "lowest", label: "Lowest value" }
];

export function OrderHistoryPage() {
  const { t } = useTranslation();
  const { user, orders, ordersLoading, refreshOrders } = useAuth();
  const {
    busyActionId,
    cancelTargetOrder,
    isCancelling,
    setCancelTargetOrder,
    handleShareImage,
    handleDownloadPdf,
    handleReorder,
    handleConfirmCancel
  } = useOrderActions();

  const [query, setQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [sortBy, setSortBy] = useState("newest");
  const [pageSize, setPageSize] = useState(5);
  const [page, setPage] = useState(1);
  const [reviewDraftTarget, setReviewDraftTarget] = useState(null);

  const stats = useMemo(() => computeCustomerOrderStats(orders), [orders]);

  const filteredOrders = useMemo(
    () =>
      filterAndSortCustomerOrders(orders, {
        query,
        statusFilter,
        sortBy
      }),
    [orders, query, statusFilter, sortBy]
  );

  const paginated = useMemo(
    () => paginateOrders(filteredOrders, page, pageSize),
    [filteredOrders, page, pageSize]
  );

  useEffect(() => {
    if (page !== paginated.currentPage) {
      setPage(paginated.currentPage);
    }
  }, [page, paginated.currentPage]);

  const handleFilterChange = (nextStatus) => {
    setStatusFilter(nextStatus);
    setPage(1);
  };

  if (!user) {
    return (
      <div className="si-orders-page">
        <div className="si-container si-orders-empty">
          <div className="si-card si-orders-gate-card">
            <span className="si-kicker">Customer Portal</span>
            <h1>Sign In to View Your Orders</h1>
            <p>
              Sign in with your Sportify India email or Google account to track production stages,
              share kit receipts, and download order proofs.
            </p>
            <div className="si-orders-gate-actions">
              <Link to="/login?redirect=/orders" className="si-btn si-btn-primary">
                Sign In to Continue
              </Link>
              <Link to="/register?redirect=/orders" className="si-btn si-btn-outline">
                Create Account
              </Link>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="si-orders-page">
      <div className="si-container">
        <Breadcrumbs items={[{ label: t("orders.title") }]} />

        <div className="si-orders-head">
          <div>
            <span className="si-kicker">Order Management &amp; Tracking</span>
            <h1>{t("orders.title")}</h1>
            <p className="si-orders-subtitle">{t("orders.subtitle")}</p>
          </div>
          <div className="si-orders-head-actions">
            <button
              type="button"
              className="si-btn si-btn-outline si-btn-sm"
              onClick={() => refreshOrders()}
              disabled={ordersLoading}
            >
              <RefreshCw size={14} className={ordersLoading ? "si-spin" : ""} />
              {ordersLoading ? "Refreshing..." : "Refresh"}
            </button>
            <Link to="/customize/cricket" className="si-btn si-btn-primary si-btn-sm">
              <Box size={14} />
              New Custom Kit
            </Link>
          </div>
        </div>

        {/* 7 KPI Dashboard Summary Cards */}
        <section className="si-orders-kpi-grid" aria-label="Order status summary">
          {KPI_CARDS.map((card) => {
            const count = stats[card.statField] ?? 0;
            const isActive = statusFilter === card.key;
            return (
              <button
                key={card.key}
                type="button"
                className={`si-card si-orders-kpi-card ${isActive ? "is-active" : ""}`}
                onClick={() => handleFilterChange(card.key)}
                aria-pressed={isActive}
              >
                <span className="si-orders-kpi-label">{card.label}</span>
                <strong className="si-orders-kpi-value tabular-nums">{count}</strong>
              </button>
            );
          })}
        </section>

        {/* Search, Filter, Sort & Page Size Toolbar */}
        <section className="si-card si-orders-toolbar" aria-label="Filter and sort orders">
          <div className="si-orders-search-wrap">
            <Search size={16} className="si-orders-search-icon" aria-hidden="true" />
            <input
              type="search"
              className="si-orders-search-input"
              placeholder="Search by Order ID, product, sport, or team name..."
              value={query}
              onChange={(e) => {
                setQuery(e.target.value);
                setPage(1);
              }}
              aria-label="Search orders"
            />
          </div>

          <div className="si-orders-controls-row">
            <label className="si-orders-select-group">
              <span>Status</span>
              <select
                value={statusFilter}
                onChange={(e) => handleFilterChange(e.target.value)}
                aria-label="Filter by order status"
              >
                {KPI_CARDS.map((card) => (
                  <option key={card.key} value={card.key}>
                    {card.label} ({stats[card.statField] ?? 0})
                  </option>
                ))}
              </select>
            </label>

            <label className="si-orders-select-group">
              <span>Sort</span>
              <select
                value={sortBy}
                onChange={(e) => {
                  setSortBy(e.target.value);
                  setPage(1);
                }}
                aria-label="Sort orders"
              >
                {SORT_OPTIONS.map((opt) => (
                  <option key={opt.value} value={opt.value}>
                    {opt.label}
                  </option>
                ))}
              </select>
            </label>

            <div className="si-orders-pagesize-group" role="group" aria-label="Orders per page">
              <span>Show</span>
              {[5, 10].map((sz) => (
                <button
                  key={sz}
                  type="button"
                  className={`si-orders-pagesize-btn tabular-nums ${pageSize === sz ? "active" : ""}`}
                  onClick={() => {
                    setPageSize(sz);
                    setPage(1);
                  }}
                >
                  {sz}
                </button>
              ))}
            </div>
          </div>
        </section>

        {/* Order List / Skeleton / Empty States */}
        {ordersLoading && orders.length === 0 ? (
          <div className="si-orders-skeleton-list" aria-busy="true" aria-label="Loading orders">
            {[1, 2, 3].map((item) => (
              <div key={item} className="si-card si-order-skeleton-card">
                <div className="si-skeleton-line w-40" />
                <div className="si-skeleton-block" />
                <div className="si-skeleton-line w-70" />
              </div>
            ))}
          </div>
        ) : orders.length === 0 ? (
          <div className="si-card si-orders-empty-panel">
            <Package size={40} className="si-orders-empty-icon" aria-hidden="true" />
            <h2>{t("orders.emptyTitle")}</h2>
            <p>
              Customize a match jersey in our 3D studio or browse any of our 15 sport divisions to
              place your first order.
            </p>
            <div className="si-orders-gate-actions">
              <Link to="/customize/cricket" className="si-btn si-btn-primary">
                <Box size={16} />
                Launch 3D Studio
              </Link>
              <Link to="/sports" className="si-btn si-btn-outline">
                <ShoppingBag size={16} />
                Browse 15 Sports
              </Link>
            </div>
          </div>
        ) : paginated.items.length === 0 ? (
          <div className="si-card si-orders-empty-panel">
            <Search size={36} className="si-orders-empty-icon" aria-hidden="true" />
            <h2>No matching orders found</h2>
            <p>Try clearing your search query or switching back to all order statuses.</p>
            <button
              type="button"
              className="si-btn si-btn-outline si-btn-sm"
              onClick={() => {
                setQuery("");
                setStatusFilter("all");
                setSortBy("newest");
                setPage(1);
              }}
            >
              Reset Filters
            </button>
          </div>
        ) : (
          <>
            <div className="si-orders-list">
              {paginated.items.map((order) => (
                <OrderCard
                  key={order.orderId}
                  order={order}
                  busyActionId={busyActionId}
                  onShareImage={handleShareImage}
                  onDownloadPdf={handleDownloadPdf}
                  onReorder={handleReorder}
                  onRequestCancel={setCancelTargetOrder}
                  onWriteReview={(target) => setReviewDraftTarget(target)}
                />
              ))}
            </div>

            {/* Pagination Footer */}
            <div className="si-orders-pagination">
              <span className="si-orders-page-info tabular-nums">
                Showing {(paginated.currentPage - 1) * paginated.pageSize + 1}–
                {Math.min(paginated.currentPage * paginated.pageSize, paginated.totalItems)} of{" "}
                {paginated.totalItems} {paginated.totalItems === 1 ? "order" : "orders"}
              </span>

              <div className="si-orders-page-buttons">
                <button
                  type="button"
                  className="si-btn si-btn-outline si-btn-sm"
                  onClick={() => setPage((p) => Math.max(1, p - 1))}
                  disabled={paginated.currentPage <= 1}
                >
                  <ChevronLeft size={14} />
                  Previous
                </button>
                <span className="si-orders-page-counter tabular-nums">
                  Page {paginated.currentPage} of {paginated.totalPages}
                </span>
                <button
                  type="button"
                  className="si-btn si-btn-outline si-btn-sm"
                  onClick={() => setPage((p) => Math.min(paginated.totalPages, p + 1))}
                  disabled={paginated.currentPage >= paginated.totalPages}
                >
                  Next
                  <ChevronRight size={14} />
                </button>
              </div>
            </div>
          </>
        )}
      </div>

      <CancelOrderModal
        order={cancelTargetOrder}
        isSubmitting={isCancelling}
        onClose={() => setCancelTargetOrder(null)}
        onConfirm={handleConfirmCancel}
      />

      <ReviewModalForm
        open={Boolean(reviewDraftTarget)}
        onClose={() => setReviewDraftTarget(null)}
        lockProduct
        initialProductId={reviewDraftTarget?.productId || ""}
        initialSportSlug={reviewDraftTarget?.sportSlug || "cricket"}
      />
    </div>
  );
}
