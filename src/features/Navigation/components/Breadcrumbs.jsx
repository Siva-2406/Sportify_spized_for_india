import { Link } from "react-router-dom";
import { ChevronRight } from "lucide-react";
import "../styles/navigation.css";

export function Breadcrumbs({ items = [] }) {
  if (!items.length) return null;
  return (
    <nav className="si-breadcrumbs" aria-label="Breadcrumb">
      <ol>
        <li>
          <Link to="/">Home</Link>
        </li>
        {items.map((item, idx) => (
          <li key={`${item.label}-${idx}`}>
            <ChevronRight size={13} aria-hidden="true" />
            {item.to ? <Link to={item.to}>{item.label}</Link> : <span>{item.label}</span>}
          </li>
        ))}
      </ol>
    </nav>
  );
}
