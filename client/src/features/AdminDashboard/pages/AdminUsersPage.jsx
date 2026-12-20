import { AdminCustomers } from "../components/AdminCustomers";
import "../styles/admin.css";

export function AdminUsersPage() {
  return (
    <div className="si-admin-stack">
      <div className="si-admin-page-head">
        <div>
          <span className="si-kicker">
            Customer Directory
          </span>
          <h1>Registered Customers</h1>
          <p>
            Manage registered customers and view
            their live order history from MySQL.
          </p>
        </div>
      </div>

      <AdminCustomers />
    </div>
  );
}