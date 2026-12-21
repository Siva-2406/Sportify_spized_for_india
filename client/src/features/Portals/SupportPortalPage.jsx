import { useCallback, useEffect, useState } from "react";
import { Headphones, MessageSquare, Plus, RefreshCw, Send } from "lucide-react";
import { PortalFrame } from "./PortalFrame";
import { portalsApi } from "../../services";
import { useToast } from "../../hooks";
import { EmptyState, ErrorState, Spinner } from "../../components/ui";

const TICKET_STATUS_OPTIONS = ["open", "assigned", "in_progress", "waiting_customer", "escalated", "resolved", "closed"];

export function SupportPortalPage() {
  const { showToast } = useToast();
  const [tab, setTab] = useState("tickets");
  const [statusFilter, setStatusFilter] = useState("");
  const [tickets, setTickets] = useState([]);
  const [selected, setSelected] = useState(null);
  const [replyText, setReplyText] = useState("");
  const [isInternal, setIsInternal] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [newTicket, setNewTicket] = useState({ subject: "", orderId: "", category: "enquiry", priority: "normal", message: "" });

  const loadTickets = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const res = await portalsApi.getTickets(statusFilter);
      setTickets(res.tickets || []);
    } catch (err) {
      setError(err.message || "Unable to load tickets.");
    } finally {
      setLoading(false);
    }
  }, [statusFilter]);

  useEffect(() => {
    loadTickets();
  }, [loadTickets]);

  const openTicket = async (id) => {
    try {
      const res = await portalsApi.getTicketDetail(id);
      setSelected(res);
    } catch (err) {
      showToast(err.message || "Could not open ticket.", "error");
    }
  };

  const handleReply = async (e) => {
    e.preventDefault();
    if (!selected?.ticket?.id || !replyText.trim()) return;
    try {
      await portalsApi.replyToTicket(selected.ticket.id, { message: replyText, isInternal });
      setReplyText("");
      setIsInternal(false);
      await openTicket(selected.ticket.id);
      await loadTickets();
      showToast(isInternal ? "Internal note added." : "Reply sent.", "success");
    } catch (err) {
      showToast(err.message || "Reply failed.", "error");
    }
  };

  const handleStatusChange = async (ticketId, nextStatus) => {
    try {
      await portalsApi.updateTicketStatus(ticketId, { status: nextStatus });
      showToast(`Ticket status updated to ${nextStatus}.`, "success");
      await openTicket(ticketId);
      await loadTickets();
    } catch (err) {
      showToast(err.message || "Could not update status.", "error");
    }
  };

  const handleCreate = async (e) => {
    e.preventDefault();
    try {
      await portalsApi.createTicket(newTicket);
      showToast("Support ticket created.", "success");
      setNewTicket({ subject: "", orderId: "", category: "enquiry", priority: "normal", message: "" });
      setTab("tickets");
      await loadTickets();
    } catch (err) {
      showToast(err.message || "Failed to create ticket.", "error");
    }
  };

  const navItems = [
    { id: "tickets", label: "Tickets Queue", icon: Headphones },
    { id: "new", label: "New Ticket", icon: Plus }
  ];

  return (
    <PortalFrame
      portalName="Customer Support Portal"
      roleLabel="SUPPORT"
      navItems={navItems}
      activeTab={tab}
      onTabChange={setTab}
    >
      {loading ? (
        <Spinner label="Loading support tickets..." />
      ) : error ? (
        <ErrorState message={error} onRetry={loadTickets} />
      ) : tab === "new" ? (
        <form onSubmit={handleCreate} className="si-card" style={{ padding: 24, maxWidth: 560, display: "grid", gap: 14 }}>
          <h2 style={{ margin: 0, fontSize: 18 }}>Create Support Ticket</h2>
          <label className="si-field">
            <span className="si-field-label">Subject *</span>
            <input className="si-input" required value={newTicket.subject} onChange={(e) => setNewTicket({ ...newTicket, subject: e.target.value })} />
          </label>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 10 }}>
            <label className="si-field">
              <span className="si-field-label">Order ID</span>
              <input className="si-input" value={newTicket.orderId} onChange={(e) => setNewTicket({ ...newTicket, orderId: e.target.value })} />
            </label>
            <label className="si-field">
              <span className="si-field-label">Category</span>
              <select className="si-select" value={newTicket.category} onChange={(e) => setNewTicket({ ...newTicket, category: e.target.value })}>
                <option value="enquiry">Enquiry</option>
                <option value="complaint">Complaint</option>
                <option value="payment_issue">Payment Issue</option>
                <option value="cancellation">Cancellation</option>
                <option value="return">Return</option>
                <option value="refund">Refund</option>
              </select>
            </label>
            <label className="si-field">
              <span className="si-field-label">Priority</span>
              <select className="si-select" value={newTicket.priority} onChange={(e) => setNewTicket({ ...newTicket, priority: e.target.value })}>
                <option value="low">Low</option>
                <option value="normal">Normal</option>
                <option value="high">High</option>
                <option value="urgent">Urgent</option>
              </select>
            </label>
          </div>
          <label className="si-field">
            <span className="si-field-label">Message *</span>
            <textarea className="si-textarea" required rows={4} value={newTicket.message} onChange={(e) => setNewTicket({ ...newTicket, message: e.target.value })} />
          </label>
          <button type="submit" className="si-btn si-btn-primary">Create Ticket</button>
        </form>
      ) : (
        <div style={{ display: "grid", gridTemplateColumns: selected ? "minmax(280px, 1fr) minmax(320px, 1.3fr)" : "1fr", gap: 20 }}>
          <section>
            <div style={{ display: "flex", gap: 10, justifyContent: "space-between", alignItems: "center", marginBottom: 14 }}>
              <select className="si-select" style={{ maxWidth: 200 }} value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)}>
                <option value="">All Statuses</option>
                {TICKET_STATUS_OPTIONS.map((s) => <option key={s} value={s}>{s.replace("_", " ")}</option>)}
              </select>
              <button type="button" className="si-btn si-btn-outline si-btn-sm" onClick={loadTickets}>
                <RefreshCw size={14} aria-hidden="true" /> Refresh
              </button>
            </div>
            {!tickets.length ? (
              <EmptyState icon={MessageSquare} title="No tickets in queue" description="Customer enquiries and order support tickets will appear here." />
            ) : (
              <div style={{ display: "grid", gap: 10 }}>
                {tickets.map((t) => (
                  <button
                    key={t.id}
                    type="button"
                    onClick={() => openTicket(t.id)}
                    className="si-card"
                    style={{
                      padding: 14,
                      textAlign: "left",
                      cursor: "pointer",
                      borderColor: selected?.ticket?.id === t.id ? "var(--tricolour-saffron)" : "var(--border-hairline)"
                    }}
                  >
                    <div style={{ display: "flex", justifyContent: "space-between", gap: 8, marginBottom: 4 }}>
                      <strong style={{ fontSize: 13 }}>{t.ticketNumber}</strong>
                      <span className="si-badge">{t.status.replace("_", " ")}</span>
                    </div>
                    <div style={{ fontWeight: 600 }}>{t.subject}</div>
                    <div style={{ fontSize: 12, color: "var(--ink-muted)", marginTop: 4 }}>
                      {t.category} • {t.priority} {t.orderId ? `• ${t.orderId}` : ""}
                    </div>
                  </button>
                ))}
              </div>
            )}
          </section>

          {selected && (
            <section className="si-card" style={{ padding: 20, display: "flex", flexDirection: "column", gap: 14 }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 8, flexWrap: "wrap" }}>
                <div>
                  <h2 style={{ margin: 0, fontSize: 18 }}>{selected.ticket.ticketNumber}: {selected.ticket.subject}</h2>
                  <small style={{ color: "var(--ink-muted)" }}>{selected.ticket.customerName} ({selected.ticket.customerEmail})</small>
                </div>
                <select
                  className="si-select"
                  style={{ maxWidth: 180 }}
                  value={selected.ticket.status}
                  onChange={(e) => handleStatusChange(selected.ticket.id, e.target.value)}
                  aria-label="Update ticket status"
                >
                  {TICKET_STATUS_OPTIONS.map((s) => <option key={s} value={s}>{s.replace("_", " ")}</option>)}
                </select>
              </div>

              <div style={{ display: "grid", gap: 10, maxHeight: 360, overflowY: "auto", padding: 8, background: "var(--bg-subtle)", borderRadius: 8 }}>
                {selected.messages.map((m) => (
                  <div
                    key={m.id}
                    style={{
                      padding: 10,
                      borderRadius: 8,
                      background: m.isInternal ? "rgba(245,158,11,0.14)" : "var(--bg-surface)",
                      border: "1px solid var(--border-hairline)"
                    }}
                  >
                    <div style={{ fontSize: 12, color: "var(--ink-muted)", marginBottom: 4 }}>
                      <strong>{m.senderName || m.senderRole}</strong> ({m.senderRole}){m.isInternal ? " — Internal note" : ""}
                    </div>
                    <div style={{ whiteSpace: "pre-wrap", fontSize: 14 }}>{m.message}</div>
                  </div>
                ))}
              </div>

              <form onSubmit={handleReply} style={{ display: "grid", gap: 10 }}>
                <textarea className="si-textarea" rows={3} placeholder="Write a reply or internal note..." value={replyText} onChange={(e) => setReplyText(e.target.value)} />
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                  <label style={{ display: "inline-flex", alignItems: "center", gap: 6, fontSize: 13 }}>
                    <input type="checkbox" checked={isInternal} onChange={(e) => setIsInternal(e.target.checked)} />
                    Internal note (hidden from customer)
                  </label>
                  <button type="submit" className="si-btn si-btn-primary si-btn-sm">
                    <Send size={14} aria-hidden="true" /> Send
                  </button>
                </div>
              </form>
            </section>
          )}
        </div>
      )}
    </PortalFrame>
  );
}
