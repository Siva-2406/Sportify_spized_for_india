import { useEffect, useMemo, useState } from "react";
import { Package, Search, Pencil, X } from "lucide-react";
import { adminApi } from "../../../services/adminApi";
import { formatINR } from "../../../utils/formatters";
import { useCatalogue } from "../../../hooks";
export function AdminProducts() {
  const { refreshCatalogue } = useCatalogue();
  const [products, setProducts] = useState([]);
  const [search, setSearch] = useState("");
  const [sport, setSport] = useState("All");
  const [garment, setGarment] = useState("All");
  const [availability, setAvailability] = useState("All");

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  const [editing, setEditing] = useState(null);
  const [price, setPrice] = useState("");
  const [isActive, setIsActive] = useState(true);
  const [saving, setSaving] = useState(false);
  const [editError, setEditError] = useState("");

  useEffect(() => {
    const controller = new AbortController();

    adminApi.getProducts(controller.signal)
      .then((data) => {
        if (!controller.signal.aborted) {
          setProducts(data.products || []);
        }
      })
      .catch((err) => {
        if (!controller.signal.aborted) {
          setError(err.message || "Unable to load products.");
        }
      })
      .finally(() => {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      });

    return () => controller.abort();
  }, []);

  const sports = useMemo(
    () => [...new Set(products.map(p => p.sportSlug))].sort(),
    [products]
  );

  const garments = useMemo(
    () => [...new Set(products.map(p => p.garmentType))].sort(),
    [products]
  );

  const filteredProducts = useMemo(() => {
    const keyword = search.trim().toLowerCase();

    return products.filter((p) => {
      return (
        (!keyword ||
          p.name.toLowerCase().includes(keyword) ||
          p.id.toLowerCase().includes(keyword)) &&
        (sport === "All" || p.sportSlug === sport) &&
        (garment === "All" || p.garmentType === garment) &&
        (availability === "All" ||
          p.isActive === (availability === "Active"))
      );
    });
  }, [products, search, sport, garment, availability]);

  function openEditor(product) {
    setEditing(product);
    setPrice(String(product.price));
    setIsActive(product.isActive);
    setEditError("");
    setMessage("");
  }

  async function saveProduct(e) {
    e.preventDefault();

    if (!editing || saving) return;

    const value = Number(price);

    if (
      price.trim() === "" ||
      !Number.isFinite(value) ||
      value < 0 ||
      value > 1000000 ||
      Math.abs(value * 100 - Math.round(value * 100)) > 0.000001
    ) {
      setEditError("Enter a valid product price.");
      return;
    }

    setSaving(true);
    setEditError("");

    try {
      const data = await adminApi.updateProduct(
        editing.id,
        {
          price: value,
          isActive
        }
      );

      setProducts((previous) =>
        previous.map((product) =>
          product.id === editing.id
            ? { ...product, ...data.product }
            : product
        )
      );

      refreshCatalogue();
      setMessage("Product updated successfully.");
      setEditing(null);
    } catch (err) {
      setEditError(
        err.message || "Unable to update product."
      );
    } finally {
      setSaving(false);
    }
  }

  return (
    <section className="si-card si-admin-customers">
      <div className="si-admin-customer-heading">
        <Package size={24} />
        <div>
          <h2>Product Management</h2>
          <p>Manage catalogue pricing and availability</p>
        </div>
      </div>

      <div className="si-admin-product-stats">
        <div>
          <span>Total Products</span>
          <strong>{products.length}</strong>
        </div>

        <div>
          <span>Active Products</span>
          <strong>
            {products.filter(p => p.isActive).length}
          </strong>
        </div>

        <div>
          <span>Inactive Products</span>
          <strong>
            {products.filter(p => !p.isActive).length}
          </strong>
        </div>
      </div>

      <div className="si-admin-product-notice">
        Product prices and availability are managed
        through the live database catalogue.
        Changes are reflected when the catalogue refreshes.
      </div>

      <div className="si-admin-product-controls">
        <div className="si-admin-customer-search">
          <Search size={18} />
          <input
            type="search"
            aria-label="Search products"
            placeholder="Search products..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>

        <select
          aria-label="Filter by sport"
          value={sport}
          onChange={(e) => setSport(e.target.value)}
        >
          <option value="All">All Sports</option>
          {sports.map(s => (
            <option key={s} value={s}>{s}</option>
          ))}
        </select>

        <select
          aria-label="Filter by garment"
          value={garment}
          onChange={(e) => setGarment(e.target.value)}
        >
          <option value="All">All Garments</option>
          {garments.map(g => (
            <option key={g} value={g}>{g}</option>
          ))}
        </select>

        <select
          aria-label="Filter by availability"
          value={availability}
          onChange={(e) => setAvailability(e.target.value)}
        >
          <option value="All">All Statuses</option>
          <option value="Active">Active</option>
          <option value="Inactive">Inactive</option>
        </select>

        <button
          type="button"
          className="si-btn si-btn-outline"
          onClick={() => {
            setSearch("");
            setSport("All");
            setGarment("All");
            setAvailability("All");
          }}
        >
          Reset
        </button>
      </div>

      {loading && <p>Loading products...</p>}
      {error && <p role="alert">{error}</p>}
      {message && <p role="status">{message}</p>}

      {editing && (
        <form
          className="si-admin-product-editor"
          onSubmit={saveProduct}
        >
          <div className="si-admin-customer-heading">
            <div>
              <h3>Edit Product</h3>
              <p>{editing.name}</p>
            </div>

            <button
              type="button"
              className="si-btn si-btn-outline"
              aria-label="Close editor"
              disabled={saving}
              onClick={() => setEditing(null)}
            >
              <X size={18} />
            </button>
          </div>

          <label>
            Base Price (INR)
            <input
              type="number"
              min="0"
              max="1000000"
              step="0.01"
              required
              disabled={saving}
              value={price}
              onChange={(e) => setPrice(e.target.value)}
            />
          </label>

          <label className="si-admin-product-checkbox">
            <input
              type="checkbox"
              checked={isActive}
              disabled={saving}
              onChange={(e) => setIsActive(e.target.checked)}
            />
            Product is active
          </label>

          {editError && <p role="alert">{editError}</p>}

          <button
            type="submit"
            className="si-btn si-btn-primary"
            disabled={saving}
          >
            {saving ? "Saving..." : "Save Changes"}
          </button>
        </form>
      )}

      {!loading && !error && (
        <>
          <p>
            Showing {filteredProducts.length} of
            {" "}{products.length} products
          </p>

          <div className="si-admin-customer-table-wrap">
            <table className="si-admin-customer-table">
              <thead>
                <tr>
                  <th>Product</th>
                  <th>Sport</th>
                  <th>Garment</th>
                  <th>Price</th>
                  <th>Status</th>
                  <th>Action</th>
                </tr>
              </thead>

              <tbody>
                {filteredProducts.map(product => (
                  <tr key={product.id}>
                    <td>
                      <strong>{product.name}</strong>
                      <small>{product.id}</small>
                    </td>

                    <td>{product.sportSlug}</td>
                    <td>{product.garmentType}</td>
                    <td>{formatINR(product.price)}</td>

                    <td>
                      <span className={
                        product.isActive
                          ? "si-product-active"
                          : "si-product-inactive"
                      }>
                        {product.isActive
                          ? "Active"
                          : "Inactive"}
                      </span>
                    </td>

                    <td>
                      <button
                        type="button"
                        className="si-btn si-btn-outline"
                        disabled={saving}
                        onClick={() => openEditor(product)}
                      >
                        <Pencil size={14} /> Edit
                      </button>
                    </td>
                  </tr>
                ))}

                {filteredProducts.length === 0 && (
                  <tr>
                    <td colSpan={6}>
                      No matching products found.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </>
      )}
    </section>
  );
}