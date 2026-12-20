import { useEffect, useState } from "react";
import { Search, Users, X } from "lucide-react";
import { adminApi } from "../../../services/adminApi";
import {
  formatDateIN,
  formatINR
} from "../../../utils/formatters";

export function AdminCustomers() {
  const [customers, setCustomers] = useState([]);
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [pagination, setPagination] = useState({
    total: 0,
    totalPages: 0
  });

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [selectedCustomer, setSelectedCustomer] = useState(null);
  const [history, setHistory] = useState([]);
  const [historyLoading, setHistoryLoading] = useState(false);
  const [historyError, setHistoryError] = useState("");

  useEffect(() => {
    const controller = new AbortController();

    setLoading(true);
    setError("");

    const timer = setTimeout(async () => {
      try {
        const data = await adminApi.getCustomers(
          search,
          page,
          controller.signal
        );

        if (controller.signal.aborted) return;

        setCustomers(data.customers || []);
        setPagination(data.pagination);

      } catch (err) {
        if (!controller.signal.aborted) {
          setError(err.message || "Unable to load customers.");
        }
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    }, 300);

    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [search, page]);

  useEffect(() => {
    if (!selectedCustomer) return;

    const controller = new AbortController();

    setHistory([]);
    setHistoryLoading(true);
    setHistoryError("");

    adminApi
      .getCustomerOrders(
        selectedCustomer.id,
        controller.signal
      )
      .then((data) => {
        if (!controller.signal.aborted) {
          setHistory(data.orders || []);
        }
      })
      .catch((err) => {
        if (!controller.signal.aborted) {
          setHistoryError(
            err.message || "Unable to load order history."
          );
        }
      })
      .finally(() => {
        if (!controller.signal.aborted) {
          setHistoryLoading(false);
        }
      });

    return () => controller.abort();
  }, [selectedCustomer]);

  return (
    <section className="si-card si-admin-customers">
      <div className="si-admin-customer-heading">
        <Users size={24} />
        <div>
          <h2>Customer Management</h2>
          <p>{pagination.total} registered customers matching search</p>
        </div>
      </div>

      <div className="si-admin-customer-search">
        <Search size={18} />

        <input
          type="search"
          aria-label="Search customers"
          placeholder="Search by name or email..."
          value={search}
          onChange={(e) => {
            setSearch(e.target.value);
            setPage(1);
            setSelectedCustomer(null);
          }}
        />
      </div>

      {loading && <p>Loading customers...</p>}

      {error && <p role="alert">{error}</p>}

      {!loading && !error && (
        <>
          <div className="si-admin-customer-table-wrap">
            <table className="si-admin-customer-table">
              <thead>
                <tr>
                  <th>Customer</th>
                  <th>Login Type</th>
                  <th>Registered</th>
                  <th>Last Login</th>
                  <th>Orders</th>
                  <th>Order Value</th>
                  <th>Action</th>
                </tr>
              </thead>

              <tbody>
                {customers.map((customer) => (
                  <tr key={customer.id}>
                    <td>
                      <strong>{customer.name}</strong>
                      <small>{customer.email}</small>
                    </td>

                    <td>{customer.authProvider}</td>

                    <td>
                      {customer.createdAt
                        ? formatDateIN(customer.createdAt)
                        : "-"}
                    </td>

                    <td>
                      {customer.lastLoginAt
                        ? formatDateIN(customer.lastLoginAt)
                        : "-"}
                    </td>

                    <td>{customer.totalOrders}</td>

                    <td>
                      {formatINR(customer.totalOrderValue)}
                    </td>

                    <td>
                      <button
                        type="button"
                        className="si-btn si-btn-outline"
                        onClick={() => setSelectedCustomer(customer)}
                      >
                        View Orders
                      </button>
                    </td>
                  </tr>
                ))}

                {customers.length === 0 && (
                  <tr>
                    <td colSpan={7}>
                      No customers found.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>

          <div className="si-admin-pagination">
            <button
              type="button"
              className="si-btn si-btn-outline"
              disabled={page <= 1}
              onClick={() => setPage((p) => p - 1)}
            >
              Previous
            </button>

            <span>
              Page {page} of {Math.max(1, pagination.totalPages)}
            </span>

            <button
              type="button"
              className="si-btn si-btn-outline"
              disabled={page >= pagination.totalPages}
              onClick={() => setPage((p) => p + 1)}
            >
              Next
            </button>
          </div>
        </>
      )}

      {selectedCustomer && (
        <div className="si-admin-customer-history">
          <div className="si-admin-customer-heading">
            <div>
              <h3>{selectedCustomer.name} — Order History</h3>
              <p>{selectedCustomer.email}</p>
            </div>

            <button
              type="button"
              className="si-btn si-btn-outline"
              aria-label="Close order history"
              onClick={() => setSelectedCustomer(null)}
            >
              <X size={18} />
            </button>
          </div>

          {historyLoading && <p>Loading orders...</p>}

          {historyError && <p role="alert">{historyError}</p>}

          {!historyLoading && !historyError && (
            <div className="si-admin-customer-table-wrap">
              <table className="si-admin-customer-table">
                <thead>
                  <tr>
                    <th>Order ID</th>
                    <th>Date</th>
                    <th>Amount</th>
                    <th>Payment</th>
                    <th>Status</th>
                  </tr>
                </thead>

                <tbody>
                  {history.map((order) => (
                    <tr key={order.orderId}>
                      <td>{order.orderId}</td>
                      <td>{formatDateIN(order.date)}</td>
                      <td>{formatINR(order.total)}</td>
                      <td>{order.paymentStatus}</td>
                      <td>{order.status}</td>
                    </tr>
                  ))}

                  {history.length === 0 && (
                    <tr>
                      <td colSpan={5}>
                        No orders placed yet.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>

              <small>Showing up to 100 latest orders.</small>
            </div>
          )}
        </div>
      )}
    </section>
  );
}