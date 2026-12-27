import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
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
import { SignOutConfirmModal } from "../../../components/SignOutConfirmModal";
import { useAuth, useToast, useUserLibrary } from "../../../hooks";
import { formatDateIN, formatINR } from "../../../utils/formatters";
import "../styles/dashboard.css";
import { useTranslation } from "react-i18next";
const TABS = [
  { id: "profile", labelKey: "dashboard.profile", icon: User },
  { id: "orders", labelKey: "dashboard.myOrders", icon: Package },
  { id: "designs", labelKey: "dashboard.savedDesigns", icon: Palette },
  { id: "addresses", labelKey: "dashboard.savedAddresses", icon: MapPin },
  { id: "enquiries", labelKey: "dashboard.bulkEnquiries", icon: Users }
];

export function CustomerDashboardPage() {
  const { t } = useTranslation();
  const { user, orders, logout } = useAuth();
  const {
    savedDesigns,
    cloudDesigns, designsLoading, designsError, designBusy, refreshDesigns,
    legacyLocalDesigns, importLocalDesign, submitDesign,
    duplicateDesign,
    deleteDesign,
    savedAddresses,
    deleteAddress,
    bulkEnquiries
  } = useUserLibrary();
  const { showToast } = useToast();
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState("profile");
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [signingOut, setSigningOut] = useState(false);

  const runDesignAction = async (action, message) => {
    try { await action(); showToast(message, "success"); }
    catch (err) { showToast(err.message || "Design operation failed.", "error"); }
  };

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

  const handleConfirmLogout = async () => {
    setSigningOut(true);
    await logout();
    setSigningOut(false);
    setConfirmOpen(false);
    showToast("Signed out safely.", "info");
    navigate("/");
  };

  return (
    <div className="si-dashboard-page">
      <div className="si-container">
        <Breadcrumbs items={[{ label: "My Account Dashboard" }]} />

        <div className="si-dash-head">
          <div>
            <span className="si-kicker">DISEK Member</span>
            <h1>Hello, {user.name}</h1>
            <p>{user.email} · Role: {user.role}</p>
          </div>
          <div className="si-hero-actions">
            {user.role === "admin" && (
              <Link to="/admin" className="si-btn si-btn-green si-btn-sm">
                <ShieldCheck size={15} />
                Admin Console
              </Link>
            )}
            <button type="button" className="si-btn si-btn-outline si-btn-sm" onClick={() => setConfirmOpen(true)}>
              <LogOut size={15} />
              Sign Out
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
                    <strong>{designsLoading || designsError ? "—" : savedDesigns.length}</strong>
                    <span>Saved 3D Designs</span>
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
                  {cloudDesigns ? "Saved to your account. Designs remain private until submitted for review." : "Stored locally in this browser."}
                </p>

                {cloudDesigns && <button type="button" className="si-btn si-btn-outline si-btn-sm" disabled={designBusy || designsLoading} onClick={() => refreshDesigns()}>Refresh designs</button>}
                {designsLoading && <p role="status">Loading designs...</p>}
                {designsError && <p role="alert">{designsError}</p>}
                {cloudDesigns && legacyLocalDesigns?.length > 0 && <div className="si-dash-list">
                  <h3>Previous browser drafts</h3>
                  <p>Import creates a new account draft and retains the original. Import each draft only once.</p>
                  {legacyLocalDesigns.map(d => <div className="si-dash-row" key={d.designId}>
                    <strong>{d.title || d.productName}</strong>
                    <button type="button" className="si-btn si-btn-outline si-btn-sm" disabled={designBusy || designsLoading} onClick={() => runDesignAction(() => importLocalDesign(d.designId), "Draft imported.")}>Import</button>
                  </div>)}
                </div>}
                {!designsLoading && !designsError && (savedDesigns.length === 0 ? (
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
                            {d.sportName} · {d.patternId} · Saved {formatDateIN(d.savedAt)}
                          </span>
                          {cloudDesigns && <>
                            <span className="si-status-label">{({draft:"Draft",pending:"Pending Review",approved:"Approved",revision_requested:"Revision Requested"})[d.reviewStatus] || "Unknown status"}</span>
                            {d.reviewNotes && (
                              <div className={`si-customer-feedback ${
                                d.reviewStatus === "approved"
                                  ? "feedback-approved"
                                  : "feedback-revision"
                              }`}>
                                <strong>Admin Feedback</strong>

                                <p>{d.reviewNotes}</p>

                                {d.reviewStatus === "revision_requested" && (
                                  <small>
                                    Edit your design based on the feedback
                                    and resubmit it for review.
                                  </small>
                                )}
                              </div>
                            )}
                          </>}
                          <div className="si-saved-design-actions" style={{flexWrap:"wrap"}}>
                            <Link
                              to={`/customize/${d.sportSlug || "cricket"}/${d.productId || ""}?saved=${d.designId}`}
                              className="si-btn si-btn-primary si-btn-sm"
                            >
                              Edit 3D
                            </Link>
                            <button
                              type="button"
                              className="si-btn si-btn-outline si-btn-sm"
                              disabled={designBusy}
                              onClick={() => runDesignAction(() => duplicateDesign(d.designId), "Design duplicated.")}
                              aria-label="Duplicate design"
                            >
                              <Copy size={13} />
                            </button>
                            <button
                              type="button"
                              className="si-btn si-btn-outline si-btn-sm"
                              disabled={designBusy}
                              onClick={() => { if (window.confirm("Permanently delete this design?")) runDesignAction(() => deleteDesign(d.designId), "Design deleted."); }}
                              aria-label="Delete design"
                            >
                              <Trash2 size={13} />
                            </button>
                            {cloudDesigns && ["draft", "revision_requested"].includes(d.reviewStatus) && <button type="button" className="si-btn si-btn-outline si-btn-sm" disabled={designBusy} onClick={() => { if (window.confirm("Share this saved design, including its artwork and roster, with administrators for review?")) runDesignAction(() => submitDesign(d.designId), "Submitted for review."); }}>{d.reviewStatus === "revision_requested" ? "Resubmit" : "Submit for Review"}</button>}
                          </div>
                        </div>
                      </article>
                    ))}
                  </div>
                ))}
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
      <SignOutConfirmModal
        open={confirmOpen}
        busy={signingOut}
        onCancel={() => setConfirmOpen(false)}
        onConfirm={handleConfirmLogout}
      />
    </div>
  );
}
