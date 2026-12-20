import { AdminProducts } from "../components/AdminProducts";
import "../styles/admin.css";

export function AdminProductsPage() {
  return (
    <div className="si-admin-stack">
      <div className="si-admin-page-head">
        <div>
          <span className="si-kicker">
            Catalogue Management
          </span>
          <h1>Product Management</h1>
          <p>
            View product prices and availability
            from the MySQL catalogue.
          </p>
        </div>
      </div>

      <AdminProducts />
    </div>
  );
}