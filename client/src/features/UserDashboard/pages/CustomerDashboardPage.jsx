import { useCallback, useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  Box,
  CheckCircle2,
  Copy,
  Edit3,
  LogOut,
  MapPin,
  Package,
  Palette,
  Plus,
  ShieldCheck,
  Star,
  Trash2,
  User,
  Users
} from "lucide-react";
import { Breadcrumbs } from "../../Navigation";
import { GarmentIllustration2D } from "../../Customizer";
import { SignOutConfirmModal } from "../../../components/SignOutConfirmModal";
import { ThemeCustomizerModal } from "../../../components/ThemeCustomizerModal";
import {
  AddressFormFields,
  INDIA_STATES_LIST,
  MiniLocationMap,
  SearchableSelect,
  formatIndianAddressLine,
  getDistrictsForState
} from "../../../components/location";
import { useAuth, useTheme, useToast, useUserLibrary } from "../../../hooks";
import { customerApi } from "../../../services";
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

function emptyAddressForm(user) {
  return {
    addressLabel: "Home",
    recipientName: user?.name || "",
    mobileNumber: user?.mobileNumber || "",
    houseBuilding: "",
    streetArea: "",
    localityVillage: "",
    landmark: "",
    state: user?.state || "",
    district: user?.district || "",
    cityTown: "",
    pincode: "",
    latitude: null,
    longitude: null,
    formattedAddress: "",
    mapProvider: null,
    locationAccuracy: null,
    isDefault: false
  };
}

