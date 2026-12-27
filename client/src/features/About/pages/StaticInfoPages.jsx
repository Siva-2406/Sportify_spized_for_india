import { useState } from "react";
import { Ruler } from "lucide-react";
import { Breadcrumbs } from "../../Navigation";
import {
  CATEGORY_SIZE_CHARTS,
  MEASURE_TIPS,
  convertMeasurementCell
} from "../../../constants/sizeCharts";
import { BRAND } from "../../../constants/brand";
import "../styles/pages.css";

const FAQS = [
  {
    q: "Which sports can I customize on DISEK?",
    a: "We offer 15 dedicated sport divisions: Cricket, Kabaddi, Kho-Kho, Badminton, Football, Archery, Boxing, Athletics, Hockey, Volleyball, Chess, Swimming, Basketball, Handball, and Tennis."
  },
  {
    q: "Are the 3D garments in the studio final production CAD files?",
    a: "The studio renders interactive procedural 3D garment prototypes with live UV textures so you can approve colours, patterns, text, and logos. Each sport module also exposes a glbUrl slot for direct GLB model replacement."
  },
  {
    q: "How are my Saved Designs and Wishlist stored?",
    a: "User accounts and placed orders are stored via our backend API. Saved 3D designs, Wishlist items, Saved Addresses, and Bulk Enquiries are currently stored in your browser's local storage and clearly marked as local drafts."
  },
  {
    q: "Can I order a full squad with different player names and sizes?",
    a: "Yes. Inside the 3D Customizer Studio, use the Team Roster option to enter multiple players with individual sizes, names, and jersey numbers before adding to your cart."
  },
  {
    q: "What file formats work for team crest or sponsor logo uploads?",
    a: "Upload transparent PNG, JPG, or WebP files (up to 4 MB recommended). You can place logos on the left chest, center chest, back, or sleeves."
  }
];

export function FaqPage() {
  return (
    <div className="si-static-page">
      <div className="si-container">
        <Breadcrumbs items={[{ label: "FAQ" }]} />
        <div className="si-page-head">
          <span className="si-kicker">Help Center</span>
          <h1>Frequently Asked Questions</h1>
          <p>Answers about 3D customization, sizing, team orders, and account storage.</p>
        </div>
        <div className="si-faq-list">
          {FAQS.map((item) => (
            <details key={item.q} className="si-card si-faq-item" open>
              <summary>{item.q}</summary>
              <p>{item.a}</p>
            </details>
          ))}
        </div>
      </div>
    </div>
  );
}

