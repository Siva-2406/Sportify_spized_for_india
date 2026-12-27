import { useEffect, useState } from "react";
import { MapPin, Search, Users, X } from "lucide-react";
import { adminApi } from "../../../services/adminApi";
import {
  INDIA_STATES_LIST,
  MiniLocationMap,
  SearchableSelect,
  formatIndianAddressLine,
  getDistrictsForState
} from "../../../components/location";
import { formatDateIN, formatINR } from "../../../utils/formatters";

export function AdminCustomers() {
  const [customers, setCustomers] = useState([]);
  const [search, setSearch] = useState("");
  const [filterState, setFilterState] = useState("");
  const [filterDistrict, setFilterDistrict] = useState("");
  const [page, setPage] = useState(1);
  const [pagination, setPagination] = useState({ total: 0, totalPages: 0 });

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [selectedCustomer, setSelectedCustomer] = useState(null);
  const [detail, setDetail] = useState(null);
  const [detailLoading, setDetailLoading] = useState(false);
  const [detailError, setDetailError] = useState("");

  const districtOptions = getDistrictsForState(filterState);

  useEffect(() => {
    const controller = new AbortController();
    setLoading(true);
    setError("");

    const timer = setTimeout(async () => {
      try {
        const data = await adminApi.getCustomers(search, page, controller.signal, {
          state: filterState,
          district: filterDistrict
        });
        if (controller.signal.aborted) return;
        setCustomers(data.customers || []);
        setPagination(data.pagination || { total: 0, totalPages: 0 });
      } catch (err) {
        if (!controller.signal.aborted) {
          setError(err.message || "Unable to load customers.");
        }
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    }, 280);

    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [search, filterState, filterDistrict, page]);

  useEffect(() => {
    if (!selectedCustomer) return undefined;
    const controller = new AbortController();
    setDetail(null);
    setDetailLoading(true);
    setDetailError("");

    adminApi
      .getCustomerDetail(selectedCustomer.id, controller.signal)
      .then((data) => {
        if (!controller.signal.aborted) setDetail(data);
      })
      .catch((err) => {
        if (!controller.signal.aborted) {
          setDetailError(err.message || "Unable to load customer profile details.");
        }
      })
      .finally(() => {
        if (!controller.signal.aborted) setDetailLoading(false);
      });

    return () => controller.abort();
  }, [selectedCustomer]);

  return (
    <section className="si-card si-admin-customers">
      <div className="si-admin-customer-heading">
        <Users size={24} />
        <div>
          <h2>Customer Management</h2>
          <p>{pagination.total} registered customers matching filters</p>
        </div>
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "minmax(220px, 1.4fr) minmax(170px, 1fr) minmax(170px, 1fr) auto", gap: 12, alignItems: "end", marginBottom: 16 }}>
        <div className="si-admin-customer-search" style={{ marginBottom: 0 }}>
          <Search size={18} />
          <input
            type="search"
            aria-label="Search customers"
            placeholder="Search by name, email, or mobile..."
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setPage(1);
              setSelectedCustomer(null);
            }}
          />
        </div>

        <SearchableSelect
          id="admin-filter-state"
          value={filterState}
          options={INDIA_STATES_LIST}
          placeholder="All States / UTs"
          searchPlaceholder="Filter state..."
          onChange={(st) => {
            setFilterState(st);
            setFilterDistrict("");
            setPage(1);
          }}
        />

        <SearchableSelect
          id="admin-filter-district"
          value={filterDistrict}
          options={districtOptions}
          placeholder={filterState ? "All Districts" : "State first"}
          searchPlaceholder="Filter district..."
          disabled={!filterState}
          onChange={(d) => {
            setFilterDistrict(d);
            setPage(1);
          }}
        />

        {(filterState || filterDistrict || search) && (
          <button
            type="button"
            className="si-btn si-btn-outline si-btn-sm"
            onClick={() => {
              setSearch("");
              setFilterState("");
              setFilterDistrict("");
              setPage(1);
            }}
          >
            Reset
          </button>
        )}
      </div>

      {loading && <p>Loading customers...</p>}
      {error && <p role="alert">{error}</p>}

      {!loading && !error && (
        <>
          <div className="si-admin-customer-table-wrap">
            <table className="si-admin-customer-table">
              <thead>
                <tr>
                  <th>ID</th>
                  <th>Customer</th>
                  <th>Mobile</th>
                  <th>Location</th>
                  <th>Registered</th>
                  <th>Orders</th>
                  <th>Order Value</th>
                  <th>Action</th>
                </tr>
              </thead>

              <tbody>
                {customers.length === 0 ? (
                  <tr>
                    <td colSpan={8} style={{ textAlign: "center", padding: 24, color: "var(--ink-muted)" }}>
                      No customers matched your search or location filters.
                    </td>
                  </tr>
                ) : (
                  customers.map((customer) => (
                    <tr key={customer.id}>
                      <td className="si-mono">#{customer.id}</td>
                      <td>
                        <strong>{customer.name}</strong>
                        <small>{customer.email}</small>
                      </td>
                      <td className="tabular-nums">
                        {customer.mobileNumber ? `+91 ${customer.mobileNumber}` : "—"}
                      </td>
                      <td>
                        {customer.district && customer.state
                          ? `${customer.district}, ${customer.state}`
                          : customer.state || "—"}
                      </td>
                      <td>{customer.createdAt ? formatDateIN(customer.createdAt) : "—"}</td>
                      <td className="tabular-nums">{customer.totalOrders}</td>
                      <td className="tabular-nums">{formatINR(customer.totalOrderValue)}</td>
                      <td>
                        <button
                          type="button"
                          className="si-btn si-btn-outline si-btn-sm"
                          onClick={() => setSelectedCustomer(customer)}
                        >
                          View Profile
                        </button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>

          {pagination.totalPages > 1 && (
            <div style={{ display: "flex", justifyContent: "flex-end", gap: 8, marginTop: 14 }}>
              <button
                type="button"
                className="si-btn si-btn-outline si-btn-sm"
                disabled={page <= 1}
                onClick={() => setPage((p) => Math.max(1, p - 1))}
              >
                Previous
              </button>
              <span style={{ alignSelf: "center", fontSize: 13 }}>
                Page {page} of {pagination.totalPages}
              </span>
              <button
                type="button"
                className="si-btn si-btn-outline si-btn-sm"
                disabled={page >= pagination.totalPages}
                onClick={() => setPage((p) => p + 1)}
              >
                Next
              </button>
            </div>
          )}
        </>
      )}

      {selectedCustomer && (
        <div
          className="si-card"
          style={{ marginTop: 20, padding: 20, border: "1.5px solid #FFD629" }}
        >
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 12, marginBottom: 14 }}>
            <div>
              <span className="si-kicker" style={{ marginBottom: 2 }}>Customer Profile #{selectedCustomer.id}</span>
              <h3 style={{ margin: 0 }}>{selectedCustomer.name}</h3>
              <span style={{ fontSize: 13, color: "var(--ink-secondary)" }}>
                {selectedCustomer.email}
                {selectedCustomer.mobileNumber ? ` · +91 ${selectedCustomer.mobileNumber}` : ""}
              </span>
            </div>
            <button
              type="button"
              className="si-icon-btn"
              aria-label="Close customer profile"
              onClick={() => setSelectedCustomer(null)}
            >
              <X size={16} />
            </button>
          </div>

          {detailLoading && <p>Loading profile, addresses &amp; orders...</p>}
          {detailError && <p role="alert">{detailError}</p>}

          {detail && (
            <div style={{ display: "grid", gap: 18 }}>
              <div>
                <h4 style={{ margin: "0 0 10px", display: "inline-flex", alignItems: "center", gap: 6 }}>
                  <MapPin size={15} /> Saved Delivery Addresses ({detail.addresses?.length || 0})
                </h4>
                {!detail.addresses?.length ? (
                  <p style={{ margin: 0, fontSize: 13, color: "var(--ink-muted)" }}>
                    No saved delivery addresses yet.
                  </p>
                ) : (
                  <div className="dk-addr-grid">
                    {detail.addresses.map((addr) => (
                      <div key={addr.id} className="si-card" style={{ padding: 12 }}>
                        <div style={{ display: "flex", gap: 6, marginBottom: 4 }}>
                          <span className="si-badge si-badge-neutral">{addr.addressLabel}</span>
                          {addr.isDefault && <span className="si-badge si-badge-success">Default</span>}
                        </div>
                        <strong style={{ display: "block", fontSize: 13.5 }}>
                          {addr.recipientName} (+91 {addr.mobileNumber})
                        </strong>
                        <p style={{ margin: "4px 0 8px", fontSize: 12.5, color: "var(--ink-secondary)" }}>
                          {formatIndianAddressLine(addr)}
                        </p>
                        {addr.latitude !== null && addr.longitude !== null && (
                          <MiniLocationMap latitude={addr.latitude} longitude={addr.longitude} height={115} />
                        )}
                      </div>
                    ))}
                  </div>
                )}
              </div>

              <div>
                <h4 style={{ margin: "0 0 10px" }}>Order History ({detail.orders?.length || 0})</h4>
                {!detail.orders?.length ? (
                  <p style={{ margin: 0, fontSize: 13, color: "var(--ink-muted)" }}>No orders yet.</p>
                ) : (
                  <div className="si-table-wrap">
                    <table className="si-admin-table tabular-nums">
                      <thead>
                        <tr>
                          <th>Order ID</th>
                          <th>Date</th>
                          <th>Total</th>
                          <th>Delivery PIN</th>
                          <th>Status</th>
                        </tr>
                      </thead>
                      <tbody>
                        {detail.orders.map((o) => (
                          <tr key={o.orderId}>
                            <td className="si-mono">{o.orderId}</td>
                            <td>{formatDateIN(o.date)}</td>
                            <td>{formatINR(o.total)}</td>
                            <td>
                              {o.customer?.pincode || "—"}
                              {o.deliveryLatitude ? " (Pin)" : ""}
                            </td>
                            <td>{o.status}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      )}
    </section>
  );
}
