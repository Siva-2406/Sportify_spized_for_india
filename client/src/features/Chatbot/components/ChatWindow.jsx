import { useCallback, useEffect, useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import {
  Globe,
  Headset,
  History,
  Minus,
  Plus,
  Trash2,
  X
} from "lucide-react";
import { SUPPORTED_LANGUAGES, normalizeLanguageCode } from "../../../i18n";
import { useAuth } from "../../../hooks";
import { BRAND } from "../../../constants/brand";
import { chatApi } from "../services/chatApi";
import { ChatMessage, DisekAvatar } from "./ChatMessage";
import { QuickSuggestions } from "./QuickSuggestions";
import { ChatInput } from "./ChatInput";

const WELCOME_MESSAGE = {
  id: "WELCOME-1",
  role: "assistant",
  content:
    "Hello! Welcome to **DISEK – SPIZED FOR INDIA**.\n\nI'm **DISEK AI**, your personal sportswear assistant. I can help you explore sports categories, customize jerseys in 3D, understand sizing, discover features, and get assistance with orders.\n\nWhat would you like to know today?",
  createdAt: new Date().toISOString()
};

const DEFAULT_SUGGESTIONS = [
  { id: "what", label: "What is DISEK?", prompt: "What is DISEK?" },
  { id: "sports", label: "Which sports do you support?", prompt: "Which sports do you support?" },
  { id: "3d", label: "How does 3D customization work?", prompt: "How does 3D customization work?" },
  { id: "design", label: "Design my own jersey", prompt: "How can I design my own jersey?" },
  { id: "bulk", label: "Team & bulk orders", prompt: "Do you support team and bulk orders?" },
  { id: "order", label: "How to place an order", prompt: "How can I place an order?" },
  { id: "support", label: "Contact support", prompt: "How can I contact customer support?" }
];

export function ChatWindow({
  isOpen,
  inStudio,
  onMinimize,
  onClose,
  onNewReplyUnread
}) {
  const { i18n } = useTranslation();
  const { user } = useAuth();
  const siteLang = normalizeLanguageCode(i18n.resolvedLanguage || i18n.language);

  const [chatLang, setChatLang] = useState(siteLang);
  const [aiConfigured, setAiConfigured] = useState(false);
  const [chatbotEnabled, setChatbotEnabled] = useState(null);
  const [suggestions, setSuggestions] = useState([]);
  const [conversations, setConversations] = useState([]);
  const [activeConversationId, setActiveConversationId] = useState(null);
  const [messages, setMessages] = useState([WELCOME_MESSAGE]);

  const [inputValue, setInputValue] = useState("");
  const [isStreaming, setIsStreaming] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");
  const [lastFailedPrompt, setLastFailedPrompt] = useState("");
  const [showHistoryDrawer, setShowHistoryDrawer] = useState(false);
  const [showEscalateForm, setShowEscalateForm] = useState(false);
  const [escalateForm, setEscalateForm] = useState({
    name: user?.name || "",
    email: user?.email || "",
    phone: "",
    sport: "Cricket",
    summary: ""
  });
  const [escalateStatus, setEscalateStatus] = useState({ loading: false, done: "", error: "" });

  const listEndRef = useRef(null);
  const abortRef = useRef(null);
  const initializedRef = useRef(false);
  useEffect(() => {
    return () => {
      abortRef.current?.abort();
    };
  }, []);
  useEffect(() => {
    setChatLang(siteLang);
  }, [siteLang]);

  useEffect(() => {
    if (user) {
      setEscalateForm((f) => ({
        ...f,
        name: f.name || user.name || "",
        email: f.email || user.email || ""
      }));
    }
  }, [user]);
  const refreshAvailability = useCallback(async (signal) => {
    try {
      const data = await chatApi.getSuggestions(signal);

      if (signal?.aborted) return;

      setChatbotEnabled(
        typeof data?.enabled === "boolean"
          ? data.enabled
          : null
      );

      setAiConfigured(Boolean(data?.aiConfigured));

      setSuggestions(
        Array.isArray(data?.suggestions) && data.suggestions.length >= 6
          ? data.suggestions
          : DEFAULT_SUGGESTIONS
      );

    } catch {
      if (signal?.aborted) return;

      setChatbotEnabled(true);
      setAiConfigured(false);
      setSuggestions(DEFAULT_SUGGESTIONS);
    }
  }, []);

  useEffect(() => {
    if (!isOpen) return;

    const controller = new AbortController();
    let timer;

    const checkAvailability = async () => {
      await refreshAvailability(controller.signal);

      if (!controller.signal.aborted) {
        timer = setTimeout(checkAvailability, 15000);
      }
    };

    checkAvailability();

    return () => {
      controller.abort();
      clearTimeout(timer);
    };
  }, [isOpen, refreshAvailability]);
  const loadInitialState = useCallback(async () => {
    if (!user) return;
    try {
      const histRes = await chatApi.getHistory();
      if (Array.isArray(histRes?.conversations)) {
        setConversations(histRes.conversations);
      }
      if (histRes?.activeConversation?.messages?.length > 0) {
        setActiveConversationId(histRes.activeConversation.id);
        setMessages(histRes.activeConversation.messages);
      } else if (histRes?.activeConversation?.id) {
        setActiveConversationId(histRes.activeConversation.id);
      }
    } catch {
      // Keep welcome state accessible even if initial fetch had transient issue
    }
  }, [user]);

  useEffect(() => {
    if (!initializedRef.current) {
      initializedRef.current = true;
      loadInitialState();
    }
  }, [loadInitialState]);

  useEffect(() => {
    listEndRef.current?.scrollIntoView({ behavior: "smooth", block: "end" });
  }, [messages, isStreaming, showEscalateForm]);

  const handleSendMessage = async (overrideText = null) => {
    const text = (overrideText !== null ? overrideText : inputValue).trim();
    if (!text || isStreaming || chatbotEnabled !== true) return;

    setErrorMsg("");
    setLastFailedPrompt("");
    if (overrideText === null) setInputValue("");

    const tempUserId = `U-${Date.now()}`;
    const tempBotId = `B-${Date.now()}`;
    const nowIso = new Date().toISOString();

    const userBubble = {
      id: tempUserId,
      role: "user",
      content: text,
      createdAt: nowIso
    };
    const streamingBotBubble = {
      id: tempBotId,
      role: "assistant",
      content: "",
      recommendedProducts: [],
      quickActions: [],
      escalationSuggested: false,
      createdAt: nowIso
    };

    setMessages((prev) => {
      const cleaned = prev.filter((m) => m.id !== "WELCOME-1" || prev.length > 1);
      return [...cleaned, userBubble, streamingBotBubble];
    });

    setIsStreaming(true);
    const controller = new AbortController();
    abortRef.current = controller;

    try {
      let currentConvId = activeConversationId;
      const guestHistory = !user
        ? messages
            .filter((m) => m.id !== "WELCOME-1" && m.content?.trim())
            .slice(-8)
            .map((m) => ({ role: m.role, content: m.content }))
        : undefined;
      await chatApi.streamMessage(
        {
          message: text,
          conversationId: user ? activeConversationId : null,
          language: chatLang,
          history: guestHistory
        },
        {
          signal: controller.signal,
          onMeta: (meta) => {
            if (meta?.conversationId) {
              currentConvId = meta.conversationId;
              setActiveConversationId(meta.conversationId);
            }
            if (meta?.language && SUPPORTED_LANGUAGES.some((l) => l.code === meta.language)) {
              // Keep selector synced with detected language only if user didn't lock another script
            }
            setMessages((prev) =>
              prev.map((m) =>
                m.id === tempBotId
                  ? {
                    ...m,
                    recommendedProducts: meta?.recommendedProducts || [],
                    quickActions: meta?.quickActions || [],
                    escalationSuggested: Boolean(meta?.escalationSuggested)
                  }
                  : m
              )
            );
          },
          onChunk: (piece) => {
            setMessages((prev) =>
              prev.map((m) =>
                m.id === tempBotId ? { ...m, content: (m.content || "") + piece } : m
              )
            );
          },
          onDone: (doneMeta) => {
            const finalId = doneMeta?.messageId || tempBotId;
            setMessages((prev) =>
              prev.map((m) =>
                m.id === tempBotId
                  ? {
                    ...m,
                    id: finalId,
                    content: doneMeta?.fullText || m.content
                  }
                  : m
              )
            );
            if (!isOpen) onNewReplyUnread?.();
            if (user) {
              chatApi
                .getHistory(currentConvId || "")
                .then((h) => {
                  if (Array.isArray(h?.conversations)) setConversations(h.conversations);
                })
                .catch(() => {});
            }
          },
          onError: (err) => {
            throw err;
          }
        }
      );
    } catch (err) {
      if (err?.name !== "AbortError") {
        if (err?.code === "CHATBOT_DISABLED") {
          setChatbotEnabled(false);
          setAiConfigured(false);
          setSuggestions([]);
          setInputValue(text);
          setLastFailedPrompt("");
          setErrorMsg("");

          setMessages((prev) =>
            prev.filter(
              (m) => m.id !== tempUserId && m.id !== tempBotId
            )
          );

          return;
        }
        const msg = err?.message || "Unable to reach Disek. Please retry.";
        setErrorMsg(msg);
        setLastFailedPrompt(text);
        setMessages((prev) => prev.filter((m) => m.id !== tempBotId || m.content.trim().length > 0));
      }
    } finally {
      setIsStreaming(false);
      abortRef.current = null;
    }
  };

  const handleSelectSuggestion = (item) => {
    if (item?.route) {
      return;
    }
    if (item?.prompt) {
      handleSendMessage(item.prompt);
    }
  };

  const handleNewConversation = async () => {
    if (isStreaming) return;
    setErrorMsg("");
    setShowHistoryDrawer(false);
    setShowEscalateForm(false);
    try {
      const res = await chatApi.startNewConversation(chatLang);
      if (res?.conversation?.id) {
        setActiveConversationId(res.conversation.id);
      }
      setMessages([WELCOME_MESSAGE]);
      const h = await chatApi.getHistory();
      if (Array.isArray(h?.conversations)) setConversations(h.conversations);
    } catch {
      setActiveConversationId(null);
      setMessages([WELCOME_MESSAGE]);
    }
  };

  const handleSwitchConversation = async (convId) => {
    setShowHistoryDrawer(false);
    setErrorMsg("");
    try {
      const res = await chatApi.getHistory(convId);
      if (res?.activeConversation) {
        setActiveConversationId(res.activeConversation.id);
        setMessages(
          res.activeConversation.messages?.length > 0
            ? res.activeConversation.messages
            : [WELCOME_MESSAGE]
        );
      }
    } catch {
      setErrorMsg("Could not load that conversation.");
    }
  };

  const handleClearChat = async () => {
    setErrorMsg("");
    if (!user) {
      setActiveConversationId(null);
      setMessages([WELCOME_MESSAGE]);
      return;
    }
    try {
      await chatApi.clearHistory(activeConversationId || "");
      setActiveConversationId(null);
      setMessages([WELCOME_MESSAGE]);
      const h = await chatApi.getHistory();
      if (Array.isArray(h?.conversations)) setConversations(h.conversations);
    } catch {
      setErrorMsg("Unable to clear chat right now.");
    }
  };

  const handleFeedback = async ({ messageId, helpful, reason }) => {
    await chatApi.submitFeedback({
      messageId,
      conversationId: activeConversationId,
      helpful,
      reason
    });
  };

  const handleSubmitEscalation = async (e) => {
    e.preventDefault();
    setEscalateStatus({ loading: true, done: "", error: "" });
    try {
      const res = await chatApi.escalateToSupport({
        ...escalateForm,
        conversationId: activeConversationId
      });
      setEscalateStatus({
        loading: false,
        done: res?.message || "Support enquiry submitted.",
        error: ""
      });
    } catch (err) {
      setEscalateStatus({
        loading: false,
        done: "",
        error: err?.message || "Unable to submit enquiry."
      });
    }
  };

  const showSuggestions = messages.length <= 1;

  return (
    <section
      className={`dk-window ${inStudio ? "in-studio" : ""}`}
      role="dialog"
      aria-label="Ask Disek anything you want"
      aria-modal="false"
    >
      {/* Header */}
      <header className="dk-header">
        <div className="dk-header-top">
          <div className="dk-header-brand">
            <DisekAvatar size={36} />
            <div className="dk-header-titles">
              <h2>DISEK AI</h2>
              <p>
                <span
                  className={`dk-status-dot ${chatbotEnabled === true
                      ? "online"
                      : "offline"
                    }`}
                  aria-hidden="true"
                />
                {chatbotEnabled === null
                  ? "Checking status..."
                  : !chatbotEnabled
                    ? "Temporarily Unavailable"
                    : "Your Smart Sportswear Assistant"}
              </p>
            </div>
          </div>

          <div className="dk-header-controls">
            {user && (
              <button
                type="button"
                className="dk-hdr-btn"
                onClick={() => setShowHistoryDrawer((v) => !v)}
                title="Conversation history"
                aria-label="Conversation history"
              >
                <History size={15} />
              </button>
            )}
            <button
              type="button"
              className="dk-hdr-btn"
              onClick={handleNewConversation}
              title="New conversation"
              aria-label="New conversation"
            >
              <Plus size={15} />
            </button>
            <button
              type="button"
              className="dk-hdr-btn"
              onClick={onMinimize}
              title="Minimize chat"
              aria-label="Minimize chat"
            >
              <Minus size={15} />
            </button>
            <button
              type="button"
              className="dk-hdr-btn"
              onClick={onClose}
              title="Close chat"
              aria-label="Close chat"
            >
              <X size={15} />
            </button>
          </div>
        </div>

        <div className="dk-header-toolbar">
          <label className="dk-lang-picker">
            <Globe size={13} aria-hidden="true" />
            <select
              value={chatLang}
              onChange={(e) => setChatLang(e.target.value)}
              aria-label="Chatbot reply language"
            >
              {SUPPORTED_LANGUAGES.map((l) => (
                <option key={l.code} value={l.code}>
                  {l.nativeName} ({l.englishName})
                </option>
              ))}
            </select>
          </label>

          <div className="dk-toolbar-right">
            <button
              type="button"
              className="dk-mini-action"
              onClick={() => {
                setShowEscalateForm((v) => !v);
                setEscalateStatus({ loading: false, done: "", error: "" });
              }}
              title="Contact Support"
            >
              <Headset size={12} />
              Support
            </button>
            <button
              type="button"
              className="dk-mini-action"
              onClick={handleClearChat}
              title="Clear conversation"
            >
              <Trash2 size={12} />
              Clear
            </button>
          </div>
        </div>
      </header>

      {/* History Drawer */}
      {showHistoryDrawer && (
        <div className="dk-history-drawer">
          <div className="dk-history-head">
            <strong>Conversation History ({conversations.length})</strong>
            <button
              type="button"
              onClick={() => setShowHistoryDrawer(false)}
              aria-label="Close history"
            >
              <X size={14} />
            </button>
          </div>
          {conversations.length === 0 ? (
            <p className="dk-history-empty">No previous conversations yet.</p>
          ) : (
            <div className="dk-history-list">
              {conversations.map((c) => (
                <button
                  key={c.id}
                  type="button"
                  className={`dk-history-item ${c.id === activeConversationId ? "active" : ""
                    }`}
                  onClick={() => handleSwitchConversation(c.id)}
                >
                  <strong>{c.title}</strong>
                  <span>{c.messageCount} messages</span>
                </button>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Body */}
      <div className="dk-body">
        {chatbotEnabled === null ? (
          <div className="dk-config-notice" role="status">
            Checking Disek availability.
            Messaging will resume when the service is available.
          </div>
        ) : !chatbotEnabled ? (
          <div className="dk-config-notice" role="status">
            Disek is temporarily unavailable.
            Please try again later.
            Your conversation history is still accessible.
          </div>
        ) : !aiConfigured ? (
          <div className="dk-config-notice">
            Live AI assistance is temporarily unavailable.
            You can still search for products by budget
            and check your order status.
          </div>
        ) : null}
        <div className="dk-messages">
          {messages.map((msg, idx) => (
            <ChatMessage
              key={msg.id || `m-${idx}`}
              message={msg}
              isStreaming={
                isStreaming &&
                idx === messages.length - 1 &&
                msg.role === "assistant"
              }
              onNavigate={() => {
                if (typeof window !== "undefined" && window.innerWidth <= 640) {
                  onMinimize();
                }
              }}
              onSubmitFeedback={handleFeedback}
              onOpenEscalation={() => {
                setShowEscalateForm(true);
                setEscalateStatus({ loading: false, done: "", error: "" });
              }}
            />
          ))}

          {showSuggestions && chatbotEnabled === true && (
            <QuickSuggestions
              suggestions={suggestions}
              onSelect={handleSelectSuggestion}
              disabled={isStreaming}
            />
          )}

          {showEscalateForm && (
            <form className="dk-escalate-card" onSubmit={handleSubmitEscalation}>
              <div className="dk-escalate-card-head">
                <strong>Contact DISEK Support</strong>
                <button
                  type="button"
                  onClick={() => setShowEscalateForm(false)}
                  aria-label="Close support form"
                >
                  <X size={14} />
                </button>
              </div>
              <p className="dk-escalate-note">
                Live human agents are currently offline. Submit your request below or email{" "}
                <strong>{BRAND.supportEmail}</strong>.
              </p>
              {escalateStatus.error && (
                <p className="dk-escalate-err">{escalateStatus.error}</p>
              )}
              {escalateStatus.done ? (
                <p className="dk-escalate-ok">{escalateStatus.done}</p>
              ) : (
                <>
                  <input
                    type="text"
                    required
                    placeholder="Your Name *"
                    value={escalateForm.name}
                    onChange={(e) =>
                      setEscalateForm((f) => ({ ...f, name: e.target.value }))
                    }
                  />
                  <input
                    type="email"
                    required
                    placeholder="Email Address *"
                    value={escalateForm.email}
                    onChange={(e) =>
                      setEscalateForm((f) => ({ ...f, email: e.target.value }))
                    }
                  />
                  <input
                    type="tel"
                    placeholder="Indian Mobile (Optional)"
                    maxLength={10}
                    value={escalateForm.phone}
                    onChange={(e) =>
                      setEscalateForm((f) => ({ ...f, phone: e.target.value }))
                    }
                  />
                  <textarea
                    rows={2}
                    placeholder="Additional notes (sport, squad size, or Order ID)"
                    value={escalateForm.summary}
                    onChange={(e) =>
                      setEscalateForm((f) => ({ ...f, summary: e.target.value }))
                    }
                  />
                  <button
                    type="submit"
                    className="dk-escalate-submit"
                    disabled={escalateStatus.loading}
                  >
                    {escalateStatus.loading ? "Submitting..." : "Send to Support Team"}
                  </button>
                </>
              )}
            </form>
          )}

          <div ref={listEndRef} />
        </div>
      </div>

      {/* Input */}
      <ChatInput
        value={inputValue}
        onChange={setInputValue}
        onSend={() => handleSendMessage()}
        disabled={isStreaming || chatbotEnabled !== true}
        placeholder={
          chatbotEnabled === null
            ? "Checking availability..."
            : !chatbotEnabled
              ? "Disek is temporarily unavailable"
              : "Ask about jerseys, sizing, 3D, or orders..."
        }
        error={errorMsg}
        onRetry={
          lastFailedPrompt && chatbotEnabled === true && !isStreaming
            ? () => handleSendMessage(lastFailedPrompt)
            : undefined
        }
      />
      <p
        style={{
          margin: 0,
          padding: "4px 12px 8px",
          fontSize: 11,
          textAlign: "center",
          color: "var(--ink-muted)"
        }}
      >
        AI can make mistakes. Verify prices, sizing, and policies before ordering.
      </p>
    </section>
  );
}
