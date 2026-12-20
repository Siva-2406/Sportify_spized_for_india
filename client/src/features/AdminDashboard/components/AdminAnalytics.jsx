import { useMemo } from "react";
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  PieChart,
  Pie,
  Cell,
  Legend
} from "recharts";

const STATUS_COLORS = {
  "Order Placed": "#6366f1",
  "Confirmed": "#0ea5e9",
  "In Production": "#f59e0b",
  "Shipped": "#8b5cf6",
  "Delivered": "#22c55e",
  "Cancelled": "#ef4444"
};

const formatMoney = (value) =>
  new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 2
  }).format(value);

export function AdminAnalytics({ orders = [] }) {
  const { trend, distribution } = useMemo(() => {
    const daily = {};
    const statuses = {};

    orders.forEach((order) => {
      const status = order.status || "Unknown";

      statuses[status] = (statuses[status] || 0) + 1;

      const date = new Date(order.date);

      if (
        !Number.isNaN(date.getTime()) &&
        status !== "Cancelled"
      ) {
        const key = date.toLocaleDateString("en-CA", {
          timeZone: "Asia/Kolkata"
        });

        daily[key] =
          (daily[key] || 0) + (Number(order.total) || 0);
      }
    });

    return {
      trend: Object.entries(daily)
        .sort(([a], [b]) => a.localeCompare(b))
        .map(([date, value]) => ({
          date,
          value
        })),

      distribution: Object.entries(statuses).map(
        ([name, value]) => ({
          name,
          value
        })
      )
    };
  }, [orders]);

  return (
    <section className="si-admin-analytics">

      <div className="si-card si-admin-chart">
        <h2>Order Value Trend</h2>
        <p>Daily order value excluding cancelled orders</p>

        {trend.length === 0 ? (
          <div className="si-admin-empty">
            No order data available.
          </div>
        ) : (
          <ResponsiveContainer width="100%" height={280}>
            <AreaChart data={trend}>
              <CartesianGrid
                strokeDasharray="3 3"
                stroke="var(--border-hairline)"
              />

              <XAxis
                dataKey="date"
                tick={{ fill: "var(--ink-muted)", fontSize: 11 }}
              />

              <YAxis
                tick={{ fill: "var(--ink-muted)", fontSize: 11 }}
                tickFormatter={(value) => `₹${value}`}
                width={80}
              />

              <Tooltip
                formatter={(value) => [
                  formatMoney(value),
                  "Order value"
                ]}
                contentStyle={{
                  background: "var(--bg-surface)",
                  border: "1px solid var(--border-strong)",
                  color: "var(--ink-primary)"
                }}
              />

              <Area
                type="monotone"
                dataKey="value"
                stroke="#6366f1"
                fill="#6366f1"
                fillOpacity={0.18}
                strokeWidth={3}
              />
            </AreaChart>
          </ResponsiveContainer>
        )}
      </div>

      <div className="si-card si-admin-chart">
        <h2>Order Status Distribution</h2>
        <p>Current fulfilment status of all orders</p>

        {distribution.length === 0 ? (
          <div className="si-admin-empty">
            No orders available.
          </div>
        ) : (
          <ResponsiveContainer width="100%" height={280}>
            <PieChart>
              <Pie
                data={distribution}
                dataKey="value"
                nameKey="name"
                innerRadius={55}
                outerRadius={90}
                paddingAngle={3}
              >
                {distribution.map((entry) => (
                  <Cell
                    key={entry.name}
                    fill={STATUS_COLORS[entry.name] || "#64748b"}
                  />
                ))}
              </Pie>

              <Tooltip
                contentStyle={{
                  background: "var(--bg-surface)",
                  border: "1px solid var(--border-strong)",
                  color: "var(--ink-primary)"
                }}
              />

              <Legend />
            </PieChart>
          </ResponsiveContainer>
        )}
      </div>

    </section>
  );
}