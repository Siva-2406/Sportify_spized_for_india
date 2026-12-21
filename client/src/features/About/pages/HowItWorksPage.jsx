import { Link } from "react-router-dom";
import { ArrowRight, Box } from "lucide-react";
import { Breadcrumbs } from "../../Navigation";
import "../styles/pages.css";

const STEPS = [
  {
    num: "01",
    title: "Select Your Sport & Garment",
    body: "Start from any of the 15 sport pages — Cricket, Kabaddi, Kho-Kho, Football, Swimming, Tennis, and more — and choose the exact garment type you need."
  },
  {
    num: "02",
    title: "Pick a Template or Start Blank",
    body: "Load one of 5 editable sport-specific templates (75 total across the platform) or begin from a solid Tricolour base."
  },
  {
    num: "03",
    title: "Customize in Live 3D",
    body: "Adjust torso, sleeve, collar, and side-panel colours, choose from 16 patterns, select performance fabrics, add player names/numbers, and upload PNG/JPG/WebP team logos."
  },
  {
    num: "04",
    title: "Review, Save & Check Out in INR",
    body: "Inspect every 360° angle, download a PNG preview snapshot, add single or team-roster quantities to your cart, and check out with Indian PIN code & mobile validation."
  }
];

export function HowItWorksPage() {
  return (
    <div className="si-static-page">
      <div className="si-container">
        <Breadcrumbs items={[{ label: "How It Works" }]} />

        <div className="si-page-head">
          <span className="si-kicker">3D Customizer Guide</span>
          <h1>How DISEK – Spized for India Works</h1>
          <p>
            Design professional custom teamwear in four guided steps — no graphic design software
            required.
          </p>
        </div>

        <div className="si-how-grid">
          {STEPS.map((step) => (
            <article key={step.num} className="si-card si-how-card">
              <span className="si-step-num tabular-nums">{step.num}</span>
              <h2>{step.title}</h2>
              <p>{step.body}</p>
            </article>
          ))}
        </div>

        <div className="si-cta-strip si-card">
          <div>
            <h2>Ready to design your first kit?</h2>
            <p>Jump straight into the 3D Customizer Studio or compare all 15 sports.</p>
          </div>
          <div className="si-hero-actions">
            <Link to="/customize/cricket" className="si-btn si-btn-primary">
              <Box size={16} />
              Launch 3D Studio
            </Link>
            <Link to="/sports" className="si-btn si-btn-outline">
              Browse 15 Sports
              <ArrowRight size={15} />
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
