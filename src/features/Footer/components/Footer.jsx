import { Link } from "react-router-dom";
import { BRAND } from "../../../constants/brand";
import { ALL_SPORTS } from "../../Sports";
import "../styles/footer.css";

const CURRENT_YEAR = new Date().getFullYear();

export function Footer() {
  const firstColumnSports = ALL_SPORTS.slice(0, 8);
  const secondColumnSports = ALL_SPORTS.slice(8);

  return (
    <footer className="si-footer">
      <div className="tricolour-bar" aria-hidden="true" />
      <div className="si-container si-footer-grid">
        <div className="si-footer-brand">
          <strong className="font-display">SPORTIFY INDIA</strong>
          <p>{BRAND.tagline}</p>
          <p className="si-footer-note">
            Custom 3D athletic teamwear built for Indian clubs, schools, colleges, and tournament squads across 15 sports.
          </p>
          <div className="si-footer-lang">
            <span>Languages:</span>
            {BRAND.supportedLanguages.map((lang) => (
              <span key={lang.code} className={lang.active ? "active" : ""}>
                {lang.label}
              </span>
            ))}
          </div>
        </div>

        <div className="si-footer-col">
          <h3>Sports (1–8)</h3>
          <ul>
            {firstColumnSports.map((sport) => (
              <li key={sport.id}>
                <Link to={`/sports/${sport.slug}`}>{sport.name}</Link>
              </li>
            ))}
          </ul>
        </div>

        <div className="si-footer-col">
          <h3>Sports (9–15)</h3>
          <ul>
            {secondColumnSports.map((sport) => (
              <li key={sport.id}>
                <Link to={`/sports/${sport.slug}`}>{sport.name}</Link>
              </li>
            ))}
            <li>
              <Link to="/sports">View All 15 Sports →</Link>
            </li>
          </ul>
        </div>

        <div className="si-footer-col">
          <h3>Platform & Help</h3>
          <ul>
            <li><Link to="/customize/cricket">3D Customizer Studio</Link></li>
            <li><Link to="/products">All Apparel Catalog</Link></li>
            <li><Link to="/how-it-works">How It Works</Link></li>
            <li><Link to="/size-guide">Size Guide (cm)</Link></li>
            <li><Link to="/contact">Bulk Team Enquiry</Link></li>
            <li><Link to="/faq">Frequently Asked Questions</Link></li>
          </ul>
        </div>

        <div className="si-footer-col">
          <h3>Company & Policies</h3>
          <ul>
            <li><Link to="/about">About Sportify India</Link></li>
            <li><Link to="/shipping-returns">Shipping & Returns</Link></li>
            <li><Link to="/privacy">Privacy Policy</Link></li>
            <li><Link to="/terms">Terms & Conditions</Link></li>
            <li><Link to="/admin/login">Admin Portal</Link></li>
            <li><span>{BRAND.supportEmail}</span></li>
            <li><span>{BRAND.supportCity}</span></li>
          </ul>
        </div>
      </div>

      <div className="si-footer-bottom">
        <div className="si-container si-footer-bottom-inner">
          <span>© {CURRENT_YEAR} {BRAND.name}. All rights reserved.</span>
          <span>INR (₹) · Proudly Styled in Saffron, White & India Green</span>
        </div>
      </div>
    </footer>
  );
}