export function CustomerDashboardPage() {
  const { t } = useTranslation();
  const { user, orders, logout, updateUser } = useAuth();
  const { activeThemeMeta, themeMode, applyThemeLocal } = useTheme();
  const {
    savedDesigns,
    cloudDesigns,
    designsLoading,
    designsError,
    designBusy,
    refreshDesigns,
    legacyLocalDesigns,
    importLocalDesign,
    submitDesign,
    duplicateDesign,
    deleteDesign,
    bulkEnquiries
  } = useUserLibrary();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const [activeTab, setActiveTab] = useState("profile");
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [themeModalOpen, setThemeModalOpen] = useState(false);
  const [signingOut, setSigningOut] = useState(false);

  // Real DB-backed Profile state
  const [profile, setProfile] = useState(null);
  const [profileLoading, setProfileLoading] = useState(false);
  const [editingProfile, setEditingProfile] = useState(false);
  const [profileDraft, setProfileDraft] = useState({
    name: "",
    email: "",
    mobileNumber: "",
    state: "",
    district: ""
  });
  const [profileSaving, setProfileSaving] = useState(false);
  const [profileError, setProfileError] = useState("");

  // Real DB-backed Address Book state
  const [addresses, setAddresses] = useState([]);
  const [addressesLoading, setAddressesLoading] = useState(false);
  const [addressFormOpen, setAddressFormOpen] = useState(false);
  const [editingAddressId, setEditingAddressId] = useState(null);
  const [addressDraft, setAddressDraft] = useState(() => emptyAddressForm(user));
  const [addressSaving, setAddressSaving] = useState(false);
  const [addressError, setAddressError] = useState("");

  const loadProfileAndAddresses = useCallback(async (signal) => {
    if (!user) return;
    setProfileLoading(true);
    setAddressesLoading(true);
    try {
      const [profRes, addrRes] = await Promise.all([
        customerApi.getProfile(signal),
        customerApi.getAddresses(signal)
      ]);
      if (signal?.aborted) return;
      if (profRes?.profile) {
        setProfile(profRes.profile);
        setProfileDraft({
          name: profRes.profile.name || "",
          email: profRes.profile.email || "",
          mobileNumber: profRes.profile.mobileNumber || "",
          state: profRes.profile.state || "",
          district: profRes.profile.district || ""
        });
        if (profRes.profile.selectedTheme && profRes.profile.appearanceMode) {
          applyThemeLocal(profRes.profile.selectedTheme, profRes.profile.appearanceMode);
        }
      }
      setAddresses(addrRes?.addresses || []);
    } catch (err) {
      if (err.name !== "AbortError") {
        console.error("Dashboard load error:", err.message);
      }
    } finally {
      if (!signal?.aborted) {
        setProfileLoading(false);
        setAddressesLoading(false);
      }
    }
  }, [user, applyThemeLocal]);

  useEffect(() => {
    if (!user) return undefined;
    const controller = new AbortController();
    loadProfileAndAddresses(controller.signal);
    return () => controller.abort();
  }, [user, loadProfileAndAddresses]);

  const runDesignAction = async (action, message) => {
    try {
      await action();
      showToast(message, "success");
    } catch (err) {
      showToast(err.message || "Design operation failed.", "error");
    }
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
    showToast("YOU'VE BEEN LOGGED OUT — See you again at DISEK!", "info");
    navigate("/");
  };

  const handleSaveProfile = async (e) => {
    e.preventDefault();
    setProfileError("");
    setProfileSaving(true);
    try {
      const res = await customerApi.updateProfile({
        name: profileDraft.name.trim(),
        email: profileDraft.email.trim(),
        mobileNumber: profileDraft.mobileNumber.trim(),
        state: profileDraft.state,
        district: profileDraft.district
      });
      if (res?.user) {
        setProfile(res.user);
        updateUser(res.user);
      }
      setEditingProfile(false);
      showToast("Profile updated successfully.", "success");
    } catch (err) {
      setProfileError(err.message || "Could not update profile.");
    } finally {
      setProfileSaving(false);
    }
  };

  const openNewAddress = () => {
    setEditingAddressId(null);
    setAddressDraft(emptyAddressForm(profile || user));
    setAddressError("");
    setAddressFormOpen(true);
  };

  const openEditAddress = (addr) => {
    setEditingAddressId(addr.id);
    setAddressDraft({
      addressLabel: addr.addressLabel || "Home",
      recipientName: addr.recipientName || "",
      mobileNumber: addr.mobileNumber || "",
      houseBuilding: addr.houseBuilding || "",
      streetArea: addr.streetArea || "",
      localityVillage: addr.localityVillage || "",
      landmark: addr.landmark || "",
      state: addr.state || "",
      district: addr.district || "",
      cityTown: addr.cityTown || "",
      pincode: addr.pincode || "",
      latitude: addr.latitude,
      longitude: addr.longitude,
      formattedAddress: addr.formattedAddress || "",
      mapProvider: addr.mapProvider || null,
      locationAccuracy: addr.locationAccuracy || null,
      isDefault: Boolean(addr.isDefault)
    });
    setAddressError("");
    setAddressFormOpen(true);
  };

  const handleSaveAddress = async (e) => {
    e.preventDefault();
    setAddressError("");
    setAddressSaving(true);
    try {
      if (editingAddressId) {
        await customerApi.updateAddress(editingAddressId, addressDraft);
        showToast("Delivery address updated.", "success");
      } else {
        await customerApi.createAddress(addressDraft);
        showToast("Delivery address added.", "success");
      }
      const addrRes = await customerApi.getAddresses();
      setAddresses(addrRes?.addresses || []);
      setAddressFormOpen(false);
      setEditingAddressId(null);
    } catch (err) {
      setAddressError(err.message || "Could not save address. Please check all required fields.");
    } finally {
      setAddressSaving(false);
    }
  };

  const handleDeleteAddress = async (id) => {
    try {
      await customerApi.deleteAddress(id);
      const addrRes = await customerApi.getAddresses();
      setAddresses(addrRes?.addresses || []);
      showToast("Address deleted.", "info");
    } catch (err) {
      showToast(err.message || "Could not delete address.", "error");
    }
  };

  const handleSetDefault = async (id) => {
    try {
      await customerApi.setDefaultAddress(id);
      const addrRes = await customerApi.getAddresses();
      setAddresses(addrRes?.addresses || []);
      showToast("Default delivery address updated.", "success");
    } catch (err) {
      showToast(err.message || "Could not set default address.", "error");
    }
  };

  const displayProfile = profile || user;
  const profileDistricts = getDistrictsForState(profileDraft.state);

  return (
    <div className="si-dashboard-page">
      <div className="si-container">
        <Breadcrumbs items={[{ label: "My Account Dashboard" }]} />

        <div className="si-dash-head">
          <div>
            <span className="si-kicker">DISEK Member</span>
            <h1>Hello, {displayProfile.name}</h1>
            <p>{displayProfile.email} · Role: {displayProfile.role}</p>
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
                <div className="si-dash-card-head">
                  <h2>{t("dashboard.accountSummary")}</h2>
                  {!editingProfile && (
                    <button
                      type="button"
                      className="si-btn si-btn-outline si-btn-sm"
                      onClick={() => {
                        setProfileError("");
                        setEditingProfile(true);
                      }}
                    >
                      <Edit3 size={14} /> Edit Profile
                    </button>
                  )}
                </div>

                <div className="si-dash-kpis tabular-nums">
                  <div>
                    <strong>{orders.length}</strong>
                    <span>Placed Orders</span>
                  </div>
                  <div>
                    <strong>{designsLoading || designsError ? "—" : savedDesigns.length}</strong>
                    <span>Saved 3D Designs</span>
                  </div>
                  <div>
                    <strong>{addresses.length}</strong>
                    <span>Saved Addresses</span>
                  </div>
                  <div>
                    <strong>{bulkEnquiries.length}</strong>
                    <span>Bulk Enquiries</span>
                  </div>
                </div>

                {profileLoading ? (
                  <p style={{ color: "var(--ink-secondary)" }}>Loading profile...</p>
                ) : editingProfile ? (
                  <form onSubmit={handleSaveProfile} className="dk-addr-form" style={{ marginTop: 12 }}>
                    {profileError && <div className="si-form-error" role="alert">{profileError}</div>}
                    <div className="dk-addr-grid">
                      <label htmlFor="prof-name">
                        Full Name *
                        <input
                          id="prof-name"
                          type="text"
                          className="si-input"
                          value={profileDraft.name}
                          onChange={(e) => setProfileDraft((p) => ({ ...p, name: e.target.value }))}
                          required
                        />
                      </label>

                      <label htmlFor="prof-email">
                        Email Address *
                        <input
                          id="prof-email"
                          type="email"
                          className="si-input"
                          value={profileDraft.email}
                          disabled={displayProfile.authProvider === "google"}
                          onChange={(e) => setProfileDraft((p) => ({ ...p, email: e.target.value }))}
                          required
                        />
                      </label>

                      <label htmlFor="prof-mobile">
                        Mobile Number (+91)
                        <div className="dk-phone-input">
                          <span className="dk-phone-code">+91</span>
                          <input
                            id="prof-mobile"
                            type="tel"
                            inputMode="numeric"
                            maxLength={10}
                            value={profileDraft.mobileNumber}
                            onChange={(e) =>
                              setProfileDraft((p) => ({
                                ...p,
                                mobileNumber: e.target.value.replace(/\D/g, "").slice(0, 10)
                              }))
                            }
                            placeholder="10-digit mobile"
                          />
                        </div>
                      </label>

                      <SearchableSelect
                        id="prof-state"
                        label="State / Union Territory"
                        value={profileDraft.state}
                        options={INDIA_STATES_LIST}
                        placeholder="Select State / UT"
                        searchPlaceholder="Search state or UT..."
                        onChange={(nextState) =>
                          setProfileDraft((p) => ({ ...p, state: nextState, district: "" }))
                        }
                      />

                      <SearchableSelect
                        id="prof-district"
                        label="District"
                        value={profileDraft.district}
                        options={profileDistricts}
                        placeholder={profileDraft.state ? "Select District" : "Select State first"}
                        searchPlaceholder="Search district..."
                        disabled={!profileDraft.state}
                        onChange={(d) => setProfileDraft((p) => ({ ...p, district: d }))}
                      />
                    </div>

                    <div style={{ display: "flex", gap: 10, justifyContent: "flex-end", marginTop: 8 }}>
                      <button
                        type="button"
                        className="si-btn si-btn-outline si-btn-sm"
                        onClick={() => setEditingProfile(false)}
                        disabled={profileSaving}
                      >
                        Cancel
                      </button>
                      <button type="submit" className="si-btn si-btn-primary si-btn-sm" disabled={profileSaving}>
                        {profileSaving ? "Saving..." : "Save Profile Changes"}
                      </button>
                    </div>
                  </form>
                ) : (
                  <div className="dk-addr-grid" style={{ marginTop: 12 }}>
                    <div className="si-dash-row">
                      <div>
                        <small style={{ color: "var(--ink-secondary)" }}>Full Name</small>
                        <strong style={{ display: "block" }}>{displayProfile.name}</strong>
                      </div>
                    </div>
                    <div className="si-dash-row">
                      <div>
                        <small style={{ color: "var(--ink-secondary)" }}>Email Address</small>
                        <strong style={{ display: "block" }}>{displayProfile.email}</strong>
                      </div>
                    </div>
                    <div className="si-dash-row">
                      <div>
                        <small style={{ color: "var(--ink-secondary)" }}>Mobile Number</small>
                        <strong style={{ display: "block" }}>
                          {displayProfile.mobileNumber ? `+91 ${displayProfile.mobileNumber}` : "Not added yet"}
                        </strong>
                      </div>
                    </div>
                    <div className="si-dash-row">
                      <div>
                        <small style={{ color: "var(--ink-secondary)" }}>State &amp; District</small>
                        <strong style={{ display: "block" }}>
                          {displayProfile.state && displayProfile.district
                            ? `${displayProfile.district}, ${displayProfile.state}`
                            : displayProfile.state || "Not selected yet"}
                        </strong>
                      </div>
                    </div>
                    {displayProfile.createdAt && (
                      <div className="si-dash-row">
                        <div>
                          <small style={{ color: "var(--ink-secondary)" }}>Member Since</small>
                          <strong style={{ display: "block" }}>{formatDateIN(displayProfile.createdAt)}</strong>
                        </div>
                      </div>
                    )}
                  </div>
                )}

                <div className="si-hero-actions" style={{ marginTop: 16 }}>
                  <Link to="/customize/cricket" className="si-btn si-btn-primary si-btn-sm">
                    <Box size={15} />
                    Open 3D Customizer
                  </Link>
                  <button
                    type="button"
                    className="si-btn si-btn-outline si-btn-sm"
                    onClick={() => setActiveTab("addresses")}
                  >
                    <MapPin size={15} /> Manage Delivery Addresses
                  </button>
                </div>

                {/* Personalize Your DISEK Experience — Theme Customizer Section */}
                <div
                  className="si-card"
                  style={{
                    marginTop: 22,
                    padding: 20,
                    background: "var(--bg-subtle)",
                    border: "1px solid var(--border-hairline)",
                    display: "flex",
                    flexWrap: "wrap",
                    alignItems: "center",
                    justifyContent: "space-between",
                    gap: 16
                  }}
                >
                  <div style={{ maxWidth: 480 }}>
                    <span className="si-kicker" style={{ marginBottom: 4 }}>
                      Personalize Your DISEK Experience
                    </span>
                    <h3 style={{ margin: "0 0 4px", fontSize: 18 }}>
                      Active Theme: {activeThemeMeta?.name} ({themeMode})
                    </h3>
                    <p style={{ margin: 0, fontSize: 13.5, color: "var(--ink-secondary)" }}>
                      Choose your favourite colours and Light/Dark appearance across all pages, checkout, and 3D Studio controls.
                    </p>
                  </div>
                  <button
                    type="button"
                    className="si-btn si-btn-primary"
                    onClick={() => setThemeModalOpen(true)}
                  >
                    <Palette size={16} aria-hidden="true" />
                    CUSTOMIZE WEBSITE THEME
                  </button>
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
                  <p style={{ color: "var(--ink-secondary)" }}>No orders placed yet.</p>
                ) : (
                  <div className="si-dash-list">
                    {orders.slice(0, 8).map((order) => (
                      <div key={order.orderId} className="si-dash-row tabular-nums">
                        <div>
                          <strong className="si-mono">{order.orderId}</strong>
                          <span>
                            {formatDateIN(order.date)} · {order.items?.length || 0} item(s)
                            {order.deliveryLatitude ? " · Map pin saved" : ""}
                          </span>
                        </div>
                        <div className="si-dash-row-end">
                          <strong>{formatINR(order.total)}</strong>
                          <span className="si-status-pill">{order.status}</span>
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
                  <div className="si-dash-row-end">
                    <button
                      type="button"
                      className="si-btn si-btn-outline si-btn-sm"
                      disabled={designsLoading}
                      onClick={() => refreshDesigns()}
                    >
                      Refresh
                    </button>
                    <Link to="/customize/cricket" className="si-btn si-btn-primary si-btn-sm">
                      + New Design
                    </Link>
                  </div>
                </div>
                <p style={{ fontSize: 12, color: "var(--ink-muted)", margin: "0 0 12px" }}>
                  Saved designs are stored in your account database and persist across browsers.
                </p>
                {designsLoading && <p role="status">Loading saved designs...</p>}
                {designsError && <div role="alert"><p>{designsError}</p></div>}
                {legacyLocalDesigns.length > 0 && (
                  <div style={{ marginBottom: 16 }}>
                    <h3>Browser Drafts ({legacyLocalDesigns.length})</h3>
                    {legacyLocalDesigns.map((d) => (
                      <div key={d.id} className="si-dash-row">
                        <span>{d.title}</span>
                        <button
                          type="button"
                          className="si-btn si-btn-outline si-btn-sm"
                          disabled={designBusy}
                          onClick={() => runDesignAction(() => importLocalDesign(d), "Imported to account.")}
                        >
                          Import to Account
                        </button>
                      </div>
                    ))}
                  </div>
                )}
                {!designsLoading && !designsError && cloudDesigns.length === 0 ? (
                  <p style={{ color: "var(--ink-secondary)" }}>
                    Save a draft inside the 3D Customizer Studio to see it here.
                  </p>
                ) : (
                  <div className="si-dash-designs-grid">
                    {cloudDesigns.map((d) => (
                      <article key={d.id} className="si-dash-design-card">
                        {d.previewDataUrl ? (
                          <img src={d.previewDataUrl} alt={d.title} style={{ width: 120, height: 120, objectFit: "contain" }} />
                        ) : (
                          <GarmentIllustration2D
                            garmentType={d.garmentType || "jersey"}
                            colour={d.colours?.body || "#101D35"}
                            secondary={d.colours?.secondary || "#FFD629"}
                            accent={d.colours?.trim || "#FFFFFF"}
                            pattern={d.patternId || "solid"}
                            size={120}
                          />
                        )}
                        <strong>{d.title}</strong>
                        <span>{d.sportSlug} · {d.size}</span>
                        <span>{d.reviewStatus || "Draft"}</span>
                        {d.reviewNote && <small>{d.reviewNote}</small>}
                        <div className="si-dash-design-actions">
                          <Link
                            to={`/customize/${d.sportSlug}/${d.productId || ""}?design=${encodeURIComponent(d.id)}`}
                            className="si-btn si-btn-primary si-btn-sm"
                          >
                            Edit
                          </Link>
                          <button
                            type="button"
                            className="si-icon-btn"
                            title="Duplicate"
                            disabled={designBusy}
                            onClick={() => runDesignAction(() => duplicateDesign(d.id), "Design duplicated.")}
                          >
                            <Copy size={14} />
                          </button>
                          <button
                            type="button"
                            className="si-icon-btn"
                            title="Delete"
                            disabled={designBusy}
                            onClick={() => runDesignAction(() => deleteDesign(d.id), "Design deleted.")}
                          >
                            <Trash2 size={14} />
                          </button>
                        </div>
                        {d.reviewStatus !== "submitted" && d.reviewStatus !== "approved" && (
                          <button
                            type="button"
                            className="si-btn si-btn-outline si-btn-sm"
                            disabled={designBusy}
                            onClick={() => runDesignAction(() => submitDesign(d.id), "Submitted for review.")}
                          >
                            {d.reviewStatus === "changes_requested" ? "Resubmit for Review" : "Submit for Review"}
                          </button>
                        )}
                      </article>
                    ))}
                  </div>
                )}
              </div>
            )}

            {activeTab === "addresses" && (
              <div className="si-card si-dash-card">
                <div className="si-dash-card-head">
                  <div>
                    <h2>Delivery Address Book ({addresses.length})</h2>
                    <p style={{ fontSize: 12.5, color: "var(--ink-secondary)", margin: "2px 0 0" }}>
                      Saved securely in your DISEK account and available automatically at checkout.
                    </p>
                  </div>
                  {!addressFormOpen && (
                    <button type="button" className="si-btn si-btn-primary si-btn-sm" onClick={openNewAddress}>
                      <Plus size={15} /> Add New Address
                    </button>
                  )}
                </div>

                {addressFormOpen ? (
                  <form onSubmit={handleSaveAddress} className="dk-addr-form" style={{ marginTop: 12 }}>
                    <h3 style={{ margin: 0, fontSize: 17 }}>
                      {editingAddressId ? "Edit Delivery Address" : "Add Delivery Address"}
                    </h3>
                    {addressError && <div className="si-form-error" role="alert">{addressError}</div>}
                    <AddressFormFields
                      value={addressDraft}
                      onChange={setAddressDraft}
                      showLabelPicker
                      showDefaultCheckbox
                      idPrefix="dash-addr"
                    />
                    <div style={{ display: "flex", gap: 10, justifyContent: "flex-end", marginTop: 8 }}>
                      <button
                        type="button"
                        className="si-btn si-btn-outline si-btn-sm"
                        onClick={() => {
                          setAddressFormOpen(false);
                          setEditingAddressId(null);
                        }}
                        disabled={addressSaving}
                      >
                        Cancel
                      </button>
                      <button type="submit" className="si-btn si-btn-primary si-btn-sm" disabled={addressSaving}>
                        {addressSaving
                          ? "Saving..."
                          : editingAddressId
                            ? "Update Address"
                            : "Save Address"}
                      </button>
                    </div>
                  </form>
                ) : addressesLoading ? (
                  <p style={{ color: "var(--ink-secondary)" }}>Loading saved addresses...</p>
                ) : addresses.length === 0 ? (
                  <div style={{ padding: "24px 0", color: "var(--ink-secondary)" }}>
                    <p>No delivery addresses saved yet. Add one now for faster checkout.</p>
                  </div>
                ) : (
                  <div className="dk-addr-grid" style={{ marginTop: 12 }}>
                    {addresses.map((addr) => (
                      <article
                        key={addr.id}
                        className="si-card"
                        style={{
                          padding: 16,
                          display: "flex",
                          flexDirection: "column",
                          gap: 10,
                          borderColor: addr.isDefault ? "#FFD629" : "var(--border-hairline)",
                          borderWidth: addr.isDefault ? 2 : 1
                        }}
                      >
                        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 8 }}>
                          <div style={{ display: "inline-flex", alignItems: "center", gap: 6 }}>
                            <span className="si-badge si-badge-accent">{addr.addressLabel}</span>
                            {addr.isDefault && (
                              <span className="si-badge si-badge-success">
                                <CheckCircle2 size={12} aria-hidden="true" /> Default
                              </span>
                            )}
                          </div>
                          <div style={{ display: "inline-flex", gap: 6 }}>
                            <button
                              type="button"
                              className="si-icon-btn"
                              aria-label="Edit address"
                              onClick={() => openEditAddress(addr)}
                            >
                              <Edit3 size={14} />
                            </button>
                            <button
                              type="button"
                              className="si-icon-btn"
                              aria-label="Delete address"
                              onClick={() => handleDeleteAddress(addr.id)}
                            >
                              <Trash2 size={14} />
                            </button>
                          </div>
                        </div>

                        <div>
                          <strong style={{ display: "block", fontSize: 15 }}>{addr.recipientName}</strong>
                          <span style={{ fontSize: 13, color: "var(--ink-secondary)" }}>
                            +91 {addr.mobileNumber}
                          </span>
                          <p style={{ margin: "6px 0 0", fontSize: 13, color: "var(--ink-secondary)", lineHeight: 1.5 }}>
                            {formatIndianAddressLine(addr)}
                          </p>
                        </div>

                        {addr.latitude !== null && addr.longitude !== null && (
                          <MiniLocationMap latitude={addr.latitude} longitude={addr.longitude} height={110} />
                        )}

                        {!addr.isDefault && (
                          <button
                            type="button"
                            className="si-btn si-btn-outline si-btn-sm"
                            style={{ alignSelf: "flex-start" }}
                            onClick={() => handleSetDefault(addr.id)}
                          >
                            <Star size={13} /> Set as Default
                          </button>
                        )}
                      </article>
                    ))}
                  </div>
                )}
              </div>
            )}

            {activeTab === "enquiries" && (
              <div className="si-card si-dash-card">
                <h2>Bulk Team Enquiries ({bulkEnquiries.length})</h2>
                {bulkEnquiries.length === 0 ? (
                  <p style={{ color: "var(--ink-secondary)" }}>
                    Submit a team quote request from the <Link to="/team">Team &amp; Club Portal</Link> or <Link to="/contact">Contact page</Link>.
                  </p>
                ) : (
                  <div className="si-dash-list">
                    {bulkEnquiries.map((enq) => (
                      <div key={enq.id} className="si-dash-row">
                        <div>
                          <strong>{enq.teamName || enq.sport}</strong>
                          <span>
                            {enq.quantity} kits · {enq.name} · {enq.phone}
                          </span>
                        </div>
                        <span className="si-status-pill">{enq.status}</span>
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

      <ThemeCustomizerModal
        open={themeModalOpen}
        onClose={() => setThemeModalOpen(false)}
        isAuthenticated={Boolean(user)}
      />
    </div>
  );
}
