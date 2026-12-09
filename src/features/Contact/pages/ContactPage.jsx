import { useState } from "react";
import { useSearchParams } from "react-router-dom";
import { Mail, MapPin, Send, Users } from "lucide-react";
import { Breadcrumbs } from "../../Navigation";
import { ALL_SPORTS } from "../../Sports";
import { BRAND } from "../../../constants/brand";
import { useToast, useUserLibrary } from "../../../hooks";
import { isValidIndianMobile } from "../../../utils/validators";
import "../styles/contact.css";

export function ContactPage() {
  const [searchParams] = useSearchParams();
  const orderIdParam = searchParams.get("orderId") || "";
  const { addBulkEnquiry } = useUserLibrary();
  const { showToast } = useToast();
  const [form, setForm] = useState({
    name: "",
    organization: "",
    phone: "",
    email: "",
    sport: "Cricket",
    quantity: orderIdParam ? "1" : "20",
    notes: orderIdParam ? `Support request regarding Order #${orderIdParam}: ` : ""
  });
  const [error, setError] = useState("");
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = (event) => {
    event.preventDefault();
    setError("");
    if (!form.name.trim() || !form.email.trim()) {
      setError("Please enter your name and email address.");
      return;
    }
    if (!isValidIndianMobile(form.phone)) {
      setError("Please enter a valid 10-digit Indian mobile number starting with 6–9.");
      return;
    }
    addBulkEnquiry(form);
    setSubmitted(true);
    showToast("Bulk team enquiry saved to your local dashboard records.", "success");
    setForm({
      name: "",
      organization: "",
      phone: "",
      email: "",
      sport: "Cricket",
      quantity: "20",
      notes: ""
    });
  };

  return (
    <div className="si-contact-page">
      <div className="si-container">
        <Breadcrumbs items={[{ label: "Contact & Bulk Team Orders" }]} />

        <div className="si-page-head">
          <span className="si-kicker">Team & Academy Desk</span>
          <h1>Contact Sportify India & Bulk Team Enquiry</h1>
          <p>
            Planning custom kits for a school, college, club, or corporate tournament? Submit your
            team requirements below.
          </p>
        </div>

        <div className="si-contact-grid">
          <form className="si-card si-contact-form" onSubmit={handleSubmit}>
            <h2>Bulk Team & Custom Order Enquiry</h2>
            <p className="si-local-notice">
              Note: Without a dedicated backend enquiry endpoint, submitted enquiries are saved in
              your browser's local storage and visible under your Account Dashboard.
            </p>

            {error && <div className="si-form-error">{error}</div>}
            {submitted && (
              <div className="si-form-success">
                Enquiry recorded locally! You can review it anytime in your Account Dashboard.
              </div>
            )}

            <div className="si-form-row">
              <label>
                Full Name *
                <input
                  type="text"
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  placeholder="e.g. Karthik Subramanian"
                  required
                />
              </label>
              <label>
                Team / School / Club Name
                <input
                  type="text"
                  value={form.organization}
                  onChange={(e) => setForm({ ...form, organization: e.target.value })}
                  placeholder="e.g. Chennai Strikers Academy"
                />
              </label>
            </div>

            <div className="si-form-row">
              <label>
                Indian Mobile (10 digits) *
                <input
                  type="tel"
                  value={form.phone}
                  onChange={(e) => setForm({ ...form, phone: e.target.value })}
                  placeholder="9876543210"
                  maxLength={10}
                  required
                />
              </label>
              <label>
                Email Address *
                <input
                  type="email"
                  value={form.email}
                  onChange={(e) => setForm({ ...form, email: e.target.value })}
                  placeholder="coach@academy.in"
                  required
                />
              </label>
            </div>

            <div className="si-form-row">
              <label>
                Primary Sport
                <select
                  value={form.sport}
                  onChange={(e) => setForm({ ...form, sport: e.target.value })}
                >
                  {ALL_SPORTS.map((sport) => (
                    <option key={sport.id} value={sport.name}>
                      {sport.name}
                    </option>
                  ))}
                  <option value="Multi-Sport Institution">Multi-Sport Institution</option>
                </select>
              </label>
              <label>
                Estimated Kit Quantity
                <input
                  type="number"
                  min="5"
                  max="2000"
                  value={form.quantity}
                  onChange={(e) => setForm({ ...form, quantity: e.target.value })}
                />
              </label>
            </div>

            <label>
              Kit Notes (Garments, Colours, Printing, Target Date)
              <textarea
                rows={4}
                value={form.notes}
                onChange={(e) => setForm({ ...form, notes: e.target.value })}
                placeholder="Tell us your garment types, sizes, sponsor logos, or tournament schedule..."
              />
            </label>

            <button type="submit" className="si-btn si-btn-primary">
              <Send size={15} />
              Submit Bulk Team Enquiry
            </button>
          </form>

          <aside className="si-contact-aside">
            <div className="si-card si-contact-info-card">
              <Mail size={20} />
              <h3>Direct Support</h3>
              <p>{BRAND.supportEmail}</p>
            </div>
            <div className="si-card si-contact-info-card">
              <MapPin size={20} />
              <h3>Operations Base</h3>
              <p>{BRAND.supportCity} · Pan-India PIN Code Delivery</p>
            </div>
            <div className="si-card si-contact-info-card">
              <Users size={20} />
              <h3>Multi-Sport Squads</h3>
              <p>
                Combine Cricket, Kabaddi, Athletics, Football, and more in one institutional roster.
              </p>
            </div>
          </aside>
        </div>
      </div>
    </div>
  );
}
