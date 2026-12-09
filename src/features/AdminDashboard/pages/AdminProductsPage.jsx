import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { Package, Plus, Search } from "lucide-react";
import { formatINR } from "../../../utils/formatters";
import { ALL_SPORTS } from "../../Sports";
import { useAdminData } from "../context/AdminDataContext";

export function AdminProductsPage() {
  const { managedProducts, saveProductDraft } = useAdminData();
  const [search, setSearch] = useState("");
  const [sportFilter, setSportFilter] = useState("All");
  const [showCreate, setShowCreate] = useState(false);

  const [draft, setDraft] = useState({
    name: "",
    sportSlug: "cricket",
    garmentType: "jersey",
    garmentLabel: "Match Jersey",
    price: 1199,
    description: ""
  });

  const filtered = useMemo(() => {
    return managedProducts.filter((p) => {
      const matchSport = sportFilter === "All" || p.sportSlug === sportFilter;
      const matchSearch = `${p.name} ${p.sportName} ${p.garmentLabel}`
        .toLowerCase()
        .includes(search.toLowerCase());
      return matchSport && matchSearch;
    });
  }, [managedProducts, search, sportFilter]);

  const handleCreate = async (event) => {
    event.preventDefault();
    const sportObj = ALL_SPORTS.find((s) => s.slug === draft.sportSlug) || ALL_SPORTS[0];
    await saveProductDraft({
      id: `${draft.sportSlug}-${Date.now()}`,
      name: draft.name.trim(),
      sportName: sportObj.name,
      sportSlug: sportObj.slug,
      garmentType: draft.garmentType,
      garmentLabel: draft.garmentLabel,
      price: Number(draft.price) || 999,
      description: draft.description.trim() || `${sportObj.name} custom teamwear kit.`,
      colour: "#06038D",
      secondary: "#FF671F",
      pattern: "diagonal",
      active: true
    });
    setDraft({
      name: "",
      sportSlug: "cricket",
      garmentType: "jersey",
      garmentLabel: "Match Jersey",
      price: 1199,
      description: ""
    });
    setShowCreate(false);
  };

  return (
    <div className="si-admin-stack">
      <div className="si-admin-page-head">
        <div>
          <span className="si-kicker">Catalog Administration</span>
          <h1>Products &amp; Kits ({filtered.length})</h1>
          <p>
            Displaying all modular catalog SKUs across 15 sports. Creating or toggling items checks{" "}
            <code>POST /api/admin/products</code> and saves browser preview overrides when
            MySQL CRUD isn't wired yet.
          </p>
        </div>
        <button
          type="button"
          className="si-btn si-btn-primary si-btn-sm"
          onClick={() => setShowCreate((prev) => !prev)}
        >
          <Plus size={15} />
          {showCreate ? "Close Form" : "Add Product Draft"}
        </button>
      </div>

      {showCreate && (
        <form className="si-card si-admin-panel si-admin-form-grid" onSubmit={handleCreate}>
          <h2>New Product Draft (Preview Mode)</h2>
          <div className="si-admin-form-grid-2">
            <label>
              Product Name
              <input
                type="text"
                value={draft.name}
                onChange={(e) => setDraft({ ...draft, name: e.target.value })}
                placeholder="e.g. Mumbai Premier Match Jersey"
                required
              />
            </label>
            <label>
              Sport Category
              <select
                value={draft.sportSlug}
                onChange={(e) => setDraft({ ...draft, sportSlug: e.target.value })}
              >
                {ALL_SPORTS.map((s) => (
                  <option key={s.slug} value={s.slug}>
                    {s.name}
                  </option>
                ))}
              </select>
            </label>
            <label>
              Garment Archetype
              <select
                value={draft.garmentType}
                onChange={(e) => setDraft({ ...draft, garmentType: e.target.value })}
              >
                <option value="jersey">Jersey</option>
                <option value="polo">Polo</option>
                <option value="singlet">Singlet / Vest</option>
                <option value="shorts">Shorts</option>
                <option value="trousers">Trousers</option>
                <option value="skirt">Pleated Skirt</option>
                <option value="swimsuit">Swimsuit</option>
                <option value="jammers">Swim Jammers</option>
                <option value="tracksuit">Tracksuit</option>
              </select>
            </label>
            <label>
              Price (INR ₹)
              <input
                type="number"
                min={299}
                max={25000}
                value={draft.price}
                onChange={(e) => setDraft({ ...draft, price: Number(e.target.value) })}
                required
              />
            </label>
          </div>
          <label>
            Description
            <input
              type="text"
              value={draft.description}
              onChange={(e) => setDraft({ ...draft, description: e.target.value })}
              placeholder="Breathable micro-dry athletic garment..."
            />
          </label>
          <div>
            <button type="submit" className="si-btn si-btn-primary si-btn-sm">
              Save Product Draft
            </button>
          </div>
        </form>
      )}

      <section className="si-card si-admin-panel">
        <div className="si-admin-controls" style={{ marginBottom: 16 }}>
          <div className="si-input-icon" style={{ flex: 1, minWidth: 220 }}>
            <Search size={14} />
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search SKU name, sport, or garment type..."
            />
          </div>
          <select value={sportFilter} onChange={(e) => setSportFilter(e.target.value)}>
            <option value="All">All 15 Sports</option>
            {ALL_SPORTS.map((s) => (
              <option key={s.slug} value={s.slug}>
                {s.name}
              </option>
            ))}
          </select>
        </div>

        <div className="si-table-wrap">
          <table className="si-admin-table tabular-nums">
            <thead>
              <tr>
                <th>Product</th>
                <th>Sport</th>
                <th>Garment</th>
                <th>Price (INR)</th>
                <th>Source</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((product) => (
                <tr key={product.id}>
                  <td>
                    <strong>{product.name}</strong>
                    <small className="si-mono">{product.id}</small>
                  </td>
                  <td>{product.sportName}</td>
                  <td>{product.garmentLabel || product.garmentType}</td>
                  <td>
                    <strong>{formatINR(product.price)}</strong>
                  </td>
                  <td>{product.source || "Catalog"}</td>
                  <td>{product.active === false ? "Disabled" : "Active"}</td>
                  <td>
                    <div className="si-admin-row-actions">
                      <button
                        type="button"
                        className="si-btn si-btn-outline si-btn-sm"
                        onClick={() =>
                          saveProductDraft({
                            ...product,
                            active: product.active === false
                          })
                        }
                      >
                        {product.active === false ? "Enable" : "Disable"}
                      </button>
                      <Link
                        to={`/customize/${product.sportSlug}/${product.id}`}
                        className="si-btn si-btn-ghost si-btn-sm"
                      >
                        <Package size={13} />
                        3D
                      </Link>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
