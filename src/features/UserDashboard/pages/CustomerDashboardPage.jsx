import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useTranslation } from "react-i18next";
import {
  Box,
  Copy,
  LogOut,
  MapPin,
  Package,
  Palette,
  ShieldCheck,
  Trash2,
  User,
  Users
} from "lucide-react";
import { Breadcrumbs } from "../../Navigation";
import { GarmentIllustration2D } from "../../Customizer";
import { getCustomerCategoryMeta } from "../../../constants/customerCategories";
import { useAuth, useToast, useUserLibrary } from "../../../hooks";
import { formatDateIN, formatINR } from "../../../utils/formatters";
import { isAdminRole } from "../../AdminDashboard/utils/adminLogic";
import "../styles/dashboard.css";

const TABS = [
  { id: "profile", labelKey: "dashboard.profile", icon: User },
  { id: "orders", labelKey: "dashboard.myOrders", icon: Package },
  { id: "designs", labelKey: "dashboard.savedDesigns", icon: Palette },
  { id: "addresses", labelKey: "dashboard.savedAddresses", icon: MapPin },
  { id: "enquiries", labelKey: "dashboard.bulkEnquiries", icon: Users }
];

export function CustomerDashboardPage({ defaultTab = "profile" }) {
  const { t } = useTranslation();
  const { user, orders, logout } = useAuth();
  const {
    savedDesigns,
    duplicateDesign,
    deleteDesign,
    savedAddresses,
    deleteAddress,
    bulkEnquiries
  } = useUserLibrary();
  const { showToast } = useToast();
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState(defaultTab);

  if (!user) {
    return (
      <div className="si-container si-orders-empty">
        <h1>Sign In to Access Your Dashboard</h1>
        <p>View placed orders, saved 3D jersey drafts, delivery addresses, and team enquiries.</p>
        <Link to="/login?redirect=/dashboard" className="si-btn si-btn-primary">
          Sign In / Register
        </Link>
      </div>
    );
  }

  const handleLogout = async () => {
    await logout();
    showToast("Signed out safely.", "info");
    navigate("/");
  };

  return (
    <div className="si-dashboard-page">
      <div className="si-container">
        <Breadcrumbs items={[{ label: "My Account Dashboard" }]} />

        <div className="si-dash-head">
          <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
            {user.pictureUrl && (
              <img
                src={user.pictureUrl}
                alt={user.name}
                referrerPolicy="no-referrer"
                style={{
                  width: 54,
                  height: 54,
                  borderRadius: "50%",
                  objectFit: "cover",
                  border: "2px solid var(--border-strong)"
                }}
              />
            )}
            <div>
              <span className="si-kicker">
                {t("dashboard.memberLabel")}{user.authProvider === "google" ? " · Google Verified" : ""}
              </span>
              <h1>{user.name}</h1>
              <p>{user.email} · Role: {user.role}</p>
            </div>
          </div>
          <div className="si-hero-actions">
            <Link to="/orders" className="si-btn si-btn-primary si-btn-sm">
              <Package size={15} />
              {t("dashboard.myOrders")} ({orders.length})
            </Link>
            {isAdminRole(user.role) && (
              <Link to="/admin/dashboard" className="si-btn si-btn-green si-btn-sm">
                <ShieldCheck size={15} />
                {t("nav.adminDashboard")}
              </Link>
            )}
            <button type="button" className="si-btn si-btn-outline si-btn-sm" onClick={handleLogout}>
              <LogOut size={15} />
              {t("dashboard.signOut")}
            </button>
          </div>
        </div>

        <div className="si-dash-layout">
          <aside className="si-card si-dash-nav">
            {TABS.map((tab) => {
              const Icon = tab.icon;
              return (
                <button
                  key={tab.id}
                  type="button"
                  className={activeTab === tab.id ? "active" : ""}
                  onClick={() => setActiveTab(tab.id)}
                >
                  <Icon size={16} />
                  <span>{t(tab.labelKey)}</span>
                </button>
              );
            })}
          </aside>

          <section className="si-dash-panel">
            {activeTab === "profile" && (
              <div className="si-card si-dash-card">
                <h2>{t("dashboard.accountSummary")}</h2>
                <div className="si-dash-kpis tabular-nums">
                  <div>
                    <strong>{orders.length}</strong>
                    <span>Placed Orders (Backend)</span>
                  </div>
                  <div>
                    <strong>{savedDesigns.length}</strong>
                    <span>Saved 3D Drafts (Local)</span>
                  </div>
                  <div>
                    <strong>{savedAddresses.length}</strong>
                    <span>Saved Addresses (Local)</span>
                  </div>
                  <div>
                    <strong>{bulkEnquiries.length}</strong>
                    <span>Bulk Enquiries (Local)</span>
                  </div>
                </div>
                <div className="si-hero-actions">
                  <Link to="/customize/cricket" className="si-btn si-btn-primary si-btn-sm">
                    <Box size={15} />
                    Open 3D Customizer
                  </Link>
                  <Link to="/products" className="si-btn si-btn-outline si-btn-sm">
                    Browse Catalog
                  </Link>
                </div>
              </div>
            )}

            {activeTab === "orders" && (
              <div className="si-card si-dash-card">
                <div className="si-dash-card-head">
                  <h2>My Orders ({orders.length})</h2>
                  <Link to="/orders" className="si-btn si-btn-outline si-btn-sm">
                    Full Order History
                  </Link>
                </div>
                {orders.length === 0 ? (
                  <p className="si-muted-note">No orders placed yet.</p>
                ) : (
                  <div className="si-dash-list">
                    {orders.map((order) => (
                      <div key={order.orderId} className="si-dash-row">
                        <div>
                          <strong>#{order.orderId}</strong>
                          <span>
                            {formatDateIN(order.date)} · {order.items?.length || 0} line items
                          </span>
                        </div>
                        <div className="si-dash-row-right tabular-nums">
                          <span className="si-status-label">{order.status}</span>
                          <strong>{formatINR(order.total)}</strong>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {activeTab === "designs" && (
              <div className="si-card si-dash-card">
                <div className="si-dash-card-head">
                  <h2>Saved 3D Designs ({savedDesigns.length})</h2>
                  <Link to="/customize/cricket" className="si-btn si-btn-primary si-btn-sm">
                    New 3D Design
                  </Link>
                </div>
                <p className="si-local-notice">
                  Stored locally in this browser. Open any draft to continue editing in the 3D
                  Studio.
                </p>

                {savedDesigns.length === 0 ? (
                  <p className="si-muted-note">
                    You haven't saved any 3D kit designs yet. Click "Save Draft" inside any sport's
                    3D Studio.
                  </p>
                ) : (
                  <div className="si-saved-designs-grid">
                    {savedDesigns.map((d) => (
                      <article key={d.designId} className="si-saved-design-card">
                        <div className="si-saved-design-art">
                          {d.previewDataUrl ? (
                            <img src={d.previewDataUrl} alt={d.title || d.productName} />
                          ) : (
                            <GarmentIllustration2D
                              garmentType={d.garmentType || "jersey"}
                              customerCategory={d.customerCategory || "men"}
                              colour={d.colours?.body || "#06038D"}
                              secondary={d.colours?.secondary || "#FF671F"}
                              accent={d.colours?.trim || "#046A38"}
                              pattern={d.patternId || "solid"}
                              name={d.text?.teamName || d.sportName || ""}
                              number={d.text?.playerNumber || "10"}
                              size={120}
                            />
                          )}
                        </div>
                        <div className="si-saved-design-info">
                          <strong>{d.title || d.productName}</strong>
                          <span>
                            {d.sportName} · {getCustomerCategoryMeta(d.customerCategory || "men").shortLabel} · {d.patternId} · Saved {formatDateIN(d.savedAt)}
                          </span>
                          <div className="si-saved-design-actions">
                            <Link
                              to={`/customize/${d.sportSlug || "cricket"}/${d.productId || ""}?saved=${d.designId}&category=${d.customerCategory || "men"}`}
                              className="si-btn si-btn-primary si-btn-sm"
                            >
                              Edit 3D
                            </Link>
                            <button
                              type="button"
                              className="si-btn si-btn-outline si-btn-sm"
                              onClick={() => duplicateDesign(d.designId)}
                              aria-label="Duplicate design"
                            >
                              <Copy size={13} />
                            </button>
                            <button
                              type="button"
                              className="si-btn si-btn-outline si-btn-sm"
                              onClick={() => deleteDesign(d.designId)}
                              aria-label="Delete design"
                            >
                              <Trash2 size={13} />
                            </button>
                          </div>
                        </div>
                      </article>
                    ))}
                  </div>
                )}
              </div>
            )}

            {activeTab === "addresses" && (
              <div className="si-card si-dash-card">
                <h2>Saved Delivery Addresses ({savedAddresses.length})</h2>
                <p className="si-local-notice">
                  Saved locally in this browser for quick pre-fill during Indian Checkout.
                </p>
                {savedAddresses.length === 0 ? (
                  <p className="si-muted-note">No saved delivery addresses yet.</p>
                ) : (
                  <div className="si-dash-list">
                    {savedAddresses.map((addr) => (
                      <div key={addr.id} className="si-dash-row">
                        <div>
                          <strong>{addr.fullName}</strong>
                          <span>
                            {addr.address}, {addr.city}, {addr.state} – {addr.pincode} · +91{" "}
                            {addr.phone}
                          </span>
                        </div>
                        <button
                          type="button"
                          className="si-btn si-btn-outline si-btn-sm"
                          onClick={() => deleteAddress(addr.id)}
                        >
                          <Trash2 size={14} />
                          Remove
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {activeTab === "enquiries" && (
              <div className="si-card si-dash-card">
                <div className="si-dash-card-head">
                  <h2>Bulk Team Enquiries ({bulkEnquiries.length})</h2>
                  <Link to="/contact" className="si-btn si-btn-primary si-btn-sm">
                    New Bulk Enquiry
                  </Link>
                </div>
                <p className="si-local-notice">
                  Enquiries submitted via the Contact page are recorded locally in this browser.
                </p>
                {bulkEnquiries.length === 0 ? (
                  <p className="si-muted-note">No bulk team enquiries submitted yet.</p>
                ) : (
                  <div className="si-dash-list">
                    {bulkEnquiries.map((enq) => (
                      <div key={enq.id} className="si-dash-row">
                        <div>
                          <strong>
                            {enq.organization || enq.name} · {enq.sport} ({enq.quantity} kits)
                          </strong>
                          <span>
                            {enq.notes || "No extra notes"} · {formatDateIN(enq.createdAt)}
                          </span>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}
          </section>
        </div>
      </div>
    </div>
  );
}
