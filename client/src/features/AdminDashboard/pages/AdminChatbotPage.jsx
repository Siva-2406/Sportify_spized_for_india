import { useCallback, useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import {
  Bot,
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
import { adminChatApi } from "../../../services/adminChatApi";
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
  const [syncStarting, setSyncStarting] = useState(false);
  const [sourceSaving, setSourceSaving] = useState(false);
  const [syncStatusUnknown, setSyncStatusUnknown] = useState(false);
  const [settingsSaving, setSettingsSaving] = useState(false);
  const [error, setError] = useState("");
  const [activeSection, setActiveSection] = useState("knowledge");

  // FAQ form
  const [faqForm, setFaqForm] = useState({
    question: "",
    answer: "",
    sportSlug: ""
  });
  const [faqSaving, setFaqSaving] = useState(false);
  const [editingFaqId, setEditingFaqId] = useState(null);

  // Document upload form
  const [docForm, setDocForm] = useState({
    title: "",
    filename: "",
    sportSlug: "",
    content: ""
  });
  const [docUploading, setDocUploading] = useState(false);
  const adminBusy =
    loading ||
    syncing ||
    syncStarting ||
    sourceSaving ||
    faqSaving ||
    docUploading ||
    settingsSaving;

  const mutationsBlocked = adminBusy || syncStatusUnknown;
  const loadAll = useCallback(async (signal) => {
    setLoading(true);
    setError("");
    try {
      const [ov, kn] = await Promise.all([
        adminChatApi.getStats(signal),
        adminChatApi.getChatKnowledge(signal)
      ]);
      if (!signal?.aborted) {
        setOverview(ov);
        setKnowledge(kn);
        setSyncing(Boolean(kn.syncing));
        setSyncStatusUnknown(false);
      }
    } catch (err) {
      if (err.name !== "AbortError") {
        setSyncStatusUnknown(true);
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
  useEffect(() => {
    if (!syncing || syncStarting) return;

    const controller = new AbortController();

    let timer;
    let stopped = false;
    let failures = 0;

    const pollKnowledge = async () => {
      try {
        const data = await adminChatApi.getChatKnowledge(
          controller.signal
        );

        if (stopped) return;

        failures = 0;
        setKnowledge(data);
        setSyncStatusUnknown(false);

        if (!data.syncing) {
          setSyncing(false);

          showToast(
            "Synchronization finished. Check Sync Logs for the result.",
            "info"
          );

          return;
        }

      } catch (err) {
        if (stopped || err.name === "AbortError") return;

        failures += 1;

        if (
          err.status === 401 ||
          err.status === 403 ||
          failures >= 3
        ) {
          setSyncing(false);
          setSyncStatusUnknown(true);

          setError(
            "Unable to verify synchronization status. Refresh before making further changes."
          );

          return;
        }
      }

      if (!stopped) {
        timer = setTimeout(pollKnowledge, 3000);
      }
    };

    timer = setTimeout(pollKnowledge, 3000);

    return () => {
      stopped = true;
      clearTimeout(timer);
      controller.abort();
    };

  }, [syncing, syncStarting, showToast]);
  const handleSync = async () => {
    if (mutationsBlocked) return;

    setSyncStarting(true);
    setError("");

    try {
      const res = await adminChatApi.syncChatKnowledge();

      setSyncing(true);

      showToast(
        res.message || "Knowledge synchronization started.",
        "info"
      );

    } catch (err) {
      if (err.status === 409) {
        setSyncing(true);

        showToast(
          "Knowledge synchronization is already running.",
          "info"
        );

        return;
      }

      setSyncStatusUnknown(true);

      showToast(
        err.message || "Unable to start synchronization.",
        "error"
      );

    } finally {
      setSyncStarting(false);
    }
  };

  const handleToggleSource = async (sourceKey, nextEnabled) => {
    if (mutationsBlocked) return;

    setSourceSaving(true);

    try {
      const res = await adminChatApi.toggleChatSource(
        sourceKey,
        nextEnabled
      );

      showToast(
        res.message || "Knowledge source updated.",
        "success"
      );

      await loadAll();

    } catch (err) {
      showToast(
        err.message || "Failed to toggle source.",
        "error"
      );

    } finally {
      setSourceSaving(false);
    }
  };

  const handleCreateFaq = async (e) => {
    e.preventDefault();
    if (mutationsBlocked) return;
    const question = faqForm.question.trim();
    const answer = faqForm.answer.trim();

    if (
      question.length < 5 ||
      question.length > 500 ||
      answer.length < 5 ||
      answer.length > 5000
    ) {
      showToast(
        "Question must be 5–500 characters and answer 5–5000 characters.",
        "error"
      );
      return;
    }

    setFaqSaving(true);

    try {
      const payload = {
        question,
        answer,
        sportSlug: faqForm.sportSlug || null
      };

      if (editingFaqId) {
        await adminChatApi.updateChatFaq(
          editingFaqId,
          payload
        );
      } else {
        await adminChatApi.createChatFaq(payload);
      }

      showToast(
        editingFaqId
          ? "FAQ updated. Re-index knowledge to apply changes."
          : "FAQ saved. Re-index knowledge to include it.",
        "success"
      );

      setFaqForm({
        question: "",
        answer: "",
        sportSlug: ""
      });

      setEditingFaqId(null);

      await loadAll();

    } catch (err) {
      showToast(
        err.message || "Unable to save FAQ.",
        "error"
      );
    } finally {
      setFaqSaving(false);
    }
  };

  const handleEditFaq = (faq) => {
    if (mutationsBlocked) return;
    setEditingFaqId(faq.id);

    setFaqForm({
      question: faq.question,
      answer: faq.answer,
      sportSlug: faq.sportSlug || ""
    });
  };

  const handleCancelFaqEdit = () => {
    setEditingFaqId(null);

    setFaqForm({
      question: "",
      answer: "",
      sportSlug: ""
    });
  };

  const handleDeleteFaq = async (id) => {
    if (mutationsBlocked) return;
    if (!window.confirm("Delete this FAQ?")) return;

    setFaqSaving(true);

    try {
      await adminChatApi.deleteChatFaq(id);

      if (editingFaqId === id) {
        handleCancelFaqEdit();
      }

      showToast(
        "FAQ deleted. Re-index to clean up old chunks.",
        "success"
      );

      await loadAll();

    } catch (err) {
      showToast(
        err.message || "Failed to delete FAQ.",
        "error"
      );
    } finally {
      setFaqSaving(false);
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
    if (file.size > 400 * 1024) {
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
    if (mutationsBlocked) return;
    const title = docForm.title.trim();
    const content = docForm.content.trim();

    if (
      title.length < 3 ||
      title.length > 255 ||
      content.length < 10
    ) {
      showToast(
        "Enter a valid title and at least 10 characters of content.",
        "error"
      );
      return;
    }

    if (new TextEncoder().encode(content).length > 400 * 1024) {
      showToast(
        "Document exceeds the 400 KB limit.",
        "error"
      );
      return;
    }

    setDocUploading(true);

    try {
      await adminChatApi.uploadChatKnowledgeDoc({
        title,
        filename: docForm.filename.trim() || null,
        sportSlug: docForm.sportSlug || null,
        content
      });

      setDocForm({
        title: "",
        filename: "",
        sportSlug: "",
        content: ""
      });

      showToast(
        "Document saved. Re-index knowledge to include it.",
        "success"
      );

      await loadAll();

    } catch (err) {
      showToast(
        err.message || "Document upload failed.",
        "error"
      );
    } finally {
      setDocUploading(false);
    }
  };
  const handleDeleteDoc = async (id) => {
    if (mutationsBlocked) return;
    if (!window.confirm("Delete this knowledge document?")) {
      return;
    }

    setDocUploading(true);

    try {
      await adminChatApi.deleteChatKnowledgeDoc(id);

      showToast(
        "Document deleted. Re-index to remove old chunks.",
        "success"
      );

      await loadAll();

    } catch (err) {
      showToast(
        err.message || "Unable to delete document.",
        "error"
      );
    } finally {
      setDocUploading(false);
    }
  };
  const handleToggleChatbot = async (nextEnabled) => {
    if (mutationsBlocked) return;
    if (!nextEnabled) {
      const confirmed = window.confirm(
        "Disable Disek chatbot for all customers?"
      );

      if (!confirmed) return;
    }

    setSettingsSaving(true);

    try {
      const res = await adminChatApi.updateSettings(
        nextEnabled
      );

      showToast(
        res.message || "Chatbot settings updated.",
        "success"
      );

      await loadAll();

    } catch (err) {
      showToast(
        err.message || "Unable to update chatbot settings.",
        "error"
      );
    } finally {
      setSettingsSaving(false);
    }
  };
  const analytics = overview?.overview || {};
  const service = overview?.service || {};
  const activity = overview?.activity || [];

  return (
    <div className="si-admin-stack">
      <div className="si-admin-page-head">
        <div>
          <span className="si-kicker">Ask Disek anything you want · RAG &amp; 3D AI</span>
          <h1>{t("admin.chatbot", { defaultValue: "Disek AI" })} &amp; Knowledge Management</h1>
          <p>
            Manage knowledge sources, custom FAQs, uploaded documents, chatbot settings, and customer interaction analytics.
          </p>
        </div>
        <div className="si-admin-row-actions">
          <button
            type="button"
            className="si-btn si-btn-outline si-btn-sm"
            onClick={() => loadAll()}
            disabled={adminBusy}
          >
            <RefreshCw size={15} />
            Refresh
          </button>
          <button
            type="button"
            className="si-btn si-btn-primary si-btn-sm"
            onClick={handleSync}
            disabled={mutationsBlocked}
          >
            <Database size={15} />
            {syncStarting
              ? "Starting..."
              : syncing
                ? "Re-indexing..."
                : "Re-index Knowledge Base"}
          </button>
        </div>
      </div>

      {error && <div className="si-form-error">{error}</div>}

      {/* Status Notice */}
      <div
        className="si-admin-info-box"
        style={{
          display: "flex",
          justifyContent: "space-between",
          flexWrap: "wrap",
          gap: 16
        }}
      >
        <div>
          <strong>AI Engine Status:</strong>{" "}

          {typeof service.enabled !== "boolean" ? (
            <span>Status unavailable</span>
          ) : !service.enabled ? (
            <span style={{ color: "var(--status-error)" }}>
              Chatbot Disabled
            </span>
          ) : service.aiConfigured ? (
            <span
              style={{
                color: "var(--tricolour-green)",
                fontWeight: 700
              }}
            >
              AI Provider Configured
            </span>
          ) : (
            <span style={{ color: "var(--status-error)" }}>
              AI Provider Not Configured
            </span>
          )}

          <div style={{ marginTop: 8 }}>
            <strong>Provider:</strong>{" "}
            {service.provider
              ? service.provider.toUpperCase()
              : "—"}
          </div>

          <div>
            <strong>Model:</strong>{" "}
            {service.model || "—"}
          </div>

          <div style={{ marginTop: 12 }}>
            <button
              type="button"
              className={`si-btn si-btn-sm ${service.enabled
                ? "si-btn-outline"
                : "si-btn-green"
                }`}
              onClick={() =>
                handleToggleChatbot(!service.enabled)
              }
              disabled={
                mutationsBlocked ||
                typeof service.enabled !== "boolean"
              }
            >
              {settingsSaving
                ? "Updating..."
                : service.enabled
                  ? "Disable Chatbot"
                  : "Enable Chatbot"}
            </button>
          </div>
        </div>

        <div className="si-mono">
          <strong>Knowledge Base</strong>
          <br />

          {knowledge?.chunkCount ?? "—"} chunks ·{" "}
          {knowledge?.vectorCount ?? "—"} vectors

          <br />

          Last synchronized:{" "}
          {knowledge?.lastSyncedAt
            ? formatDateIN(knowledge.lastSyncedAt)
            : "Not synchronized yet"}
        </div>
      </div>
      {/* KPI Grid */}
      <div
        className="si-admin-kpis"
        style={{
          gridTemplateColumns: "repeat(auto-fit, minmax(160px, 1fr))"
        }}
      >
        <div className="si-card si-admin-kpi">
          <MessageSquare size={18} />
          <span>Conversations</span>
          <strong className="tabular-nums">
            {analytics.totalConversations ?? "—"}
          </strong>
        </div>

        <div className="si-card si-admin-kpi">
          <Bot size={18} />
          <span>Total Messages</span>
          <strong className="tabular-nums">
            {analytics.totalMessages ?? "—"}
          </strong>
        </div>

        <div className="si-card si-admin-kpi">
          <Users size={18} />
          <span>Unique Users</span>
          <strong className="tabular-nums">
            {analytics.uniqueUsers ?? "—"}
          </strong>
        </div>

        <div className="si-card si-admin-kpi">
          <ThumbsUp
            size={18}
            style={{ color: "var(--tricolour-green)" }}
          />
          <span>Helpful Votes</span>
          <strong className="tabular-nums">
            {analytics.helpful ?? "—"}
          </strong>
        </div>

        <div className="si-card si-admin-kpi">
          <ThumbsDown size={18} />
          <span>Negative Votes</span>
          <strong className="tabular-nums">
            {analytics.unhelpful ?? "—"}
          </strong>
        </div>

        <div className="si-card si-admin-kpi">
          <Sparkles size={18} />
          <span>Satisfaction Rate</span>
          <strong className="tabular-nums">
            {analytics.satisfactionRate != null
              ? `${analytics.satisfactionRate}%`
              : "—"}
          </strong>
        </div>
      </div>

      {/* Section Switcher */}
      <div className="si-admin-row-actions">
        {[
          { id: "knowledge", label: "Knowledge & FAQs" },
          { id: "activity", label: "Activity & Feedback" },
          {
            id: "logs",
            label: `Sync Logs (${knowledge?.syncLogs?.length || 0})`
          }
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
                  <div key={src.sourceKey} className="si-admin-setting-row">
                    <div>
                      <strong>{src.sourceName}</strong>
                      <small>
                        {src.chunkCount || 0} chunks ·{" "}
                        {src.enabled ? "Source enabled" : "Source disabled"}
                      </small>
                    </div>
                    <button
                      type="button"
                      className={`si-btn si-btn-sm ${src.enabled ? "si-btn-green" : "si-btn-outline"}`}
                      onClick={() => handleToggleSource(src.sourceKey, !src.enabled)}
                      disabled={
                        mutationsBlocked ||
                        src.sourceKey === "policies"
                      }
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
                    {editingFaqId ? "Edit Custom FAQ" : "Add Custom FAQ"}
                  </h2>
                  <p>
                    Save verified answers and re-index the knowledge
                    base to make them available to Disek.
                  </p>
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
                <div className="si-admin-row-actions">
                  <button
                    type="submit"
                    className="si-btn si-btn-primary si-btn-sm"
                    disabled={mutationsBlocked}
                  >
                    <Plus size={15} />
                    {faqSaving
                      ? "Saving..."
                      : editingFaqId
                        ? "Update FAQ"
                        : "Save FAQ"}
                  </button>

                  {editingFaqId && (
                    <button
                      type="button"
                      className="si-btn si-btn-outline si-btn-sm"
                      onClick={handleCancelFaqEdit}
                      disabled={mutationsBlocked}
                    >
                      Cancel
                    </button>
                  )}
                </div>
              </form>
            </section>
          </div>

          {/* FAQ List */}
          <section className="si-card si-admin-panel">
            <div className="si-admin-panel-head">
              <div>
                <h2>Custom FAQ Entries ({knowledge?.faqs?.length || 0})</h2>
                <p>Edit or delete curated customer support answers.</p>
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
                      className="si-btn si-btn-outline si-btn-sm"
                      onClick={() => handleEditFaq(faq)}
                      disabled={mutationsBlocked}
                    >
                      Edit
                    </button>
                    <button
                      type="button"
                      className="si-btn si-btn-outline si-btn-sm"
                      onClick={() => handleDeleteFaq(faq.id)}
                      disabled={mutationsBlocked}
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
                  <input type="file" accept=".txt,.md,.markdown,.json,.csv" onChange={handleDocFileRead} />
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
                  placeholder="Paste text, Markdown, CSV, or JSON policy content (min 10 chars)..."
                  value={docForm.content}
                  onChange={(e) => setDocForm((d) => ({ ...d, content: e.target.value }))}
                />
              </label>
              <button
                type="submit"
                className="si-btn si-btn-primary si-btn-sm"
                disabled={mutationsBlocked}
              >
                <FileUp size={15} />
                {docUploading ? "Uploading..." : "Upload Document"}
              </button>
            </form>

            {(knowledge?.uploadedDocuments || []).length > 0 && (
              <div className="si-admin-mini-list" style={{ marginTop: 16 }}>
                {knowledge.uploadedDocuments.map((doc) => (
                  <div key={doc.id} className="si-admin-mini-row">
                    <div>
                      <strong>{doc.title}</strong>
                      <small>
                        {doc.filename || "Text document"} · Updated{" "}
                        {formatDateIN(doc.updatedAt)}
                      </small>
                      {doc.preview && <small>{doc.preview}…</small>}
                    </div>
                    <button
                      type="button"
                      className="si-btn si-btn-outline si-btn-sm"
                      onClick={() => handleDeleteDoc(doc.id)}
                      disabled={mutationsBlocked}
                    >
                      <Trash2 size={13} />
                      Delete
                    </button>
                  </div>
                ))}
              </div>
            )}
          </section>
        </>
      )
      }
      {activeSection === "activity" && (
        <div className="si-admin-two-col">

          <section className="si-card si-admin-panel">
            <div className="si-admin-panel-head">
              <div>
                <h2>Message Activity</h2>
                <p>Daily chatbot messages over the last 7 days.</p>
              </div>
            </div>

            <div className="si-admin-mini-list">
              {activity.map((day) => (
                <div
                  key={day.date}
                  className="si-admin-mini-row"
                >
                  <div>
                    <strong>{day.date}</strong>
                    <small>Chatbot interactions</small>
                  </div>

                  <strong className="tabular-nums">
                    {day.messages}
                  </strong>
                </div>
              ))}

              {activity.length === 0 && (
                <p className="si-admin-empty">
                  {overview
                    ? "No message activity in the last 7 days."
                    : "Activity data unavailable."}
                </p>
              )}
            </div>
          </section>

          <section className="si-card si-admin-panel">
            <div className="si-admin-panel-head">
              <div>
                <h2>Conversation &amp; Feedback Summary</h2>
                <p>Statistics from stored chatbot interactions.</p>
              </div>
            </div>

            <div className="si-admin-mini-list">
              {[
                {
                  label: "Customer Messages",
                  value: analytics.userMessages
                },
                {
                  label: "Disek Responses",
                  value: analytics.assistantMessages
                },
                {
                  label: "Total Feedback",
                  value: analytics.totalFeedback
                },
                {
                  label: "Helpful Responses",
                  value: analytics.helpful
                },
                {
                  label: "Unhelpful Responses",
                  value: analytics.unhelpful
                },
                {
                  label: "Satisfaction Rate",
                  value:
                    analytics.satisfactionRate != null
                      ? `${analytics.satisfactionRate}%`
                      : "—"
                }
              ].map((item) => (
                <div
                  key={item.label}
                  className="si-admin-mini-row"
                >
                  <strong>{item.label}</strong>

                  <strong className="tabular-nums">
                    {item.value ?? "—"}
                  </strong>
                </div>
              ))}
            </div>
          </section>

        </div>
      )}
      {activeSection === "logs" && (
        <section className="si-card si-admin-panel">
          <div className="si-admin-panel-head">
            <div>
              <h2>Knowledge Indexing Logs</h2>
              <p>
                Synchronization results from admin-triggered
                knowledge indexing.
              </p>
            </div>
          </div>

          <div className="si-table-wrap">
            <table className="si-admin-table">
              <thead>
                <tr>
                  <th>Status</th>
                  <th>Message</th>
                  <th>Documents</th>
                  <th>Chunks</th>
                  <th>Timestamp</th>
                </tr>
              </thead>

              <tbody>
                {(knowledge?.syncLogs || []).map((log) => (
                  <tr key={log.id}>
                    <td>
                      <strong
                        style={{
                          color:
                            log.status === "success"
                              ? "var(--tricolour-green)"
                              : log.status === "failed"
                                ? "var(--status-error)"
                                : "inherit"
                        }}
                      >
                        {String(log.status || "unknown").toUpperCase()}
                      </strong>
                    </td>

                    <td>{log.message || "—"}</td>

                    <td className="tabular-nums">
                      {log.documentCount ?? "—"}
                    </td>

                    <td className="tabular-nums">
                      {log.chunkCount ?? "—"}
                    </td>

                    <td>
                      {log.createdAt
                        ? formatDateIN(log.createdAt)
                        : "—"}
                    </td>
                  </tr>
                ))}

                {(knowledge?.syncLogs || []).length === 0 && (
                  <tr>
                    <td colSpan={5} className="si-admin-empty">
                      {knowledge
                        ? "No synchronization logs available yet."
                        : "Synchronization data unavailable."}
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </section>
      )}
    </div>
  );
}