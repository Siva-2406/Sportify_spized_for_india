import { useCallback, useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import {
  AlertCircle,
  Bot,
  CheckCircle2,
  Database,
  FileUp,
  HelpCircle,
  MessageSquare,
  Plus,
  RefreshCw,
  Sparkles,
  ThumbsDown,
  ThumbsUp,
  Trash2,
  Users
} from "lucide-react";
import { adminApi } from "../../../services";
import { useToast } from "../../../hooks";
import { ALL_SPORTS } from "../../Sports";
import { formatDateIN } from "../../../utils/formatters";

export function AdminChatbotPage() {
  const { t } = useTranslation();
  const { showToast } = useToast();

  const [overview, setOverview] = useState(null);
  const [knowledge, setKnowledge] = useState(null);
  const [loading, setLoading] = useState(true);
  const [syncing, setSyncing] = useState(false);
  const [error, setError] = useState("");
  const [activeSection, setActiveSection] = useState("knowledge");

  // FAQ form
  const [faqForm, setFaqForm] = useState({
    question: "",
    answer: "",
    sportSlug: ""
  });
  const [faqSaving, setFaqSaving] = useState(false);

  // Document upload form
  const [docForm, setDocForm] = useState({
    title: "",
    filename: "",
    sportSlug: "",
    content: ""
  });
  const [docUploading, setDocUploading] = useState(false);

  const loadAll = useCallback(async (signal) => {
    setLoading(true);
    setError("");
    try {
      const [ov, kn] = await Promise.all([
        adminApi.getChatOverview(signal),
        adminApi.getChatKnowledge(signal)
      ]);
      if (!signal?.aborted) {
        setOverview(ov);
        setKnowledge(kn);
      }
    } catch (err) {
      if (err.name !== "AbortError") {
        setError(err.message || "Unable to load Disek AI chatbot knowledge & analytics.");
      }
    } finally {
      if (!signal?.aborted) setLoading(false);
    }
  }, []);

  useEffect(() => {
    const controller = new AbortController();
    loadAll(controller.signal);
    return () => controller.abort();
  }, [loadAll]);

  const handleSync = async (force = false) => {
    setSyncing(true);
    try {
      const res = await adminApi.syncChatKnowledge(force);
      if (res?.state) setKnowledge(res.state);
      showToast(
        `Knowledge re-indexed (${res?.summary?.totalChunks ?? 0} chunks, version v${res?.summary?.syncVersion ?? 1}).`,
        "success"
      );
      await loadAll();
    } catch (err) {
      showToast(err.message || "Knowledge sync failed.", "error");
    } finally {
      setSyncing(false);
    }
  };

  const handleToggleSource = async (sourceKey, nextEnabled) => {
    try {
      const res = await adminApi.toggleChatSource(sourceKey, nextEnabled);
      if (res?.state) setKnowledge(res.state);
      showToast(res?.message || "Knowledge source updated.", "success");
    } catch (err) {
      showToast(err.message || "Failed to toggle source.", "error");
    }
  };

  const handleCreateFaq = async (e) => {
    e.preventDefault();
    if (faqForm.question.trim().length < 5 || faqForm.answer.trim().length < 10) {
      showToast("Enter a question (min 5 chars) and answer (min 10 chars).", "error");
      return;
    }
    setFaqSaving(true);
    try {
      const res = await adminApi.createChatFaq({
        question: faqForm.question.trim(),
        answer: faqForm.answer.trim(),
        sportSlug: faqForm.sportSlug || null
      });
      if (res?.state) setKnowledge(res.state);
      setFaqForm({ question: "", answer: "", sportSlug: "" });
      showToast("FAQ added and indexed into Disek RAG.", "success");
    } catch (err) {
      showToast(err.message || "Unable to save FAQ.", "error");
    } finally {
      setFaqSaving(false);
    }
  };

  const handleToggleFaq = async (faq) => {
    try {
      const res = await adminApi.updateChatFaq(faq.id, { enabled: !faq.enabled });
      if (res?.state) setKnowledge(res.state);
      showToast(`FAQ ${!faq.enabled ? "enabled" : "disabled"} and re-indexed.`, "info");
    } catch (err) {
      showToast(err.message || "Failed to update FAQ.", "error");
    }
  };

  const handleDeleteFaq = async (id) => {
    try {
      const res = await adminApi.deleteChatFaq(id);
      if (res?.state) setKnowledge(res.state);
      showToast("FAQ removed from RAG knowledge base.", "info");
    } catch (err) {
      showToast(err.message || "Failed to delete FAQ.", "error");
    }
  };

  const handleDocFileRead = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const ext = file.name.split(".").pop()?.toLowerCase() || "";
    if (!["txt", "md", "markdown", "json", "csv"].includes(ext)) {
      showToast("Only .txt, .md, .json, or .csv knowledge files are allowed.", "error");
      return;
    }
    if (file.size > 400000) {
      showToast("File exceeds 400 KB limit.", "error");
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      setDocForm((prev) => ({
        ...prev,
        title: prev.title || file.name.replace(/\.[^.]+$/, ""),
        filename: file.name,
        content: String(reader.result || "")
      }));
    };
    reader.readAsText(file);
  };

  const handleUploadDoc = async (e) => {
    e.preventDefault();
    if (!docForm.title.trim() || docForm.content.trim().length < 20) {
      showToast("Provide a document title and at least 20 characters of content.", "error");
      return;
    }
    setDocUploading(true);
    try {
      const res = await adminApi.uploadChatKnowledgeDoc({
        title: docForm.title.trim(),
        filename: docForm.filename.trim() || `${docForm.title.trim()}.txt`,
        sportSlug: docForm.sportSlug || null,
        content: docForm.content.trim()
      });
      if (res?.state) setKnowledge(res.state);
      setDocForm({ title: "", filename: "", sportSlug: "", content: "" });
      showToast("Document uploaded, chunked, and indexed.", "success");
    } catch (err) {
      showToast(err.message || "Document upload failed.", "error");
    } finally {
      setDocUploading(false);
    }
  };

  const analytics = overview?.analytics || {};

  return (
    <div className="si-admin-stack">
      <div className="si-admin-page-head">
        <div>
          <span className="si-kicker">Ask Disek anything you want · RAG &amp; 3D AI</span>
          <h1>{t("admin.chatbot", { defaultValue: "Disek AI" })} &amp; Knowledge Management</h1>
          <p>
            Manage indexed catalog/sport sources, custom FAQs, uploaded documents, customer enquiries, and feedback.
          </p>
        </div>
        <div className="si-admin-row-actions">
          <button
            type="button"
            className="si-btn si-btn-outline si-btn-sm"
            onClick={() => loadAll()}
            disabled={loading || syncing}
          >
            <RefreshCw size={15} />
            Refresh
          </button>
          <button
            type="button"
            className="si-btn si-btn-primary si-btn-sm"
            onClick={() => handleSync(true)}
            disabled={syncing}
          >
            <Database size={15} />
            {syncing ? "Re-indexing..." : "Re-index Knowledge Base"}
          </button>
        </div>
      </div>

      {error && <div className="si-form-error">{error}</div>}

      {/* Status Notice */}
      <div className="si-admin-info-box" style={{ display: "flex", justifyContent: "space-between", flexWrap: "wrap", gap: 10 }}>
        <div>
          <strong>AI Engine Status:</strong>{" "}
          {analytics.aiConfigured ? (
            <span style={{ color: "var(--tricolour-green)", fontWeight: 700 }}>
              Gemini AI Connected
            </span>
          ) : (
            <span style={{ color: "var(--status-error)", fontWeight: 700 }}>
              GEMINI_API_KEY missing in server environment — chat &amp; 3D AI design will return 503 until configured.
            </span>
          )}
        </div>
        <div className="si-mono">
          Index v{knowledge?.syncVersion || 0} · {knowledge?.totalChunks || 0} chunks · {knowledge?.vectorIndexedChunks || 0} vectors
        </div>
      </div>

      {/* KPI Grid */}
      <div className="si-admin-kpis" style={{ gridTemplateColumns: "repeat(auto-fit, minmax(160px, 1fr))" }}>
        <div className="si-card si-admin-kpi">
          <MessageSquare size={18} />
          <span>Conversations</span>
          <strong className="tabular-nums">{analytics.totalConversations ?? 0}</strong>
        </div>
        <div className="si-card si-admin-kpi">
          <Bot size={18} />
          <span>Total Messages</span>
          <strong className="tabular-nums">{analytics.totalMessages ?? 0}</strong>
        </div>
        <div className="si-card si-admin-kpi">
          <Sparkles size={18} />
          <span>3D AI Designs</span>
          <strong className="tabular-nums">{analytics.totalAiDesigns ?? 0}</strong>
        </div>
        <div className="si-card si-admin-kpi">
          <ThumbsUp size={18} style={{ color: "var(--tricolour-green)" }} />
          <span>Helpful Votes</span>
          <strong className="tabular-nums">{analytics.helpfulCount ?? 0}</strong>
        </div>
        <div className="si-card si-admin-kpi">
          <ThumbsDown size={18} />
          <span>Negative Votes</span>
          <strong className="tabular-nums">{analytics.notHelpfulCount ?? 0}</strong>
        </div>
        <div className="si-card si-admin-kpi">
          <Users size={18} />
          <span>Support Enquiries</span>
          <strong className="tabular-nums">{analytics.enquiryCount ?? 0}</strong>
        </div>
      </div>

      {/* Section Switcher */}
      <div className="si-admin-row-actions">
        {[
          { id: "knowledge", label: "Knowledge & FAQs" },
          { id: "conversations", label: `Conversations (${overview?.conversations?.length || 0})` },
          { id: "enquiries", label: `Enquiries (${overview?.supportEnquiries?.length || 0})` },
          { id: "feedback", label: `Feedback & Unanswered (${(overview?.feedback?.length || 0) + (overview?.unansweredQueries?.length || 0)})` },
          { id: "logs", label: `Sync Logs (${knowledge?.indexingLogs?.length || 0})` }
        ].map((tab) => (
          <button
            key={tab.id}
            type="button"
            className={`si-btn si-btn-sm ${activeSection === tab.id ? "si-btn-primary" : "si-btn-outline"}`}
            onClick={() => setActiveSection(tab.id)}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {activeSection === "knowledge" && (
        <>
          <div className="si-admin-two-col">
            {/* Indexed Sources */}
            <section className="si-card si-admin-panel">
              <div className="si-admin-panel-head">
                <div>
                  <h2>Indexed Knowledge Sources</h2>
                  <p>Toggle live catalog, sport configs, policies, FAQs, and uploaded docs.</p>
                </div>
              </div>
              <div className="si-admin-mini-list">
                {(Array.isArray(knowledge?.sources) ? knowledge.sources : []).map((src) => (
                  <div key={src.key} className="si-admin-setting-row">
                    <div>
                      <strong>{src.label}</strong>
                      <small>
                        {src.docCount || 0} docs · {src.enabled ? "Included in live RAG index" : "Excluded from RAG"}
                      </small>
                    </div>
                    <button
                      type="button"
                      className={`si-btn si-btn-sm ${src.enabled ? "si-btn-green" : "si-btn-outline"}`}
                      onClick={() => handleToggleSource(src.key, !src.enabled)}
                    >
                      {src.enabled ? "Enabled" : "Disabled"}
                    </button>
                  </div>
                ))}
              </div>
            </section>

            {/* Add FAQ */}
            <section className="si-card si-admin-panel">
              <div className="si-admin-panel-head">
                <div>
                  <h2>
                    <HelpCircle size={17} style={{ verticalAlign: "text-bottom", marginRight: 6 }} />
                    Add Custom FAQ
                  </h2>
                  <p>Immediately chunked and indexed into Disek&apos;s retrieval store.</p>
                </div>
              </div>
              <form className="si-admin-form-grid" onSubmit={handleCreateFaq}>
                <label>
                  Question
                  <input
                    type="text"
                    placeholder="e.g., What is the minimum quantity for custom college kits?"
                    value={faqForm.question}
                    onChange={(e) => setFaqForm((f) => ({ ...f, question: e.target.value }))}
                  />
                </label>
                <label>
                  Sport Scope (Optional)
                  <select
                    value={faqForm.sportSlug}
                    onChange={(e) => setFaqForm((f) => ({ ...f, sportSlug: e.target.value }))}
                  >
                    <option value="">General / All 15 Sports</option>
                    {ALL_SPORTS.map((s) => (
                      <option key={s.slug} value={s.slug}>
                        {s.name}
                      </option>
                    ))}
                  </select>
                </label>
                <label>
                  Verified Answer
                  <textarea
                    rows={3}
                    style={{
                      padding: "9px 10px",
                      borderRadius: "var(--radius-sm)",
                      border: "1px solid var(--border-strong)",
                      background: "var(--bg-surface)",
                      color: "var(--ink-primary)",
                      fontSize: 13
                    }}
                    placeholder="Enter accurate policy, sizing, delivery, or sport details..."
                    value={faqForm.answer}
                    onChange={(e) => setFaqForm((f) => ({ ...f, answer: e.target.value }))}
                  />
                </label>
                <button type="submit" className="si-btn si-btn-primary si-btn-sm" disabled={faqSaving}>
                  <Plus size={15} />
                  {faqSaving ? "Saving & Indexing..." : "Save FAQ"}
                </button>
              </form>
            </section>
          </div>

          {/* FAQ List */}
          <section className="si-card si-admin-panel">
            <div className="si-admin-panel-head">
              <div>
                <h2>Custom FAQ Entries ({knowledge?.faqs?.length || 0})</h2>
                <p>Enable, disable, or delete curated customer support answers.</p>
              </div>
            </div>
            <div className="si-admin-mini-list">
              {(knowledge?.faqs || []).map((faq) => (
                <div key={faq.id} className="si-admin-mini-row">
                  <div>
                    <strong>{faq.question}</strong>
                    <small>{faq.answer}</small>
                    <small>
                      Scope: {faq.sportSlug || "All Sports"} · Updated {formatDateIN(faq.updatedAt)}
                    </small>
                  </div>
                  <div className="si-admin-row-actions">
                    <button
                      type="button"
                      className={`si-btn si-btn-sm ${faq.enabled ? "si-btn-green" : "si-btn-outline"}`}
                      onClick={() => handleToggleFaq(faq)}
                    >
                      {faq.enabled ? "Active" : "Paused"}
                    </button>
                    <button
                      type="button"
                      className="si-btn si-btn-outline si-btn-sm"
                      onClick={() => handleDeleteFaq(faq.id)}
                    >
                      <Trash2 size={13} />
                      Delete
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </section>

          {/* Upload Knowledge Document */}
          <section className="si-card si-admin-panel">
            <div className="si-admin-panel-head">
              <div>
                <h2>
                  <FileUp size={17} style={{ verticalAlign: "text-bottom", marginRight: 6 }} />
                  Upload Knowledge Document (.txt, .md, .json, .csv)
                </h2>
                <p>Add size guides, club brochures, or policy sheets for Disek retrieval.</p>
              </div>
            </div>
            <form className="si-admin-form-grid" onSubmit={handleUploadDoc}>
              <div className="si-admin-form-grid-2">
                <label>
                  Document Title
                  <input
                    type="text"
                    placeholder="e.g., Monsoon Tournament Delivery SLA"
                    value={docForm.title}
                    onChange={(e) => setDocForm((d) => ({ ...d, title: e.target.value }))}
                  />
                </label>
                <label>
                  Load From File (Optional)
                  <input type="file" accept=".txt,.md,.json,.csv" onChange={handleDocFileRead} />
                </label>
              </div>
              <label>
                Document Content
                <textarea
                  rows={4}
                  style={{
                    padding: "9px 10px",
                    borderRadius: "var(--radius-sm)",
                    border: "1px solid var(--border-strong)",
                    background: "var(--bg-surface)",
                    color: "var(--ink-primary)",
                    fontSize: 13
                  }}
                  placeholder="Paste text, Markdown, CSV, or JSON policy content (min 20 chars)..."
                  value={docForm.content}
                  onChange={(e) => setDocForm((d) => ({ ...d, content: e.target.value }))}
                />
              </label>
              <button type="submit" className="si-btn si-btn-primary si-btn-sm" disabled={docUploading}>
                <FileUp size={15} />
                {docUploading ? "Uploading & Indexing..." : "Upload & Index Document"}
              </button>
            </form>

            {(knowledge?.uploadedDocs || []).length > 0 && (
              <div className="si-admin-mini-list" style={{ marginTop: 16 }}>
                {knowledge.uploadedDocs.map((doc) => (
                  <div key={doc.id} className="si-admin-mini-row">
                    <div>
                      <strong>{doc.title}</strong>
                      <small>
                        {doc.filename} · Uploaded {formatDateIN(doc.uploadedAt)}
                      </small>
                      {doc.preview && <small>{doc.preview}…</small>}
                    </div>
                    <CheckCircle2 size={16} style={{ color: "var(--tricolour-green)" }} />
                  </div>
                ))}
              </div>
            )}
          </section>
        </>
      )}

      {activeSection === "conversations" && (
        <section className="si-card si-admin-panel">
          <div className="si-admin-panel-head">
            <div>
              <h2>Recent Disek Conversations</h2>
              <p>Latest customer &amp; visitor sessions stored on the server.</p>
            </div>
          </div>
          <div className="si-table-wrap">
            <table className="si-admin-table">
              <thead>
                <tr>
                  <th>Conversation</th>
                  <th>Language</th>
                  <th>Identity</th>
                  <th>Messages</th>
                  <th>Last Activity</th>
                </tr>
              </thead>
              <tbody>
                {(overview?.conversations || []).map((c) => (
                  <tr key={c.id}>
                    <td>
                      <strong>{c.title}</strong>
                      <small className="si-mono">{c.id}</small>
                    </td>
                    <td>{String(c.language || "en").toUpperCase()}</td>
                    <td>{c.isAuthenticatedUser ? "Signed-In User" : "Guest Session"}</td>
                    <td className="tabular-nums">{c.messageCount}</td>
                    <td>{formatDateIN(c.updatedAt)}</td>
                  </tr>
                ))}
                {(overview?.conversations || []).length === 0 && (
                  <tr>
                    <td colSpan={5} className="si-admin-empty">
                      No chat sessions recorded in this server session yet.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </section>
      )}

      {activeSection === "enquiries" && (
        <section className="si-card si-admin-panel">
          <div className="si-admin-panel-head">
            <div>
              <h2>Human Support &amp; Bulk Team Enquiries</h2>
              <p>Escalations submitted from Ask Disek anything you want.</p>
            </div>
          </div>
          <div className="si-admin-mini-list">
            {(overview?.supportEnquiries || []).map((enq) => (
              <div key={enq.id} className="si-admin-mini-row">
                <div>
                  <strong>
                    {enq.id} · {enq.name} ({enq.email})
                  </strong>
                  <small>
                    Sport: {enq.sport} {enq.phone ? `· Phone: ${enq.phone}` : ""}
                  </small>
                  <small>{enq.summary}</small>
                </div>
                <small>{formatDateIN(enq.createdAt)}</small>
              </div>
            ))}
            {(overview?.supportEnquiries || []).length === 0 && (
              <p className="si-admin-empty">No human support escalations submitted yet.</p>
            )}
          </div>
        </section>
      )}

      {activeSection === "feedback" && (
        <div className="si-admin-two-col">
          <section className="si-card si-admin-panel">
            <div className="si-admin-panel-head">
              <div>
                <h2>Response Feedback ({overview?.feedback?.length || 0})</h2>
                <p>Thumbs up / thumbs down ratings from chat users.</p>
              </div>
            </div>
            <div className="si-admin-mini-list">
              {(overview?.feedback || []).map((fb) => (
                <div key={fb.id} className="si-admin-mini-row">
                  <div>
                    <strong>{fb.helpful ? "Helpful 👍" : "Not Helpful 👎"}</strong>
                    {fb.questionPreview && <small>Q: {fb.questionPreview}</small>}
                    {fb.reason && <small>Reason: {fb.reason}</small>}
                  </div>
                  <small>{formatDateIN(fb.createdAt)}</small>
                </div>
              ))}
              {(overview?.feedback || []).length === 0 && (
                <p className="si-admin-empty">No user feedback votes yet.</p>
              )}
            </div>
          </section>

          <section className="si-card si-admin-panel">
            <div className="si-admin-panel-head">
              <div>
                <h2>Low-Confidence &amp; Failed Queries</h2>
                <p>Queries with zero retrieved RAG matches or model errors.</p>
              </div>
            </div>
            <div className="si-admin-mini-list">
              {(overview?.unansweredQueries || []).map((uq) => (
                <div key={uq.id} className="si-admin-mini-row">
                  <div>
                    <strong>{uq.question}</strong>
                    <small>Lang: {uq.language} · Low RAG confidence</small>
                  </div>
                  <small>{formatDateIN(uq.createdAt)}</small>
                </div>
              ))}
              {(overview?.failedResponses || []).map((f) => (
                <div key={f.id} className="si-admin-mini-row">
                  <div>
                    <strong style={{ color: "var(--status-error)" }}>
                      <AlertCircle size={13} style={{ verticalAlign: "text-bottom", marginRight: 4 }} />
                      {f.question}
                    </strong>
                    <small>{f.error}</small>
                  </div>
                  <small>{formatDateIN(f.createdAt)}</small>
                </div>
              ))}
              {(overview?.unansweredQueries || []).length === 0 &&
                (overview?.failedResponses || []).length === 0 && (
                  <p className="si-admin-empty">No unanswered or failed queries logged.</p>
                )}
            </div>
          </section>
        </div>
      )}

      {activeSection === "logs" && (
        <section className="si-card si-admin-panel">
          <div className="si-admin-panel-head">
            <div>
              <h2>Knowledge Indexing Logs</h2>
              <p>Startup, scheduled 30-min, and admin-triggered sync records with SHA-256 diff counts.</p>
            </div>
          </div>
          <div className="si-table-wrap">
            <table className="si-admin-table">
              <thead>
                <tr>
                  <th>Version</th>
                  <th>Reason</th>
                  <th>Chunks</th>
                  <th>Embedded</th>
                  <th>Skipped Duplicates</th>
                  <th>Timestamp</th>
                </tr>
              </thead>
              <tbody>
                {(knowledge?.indexingLogs || []).map((log) => (
                  <tr key={log.id || `${log.version}-${log.timestamp}`}>
                    <td className="si-mono">v{log.version ?? 0}</td>
                    <td>{log.reason} ({log.status})</td>
                    <td className="tabular-nums">{log.totalChunks ?? 0}</td>
                    <td className="tabular-nums">{log.embeddingsGenerated ?? 0}</td>
                    <td className="tabular-nums">{log.duplicatesSkipped ?? 0}</td>
                    <td>{formatDateIN(log.timestamp)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      )}
    </div>
  );
}
