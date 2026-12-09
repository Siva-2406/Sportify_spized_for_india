
import { useState, useEffect } from "react";

import {
  ArrowLeft,
  LayoutDashboard,
  ShoppingBag,
  Users,
  IndianRupee,
  Clock,
  RefreshCw,
  Package
} from "lucide-react";

export default function AdminDashboard({ onBack }) {

  const [stats, setStats] = useState(null);
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("All");
  const [updating, setUpdating] = useState(null);

  const statuses = [
    "Order Placed",
    "Confirmed",
    "In Production",
    "Shipped",
    "Delivered",
    "Cancelled"
  ];

  async function loadDashboard() {
    setLoading(true);
    setError("");

    try {
      const response = await fetch(
        "/api/admin/dashboard",
        {
          credentials: "include"
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message);
      }

      setStats(data.stats);
      setOrders(data.orders);

    } catch (error) {
      setError(error.message);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadDashboard();
  }, []);

  async function updateStatus(orderId, status) {

    setUpdating(orderId);
    setError("");

    try {
      const response = await fetch(
        `/api/admin/orders/${orderId}/status`,
        {
          method: "PATCH",
          headers: {
            "Content-Type": "application/json"
          },
          credentials: "include",
          body: JSON.stringify({ status })
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message);
      }

      await loadDashboard();

    } catch (error) {
      setError(error.message);
    } finally {
      setUpdating(null);
    }
  }

  const filteredOrders = orders.filter((order) => {

    const matchesSearch =
      `${order.orderId} ${order.customerName} ${order.customerEmail}`
        .toLowerCase()
        .includes(search.toLowerCase());

    const matchesStatus =
      filter === "All" || order.status === filter;

    return matchesSearch && matchesStatus;
  });

  const statCards = [
    {
      label: "Total Orders",
      value: stats?.totalOrders ?? 0,
      icon: ShoppingBag
    },
    {
      label: "Total Customers",
      value: stats?.totalCustomers ?? 0,
      icon: Users
    },
    {
      label: "Total Order Value",
      value: `₹${(stats?.totalRevenue ?? 0)
        .toLocaleString("en-IN")}`,
      icon: IndianRupee
    },
    {
      label: "Pending Orders",
      value: stats?.pendingOrders ?? 0,
      icon: Clock
    }
  ];

  return (
    <section className="admin-page">

      <button className="back-btn" onClick={onBack}>
        <ArrowLeft size={20} />
        Back to Home
      </button>

      <div className="admin-heading">

        <div>
          <span className="section-label">
            SPORTIFY MANAGEMENT
          </span>

          <h1>
            <LayoutDashboard size={34} />
            ADMIN DASHBOARD
          </h1>

          <p>
            Manage customers, orders and production.
          </p>
        </div>

        <button
          className="admin-refresh"
          onClick={loadDashboard}
          disabled={loading || updating !== null}
        >
          <RefreshCw size={18} />
          Refresh
        </button>

      </div>

      {error && (
        <div className="admin-error">
          {error}
        </div>
      )}

      {loading ? (

        <div className="admin-loading">
          Loading dashboard...
        </div>

      ) : stats ? (

        <>

          <div className="admin-stats">

            {statCards.map((card) => {

              const Icon = card.icon;

              return (
                <div
                  className="admin-stat-card"
                  key={card.label}
                >
                  <Icon size={26} />

                  <span>{card.label}</span>

                  <h2>{card.value}</h2>
                </div>
              );
            })}

          </div>

          <div className="admin-orders-panel">

            <h2>
              <Package size={24} />
              Order Management
            </h2>

            <div className="admin-filters">

              <input
                type="search"
                placeholder="Search order ID or customer..."
                value={search}
                onChange={(e) =>
                  setSearch(e.target.value)
                }
              />

              <select
                value={filter}
                onChange={(e) =>
                  setFilter(e.target.value)
                }
              >
                <option value="All">
                  All Statuses
                </option>

                {statuses.map((status) => (
                  <option key={status} value={status}>
                    {status}
                  </option>
                ))}
              </select>

            </div>

            <p className="admin-result-count">
              Showing {filteredOrders.length} orders
            </p>

            <div className="admin-table-wrapper">

              <table className="admin-table">

                <thead>
                  <tr>
                    <th>Order ID</th>
                    <th>Customer</th>
                    <th>Products</th>
                    <th>Date</th>
                    <th>Amount</th>
                    <th>Payment</th>
                    <th>Order Status</th>
                  </tr>
                </thead>

                <tbody>

                  {filteredOrders.map((order) => (

                    <tr key={order.orderId}>

                      <td title={order.orderId}>
                        {order.orderId.slice(0, 11)}
                      </td>

                      <td>
                        <strong>
                          {order.customerName}
                        </strong>

                        <small>
                          {order.customerEmail}
                        </small>

                        <small>
                          {order.customer?.city}
                        </small>
                      </td>

                      <td>
                        {order.items.map((item, index) => (
                          <div key={index}>
                            {item.productName}
                            {" × "}
                            {item.quantity}
                          </div>
                        ))}
                      </td>

                      <td>
                        {new Date(order.date)
                          .toLocaleDateString("en-IN")}
                      </td>

                      <td className="admin-amount">
                        ₹{order.total.toLocaleString("en-IN")}
                      </td>

                      <td>
                        <span className="admin-payment">
                          {order.paymentStatus}
                        </span>
                      </td>

                      <td>

                        <select
                          className="admin-status-select"
                          value={order.status}
                          disabled={updating !== null}
                          onChange={(e) =>
                            updateStatus(
                              order.orderId,
                              e.target.value
                            )
                          }
                        >
                          {statuses.map((status) => (
                            <option
                              key={status}
                              value={status}
                            >
                              {status}
                            </option>
                          ))}
                        </select>

                      </td>

                    </tr>

                  ))}

                  {filteredOrders.length === 0 && (
                    <tr>
                      <td
                        colSpan={7}
                        className="admin-empty"
                      >
                        No orders found.
                      </td>
                    </tr>
                  )}

                </tbody>

              </table>

            </div>

          </div>

        </>

      ) : null}

    </section>
  );
}
