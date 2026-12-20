
import { useEffect, useState } from "react";
import { RefreshCw, Trophy } from "lucide-react";
import { Link } from "react-router-dom";
import { adminApi } from "../../../services/adminApi";
import { useCatalogue } from "../../../hooks";
import "../styles/admin.css";

export function AdminSportsPage() {
  const { refreshCatalogue } = useCatalogue();

  const [sports, setSports] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [updating, setUpdating] = useState(null);
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("all");

  const loadSports = async (signal) => {
    setLoading(true);
    setError("");

    try {
      const data = await adminApi.getSports(signal);

      if (!signal?.aborted) {
        setSports(data.sports || []);
      }
    } catch (err) {
      if (err.name !== "AbortError") {
        setError(err.message || "Unable to load sports.");
      }
    } finally {
      if (!signal?.aborted) {
        setLoading(false);
      }
    }
  };

  useEffect(() => {
    const controller = new AbortController();

    loadSports(controller.signal);

    return () => controller.abort();
  }, []);

  const formatSportName = (slug) =>
    slug
      .replace(/-/g, " ")
      .replace(/\b\w/g, (char) => char.toUpperCase());

  const toggleSport = async (sport) => {
    if (updating !== null) return;

    const nextStatus = !sport.isActive;

    const confirmed = window.confirm(
      nextStatus
        ? `Enable ${formatSportName(sport.slug)}?`
        : `Disable ${formatSportName(sport.slug)} and hide all its products from the storefront?`
    );

    if (!confirmed) return;

    setUpdating(sport.slug);
    setError("");
    setMessage("");

    try {
      await adminApi.updateSport(
        sport.slug,
        nextStatus
      );

      setSports((previous) =>
        previous.map((item) =>
          item.slug === sport.slug
            ? {
                ...item,
                isActive: nextStatus,
                visibleProducts: nextStatus
                  ? item.activeProducts
                  : 0
              }
            : item
        )
      );

      refreshCatalogue();

      setMessage(
        `${formatSportName(sport.slug)} ${
          nextStatus ? "enabled" : "disabled"
        } successfully.`
      );
    } catch (err) {
      setError(
        err.message || "Unable to update sport."
      );
    } finally {
      setUpdating(null);
    }
  };

  const activeSports = sports.filter(
    (sport) => sport.isActive
  ).length;

  const totalProducts = sports.reduce(
    (sum, sport) => sum + sport.totalProducts,
    0
  );

  const visibleProducts = sports.reduce(
    (sum, sport) => sum + sport.visibleProducts,
    0
  );

  const filteredSports = sports.filter((sport) => {
    const matchesSearch = formatSportName(sport.slug)
      .toLowerCase()
      .includes(search.trim().toLowerCase());

    const matchesFilter =
      filter === "all" ||
      (filter === "active" && sport.isActive) ||
      (filter === "inactive" && !sport.isActive);

    return matchesSearch && matchesFilter;
  });

  return (
    <div className="si-admin-stack">

      <div className="si-admin-page-head">
        <div>
          <span className="si-kicker">
            Catalogue Management
          </span>

          <h1>Sports Management</h1>

          <p>
            Manage sport availability and monitor
            product visibility across the storefront.
          </p>
        </div>

        <button
          type="button"
          className="si-btn si-btn-outline si-btn-sm"
          disabled={loading || updating !== null}
          onClick={() => loadSports()}
        >
          <RefreshCw size={15} />
          {loading ? "Loading..." : "Refresh Data"}
        </button>
      </div>

      {error && (
        <div className="si-form-error" role="alert">
          {error}
        </div>
      )}

      {message && (
        <div
          className="si-card si-admin-panel"
          role="status"
        >
          {message}
        </div>
      )}

      <div className="si-admin-kpis">

        {[
          ["Total Sports", sports.length],
          ["Enabled Sports", activeSports],
          ["Disabled Sports", sports.length - activeSports],
          ["Total Products", totalProducts],
          ["Visible Products", visibleProducts],
          ["Hidden Products", totalProducts - visibleProducts]
        ].map(([label, value]) => (
          <div
            key={label}
            className="si-card si-admin-kpi"
          >
            <Trophy size={19} />
            <span>{label}</span>
            <strong>{loading ? "..." : value}</strong>
          </div>
        ))}

      </div>

      <section className="si-card si-admin-panel">

        <div className="si-admin-panel-head">
          <h2>Sports Catalogue</h2>

          <Link
            to="/admin/products"
            className="si-btn si-btn-outline si-btn-sm"
          >
            Manage Products
          </Link>
        </div>

        <div
          className="si-admin-row-actions"
          style={{
            marginBottom: 16,
            display: "flex",
            flexWrap: "wrap",
            gap: 12
          }}
        >
          <input
            className="si-admin-select"
            placeholder="Search sports..."
            aria-label="Search sports"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />

          <select
            className="si-admin-select"
            value={filter}
            aria-label="Filter sport availability"
            onChange={(e) => setFilter(e.target.value)}
          >
            <option value="all">All Sports</option>
            <option value="active">Enabled</option>
            <option value="inactive">Disabled</option>
          </select>
        </div>

        <div className="si-table-wrap">
          <table className="si-admin-table tabular-nums">
            <thead>
              <tr>
                <th>Sport</th>
                <th>Total Products</th>
                <th>Active Products</th>
                <th>Inactive Products</th>
                <th>Visible Products</th>
                <th>Sport Status</th>
                <th>Action</th>
              </tr>
            </thead>

            <tbody>
              {filteredSports.map((sport) => (
                <tr key={sport.slug}>

                  <td>
                    <strong>
                      {formatSportName(sport.slug)}
                    </strong>
                  </td>

                  <td>{sport.totalProducts}</td>
                  <td>{sport.activeProducts}</td>
                  <td>{sport.inactiveProducts}</td>
                  <td>{sport.visibleProducts}</td>

                  <td>
                    <span
                      style={{
                        color: sport.isActive
                          ? "#16a34a"
                          : "#ef4444",
                        fontWeight: 600
                      }}
                    >
                      {sport.isActive
                        ? "Enabled"
                        : "Disabled"}
                    </span>
                  </td>

                  <td>
                    <button
                      type="button"
                      className="si-btn si-btn-outline si-btn-sm"
                      disabled={
                        updating !== null || loading
                      }
                      onClick={() => toggleSport(sport)}
                    >
                      {updating === sport.slug
                        ? "Updating..."
                        : sport.isActive
                          ? "Disable"
                          : "Enable"}
                    </button>
                  </td>

                </tr>
              ))}

              {filteredSports.length === 0 && (
                <tr>
                  <td
                    colSpan={7}
                    className="si-admin-empty"
                  >
                    {loading
                      ? "Loading sports..."
                      : error
                        ? "Unable to load sports."
                        : "No matching sports found."}
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        <p
          style={{
            marginTop: 16,
            fontSize: 13,
            color: "var(--ink-secondary)"
          }}
        >
          Disabling a sport hides its products from
          the public catalogue without changing their
          individual availability settings.
        </p>

      </section>
    </div>
  );
}
