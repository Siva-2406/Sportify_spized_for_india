import { formatINR } from "../../../utils/formatters";

const STATUS_COLOURS = {
  "Order Placed": "#3B82F6",
  Confirmed: "#046A38",
  "In Production": "#FF671F",
  Shipped: "#6366F1",
  Delivered: "#10B981",
  Cancelled: "#EF4444"
};

export function MonthlyRevenueChart({ data = [] }) {
  if (!data.length) {
    return (
      <div className="si-chart-empty">
        Monthly revenue bars will appear here once placed orders are available.
      </div>
    );
  }

  const maxRev = Math.max(...data.map((d) => d.revenue), 1);

  return (
    <div className="si-svg-chart-wrap" aria-label="Monthly sales revenue bar chart">
      <div className="si-bar-chart">
        {data.map((item) => {
          const heightPct = Math.max(8, Math.round((item.revenue / maxRev) * 100));
          return (
            <div key={item.label} className="si-bar-col">
              <span className="si-bar-val tabular-nums">{formatINR(item.revenue)}</span>
              <div className="si-bar-track">
                <div
                  className="si-bar-fill"
                  style={{ height: `${heightPct}%` }}
                  title={`${item.label}: ${formatINR(item.revenue)} (${item.orders} orders)`}
                />
              </div>
              <span className="si-bar-label">{item.label}</span>
            </div>
          );
        })}
      </div>
    </div>
  );
}

export function DailyOrdersLineChart({ data = [] }) {
  if (!data.length) {
    return (
      <div className="si-chart-empty">
        Daily order volume trend renders automatically as orders arrive.
      </div>
    );
  }

  const width = 460;
  const height = 160;
  const padX = 22;
  const padY = 18;
  const maxY = Math.max(...data.map((d) => d.orders), 1);

  const pts = data.map((d, idx) => {
    const x =
      data.length === 1
        ? width / 2
        : padX + (idx / (data.length - 1)) * (width - padX * 2);
    const y = height - padY - (d.orders / maxY) * (height - padY * 2);
    return { x, y, ...d };
  });

  const polyline = pts.map((p) => `${p.x},${p.y}`).join(" ");
  const areaPath =
    pts.length > 0
      ? `M ${pts[0].x},${height - padY} L ${pts.map((p) => `${p.x},${p.y}`).join(" L ")} L ${pts[pts.length - 1].x},${height - padY} Z`
      : "";

  return (
    <div className="si-svg-chart-wrap" aria-label="Daily orders trend line chart">
      <svg viewBox={`0 0 ${width} ${height}`} className="si-line-svg">
        <defs>
          <linearGradient id="siOrderAreaGrad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="var(--tricolour-saffron)" stopOpacity="0.28" />
            <stop offset="100%" stopColor="var(--tricolour-saffron)" stopOpacity="0.02" />
          </linearGradient>
        </defs>
        <line
          x1={padX}
          y1={height - padY}
          x2={width - padX}
          y2={height - padY}
          stroke="var(--border-hairline)"
          strokeWidth="1"
        />
        {areaPath && <path d={areaPath} fill="url(#siOrderAreaGrad)" />}
        {pts.length > 1 && (
          <polyline
            fill="none"
            stroke="var(--tricolour-saffron)"
            strokeWidth="2.5"
            strokeLinecap="round"
            strokeLinejoin="round"
            points={polyline}
          />
        )}
        {pts.map((p) => (
          <g key={p.label}>
            <circle
              cx={p.x}
              cy={p.y}
              r="4.2"
              fill="var(--bg-surface)"
              stroke="var(--tricolour-saffron)"
              strokeWidth="2.2"
            />
            <title>{`${p.label}: ${p.orders} orders`}</title>
          </g>
        ))}
      </svg>
      <div className="si-line-labels tabular-nums">
        {data.map((d) => (
          <span key={d.label}>{d.label}</span>
        ))}
      </div>
    </div>
  );
}

export function StatusDistributionChart({ data = [] }) {
  if (!data.length) {
    return (
      <div className="si-chart-empty">
        Order status distribution will populate from live backend orders.
      </div>
    );
  }

  return (
    <div className="si-dist-list tabular-nums">
      {data.map((row) => (
        <div key={row.status} className="si-dist-row">
          <div className="si-dist-meta">
            <span>{row.status}</span>
            <strong>
              {row.count} ({row.pct}%)
            </strong>
          </div>
          <div className="si-dist-track">
            <div
              className="si-dist-fill"
              style={{
                width: `${Math.max(4, row.pct)}%`,
                backgroundColor: STATUS_COLOURS[row.status] || "var(--tricolour-saffron)"
              }}
            />
          </div>
        </div>
      ))}
    </div>
  );
}