export function SizeGuidePage() {
  const [category, setCategory] = useState("men");
  const [unit, setUnit] = useState("cm");

  const tabs = [
    { id: "men", label: "Men / Gents (XS–4XL)" },
    { id: "women", label: "Women / Ladies (XS–3XL)" },
    { id: "kids", label: "Kids / Junior (2–16Y)" }
  ];

  const charts = CATEGORY_SIZE_CHARTS[category] || CATEGORY_SIZE_CHARTS.men;

  return (
    <div className="si-static-page">
      <div className="si-container">
        <Breadcrumbs items={[{ label: "Size Guide" }]} />
        <div className="si-page-head">
          <span className="si-kicker">Complete Sizing Charts · Men · Women · Kids</span>
          <h1>Sportswear Size Guide</h1>
          <p>
            Exact garment and body measurements across Men (XS–4XL), Women contoured fits (XS–3XL),
            and every Kids &amp; Youth age category (2–3Y through 16Y). Toggle seamlessly between centimetres and inches.
          </p>
        </div>

        {/* Category Tabs + Unit Toggle */}
        <div className="si-size-toolbar">
          <div className="si-tabs-list" role="tablist" aria-label="Sizing category">
            {tabs.map((tab) => (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={category === tab.id}
                className={`si-tab-btn ${category === tab.id ? "active" : ""}`}
                onClick={() => setCategory(tab.id)}
              >
                {tab.label}
              </button>
            ))}
          </div>

          <div
            className="si-theme-segmented"
            role="group"
            aria-label="Measurement unit toggle"
            title="Switch table measurements between centimetres (cm) and inches (in)"
          >
            <button
              type="button"
              className={`si-theme-seg-btn ${unit === "cm" ? "active" : ""}`}
              aria-pressed={unit === "cm"}
              onClick={() => setUnit("cm")}
            >
              cm
            </button>
            <button
              type="button"
              className={`si-theme-seg-btn ${unit === "in" ? "active" : ""}`}
              aria-pressed={unit === "in"}
              onClick={() => setUnit("in")}
            >
              inches
            </button>
          </div>
        </div>

        <div className="si-charts-stack">
          {Object.entries(charts).map(([key, chart]) => (
            <section key={key} className="si-card si-chart-card">
              <div className="si-chart-head">
                <h2>{chart.label} ({unit})</h2>
                {chart.note && <p>{chart.note}</p>}
              </div>
              <div className="si-table-wrap">
                <table className="si-size-table tabular-nums">
                  <thead>
                    <tr>
                      {chart.columns.map((col, i) => (
                        <th key={col}>{i === 0 ? col : `${col} (${unit})`}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {chart.rows.map((row) => (
                      <tr key={row[0]}>
                        {row.map((cell, idx) => (
                          <td key={`${row[0]}-${idx}`}>
                            {idx === 0 ? <strong>{cell}</strong> : convertMeasurementCell(cell, unit)}
                          </td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </section>
          ))}
        </div>

        {/* How to Measure Guide */}
        <section className="si-measure-section">
          <div className="si-page-head" style={{ paddingBottom: 14 }}>
            <span className="si-kicker">Fit Accuracy Tips</span>
            <h2 style={{ margin: 0, display: "inline-flex", alignItems: "center", gap: 8, fontSize: 26 }}>
              <Ruler size={22} /> How to Measure Correctly
            </h2>
          </div>
          <div className="si-measure-grid">
            {MEASURE_TIPS.map((tip) => (
              <article key={tip.title} className="si-card si-measure-card">
                <h3>{tip.title}</h3>
                <p>{tip.detail}</p>
              </article>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}

export function ShippingReturnsPage() {
  return (
    <div className="si-static-page">
      <div className="si-container si-prose-wrap">
        <Breadcrumbs items={[{ label: "Shipping & Returns" }]} />
        <div className="si-page-head">
          <span className="si-kicker">Policies</span>
          <h1>Shipping & Returns Policy</h1>
        </div>
        <div className="si-card si-prose">
          <h2>Standard Shipping</h2>
          <p>
            Orders above ₹{BRAND.freeShippingThreshold.toLocaleString("en-IN")} qualify for free
            standard shipping across all serviceable PIN codes. Standard orders under ₹
            {BRAND.freeShippingThreshold.toLocaleString("en-IN")} carry a flat ₹
            {BRAND.standardShippingFee} delivery charge shown transparently at checkout.
          </p>
          <h2>Custom Printed & Personalized Kits</h2>
          <p>
            Because custom teamwear is printed to order with your chosen colours, player names,
            numbers, and crests, please double-check sizing using our centimetre Size Guide and
            inspect your 3D preview before confirming your order.
          </p>
          <h2>Replacements & Defect Resolution</h2>
          <p>
            If an order arrives with a print error, wrong size delivered versus your order summary,
            or manufacturing defect, contact {BRAND.supportEmail} with your Order ID within 7 days of
            delivery for replacement support.
          </p>
        </div>
      </div>
    </div>
  );
}

export function PrivacyPolicyPage() {
  return (
    <div className="si-static-page">
      <div className="si-container si-prose-wrap">
        <Breadcrumbs items={[{ label: "Privacy Policy" }]} />
        <div className="si-page-head">
          <span className="si-kicker">Legal</span>
          <h1>Privacy Policy</h1>
        </div>
        <div className="si-card si-prose">
          <h2>Information We Collect</h2>
          <p>
            When you create an account or place an order, DISEK stores your name, email
            address, delivery contact details, and order specifications to fulfil and track your
            custom sportswear orders.
          </p>
          <h2>Browser Local Storage</h2>
          <p>
            Draft 3D designs, Wishlist selections, saved checkout addresses, and bulk enquiry drafts
            are saved locally in your browser so you do not lose work between visits. Clearing your
            browser storage removes those local drafts.
          </p>
          <h2>Uploaded Logos</h2>
          <p>
            Logos uploaded into the 3D Customizer Studio are rendered locally inside your browser
            canvas for real-time preview.
          </p>
        </div>
      </div>
    </div>
  );
}

export function TermsPage() {
  return (
    <div className="si-static-page">
      <div className="si-container si-prose-wrap">
        <Breadcrumbs items={[{ label: "Terms & Conditions" }]} />
        <div className="si-page-head">
          <span className="si-kicker">Legal</span>
          <h1>Terms & Conditions</h1>
        </div>
        <div className="si-card si-prose">
          <h2>Custom Artwork Rights</h2>
          <p>
            By uploading team logos, crests, or sponsor graphics in the 3D Studio, you confirm you
            have permission from the club, institution, or rights holder to reproduce that artwork on
            team apparel.
          </p>
          <h2>Pricing & Taxes</h2>
          <p>
            All prices are displayed in Indian Rupees (INR ₹). Optional back name and number printing
            charges are itemized clearly in the customizer and cart before order submission.
          </p>
          <h2>Order Verification</h2>
          <p>
            Orders placed through the platform generate an Order ID tracked in your Account Dashboard
            and Admin Order Management console.
          </p>
        </div>
      </div>
    </div>
  );
}
