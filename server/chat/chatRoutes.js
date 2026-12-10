import crypto from "crypto";
import { BRAND } from "../../src/constants/brand.js";
import { SportifyKnowledgeIndexer } from "./knowledgeIndexer.js";
import {
  generateEmbeddings,
  isGeminiConfigured,
  streamDisekReply
} from "./geminiChatService.js";
import { interpretDesignPrompt } from "./designInterpreter.js";
import {
  detectIntent,
  detectLanguageFromInput,
  detectPromptInjection,
  detectSportMentions,
  matchCatalogProducts,
  verifyCustomerOrdersForQuery
} from "./ragUtils.js";

const CHAT_SUGGESTIONS = [
  { id: "explore-sports", label: "Explore All 15 Sports", prompt: "Show me all 15 sports available on Sportify India.", route: null },
  { id: "find-sportswear", label: "Find Sportswear", prompt: "Help me find popular custom sportswear products across Cricket, Kabaddi, and Football.", route: null },
  { id: "how-3d-works", label: "How Does 3D Customization Work?", prompt: "How does the 3D customization studio work step by step?", route: null },
  { id: "upload-logo", label: "Upload My Team Logo", prompt: "How do I upload my team logo and place it on a jersey?", route: null },
  { id: "check-prices", label: "Check Product Prices", prompt: "What are the jersey prices in INR and custom name/number charges?", route: null },
  { id: "track-order", label: "Track My Order", prompt: "Where is my order? How can I track my order status?", route: null },
  { id: "bulk-orders", label: "Bulk Team Orders", prompt: "I want to enquire about bulk team jerseys for a squad.", route: null },
  { id: "contact-support", label: "Contact Support", prompt: "How can I contact Sportify India support or submit an enquiry?", route: null }
];

const MAX_MESSAGE_CHARS = 1500;
const RATE_WINDOW_MS = 60 * 1000;
const RATE_MAX_REQUESTS = 24;

function sanitizeText(raw, maxLen = 500) {
  if (raw === null || raw === undefined) return "";
  return String(raw).trim().slice(0, maxLen);
}

function buildQuickActions({ intent, sportsMentioned, user, recommendedProducts }) {
  const actions = [];
  const primarySport = sportsMentioned?.[0] || recommendedProducts?.[0]?.sportSlug || "cricket";

  if (intent.isOrderQuery) {
    if (!user) {
      actions.push({ label: "Sign In", route: "/login", variant: "primary" });
    } else {
      actions.push({ label: "Open My Orders", route: "/orders", variant: "primary" });
    }
  }

  if (intent.isStudioQuery) {
    const prodId = recommendedProducts?.[0]?.id;
    actions.push({
      label: "Open 3D Studio",
      route: prodId ? `/customize/${primarySport}/${prodId}` : `/customize/${primarySport}`,
      variant: "primary"
    });
  }

  if (intent.isBulkQuery) {
    actions.push({ label: "Bulk Team Enquiry", route: "/contact", variant: "primary" });
  }

  if (intent.isSupportQuery) {
    actions.push({ label: "Contact Support", route: "/contact", variant: "outline" });
  }

  if (actions.length === 0 && sportsMentioned?.length > 0) {
    actions.push({
      label: `Open ${primarySport.charAt(0).toUpperCase() + primarySport.slice(1)} 3D Studio`,
      route: `/customize/${primarySport}`,
      variant: "outline"
    });
  }

  return actions.slice(0, 3);
}

export async function registerChatRoutes(
  app,
  {
    orders,
    getUserFromRequest,
    requireAuth,
    requireAdmin,
    verifyCsrf,
    getCookieOptions
  }
) {
  const indexer = new SportifyKnowledgeIndexer({
    embedFn: null
  });

  await indexer.syncKnowledgeIndex({ reason: "server-startup" });
  if (isGeminiConfigured()) {
    indexer.setEmbedFn(generateEmbeddings);
    setTimeout(() => {
      indexer.syncKnowledgeIndex({ reason: "background-embeddings" }).catch((err) => {
        console.warn("Background embedding warm-up skipped:", err?.message || err);
      });
    }, 500);
  }
  indexer.startScheduledSync(30 * 60 * 1000);

  // Server-side in-memory conversation, analytics, feedback & rate-limit stores
  const conversations = new Map(); // conversationId -> { id, ownerKey, userId, title, language, createdAt, updatedAt, messages: [] }
  const feedbackItems = [];
  const unansweredQueries = [];
  const supportEnquiries = [];
  const failedResponses = [];
  const rateBuckets = new Map();
  let totalAiDesigns = 0;

  function checkRateLimit(req, res, next) {
    const key = `${req.ip || "local"}:${req.cookies?.sportify_chat_sid || "anon"}`;
    const now = Date.now();
    const bucket = rateBuckets.get(key) || [];
    const fresh = bucket.filter((ts) => now - ts < RATE_WINDOW_MS);
    if (fresh.length >= RATE_MAX_REQUESTS) {
      res.setHeader("Retry-After", "30");
      return res.status(429).json({
        message: "Too many messages sent quickly. Please wait 30 seconds before trying again."
      });
    }
    fresh.push(now);
    rateBuckets.set(key, fresh);
    next();
  }

  function resolveChatIdentity(req, res, { createIfMissing = false } = {}) {
    const user = getUserFromRequest(req);
    let sid = req.cookies?.sportify_chat_sid;
    if (!sid && createIfMissing) {
      sid = "cs-" + crypto.randomUUID();
      res.cookie("sportify_chat_sid", sid, {
        ...getCookieOptions(req),
        maxAge: 7 * 24 * 60 * 60 * 1000
      });
    }
    const ownerKey = user ? `user:${user.id}` : sid ? `sid:${sid}` : null;
    return { user, sid, ownerKey };
  }

  function listConversationsForOwner(ownerKey, user) {
    const list = [];
    for (const conv of conversations.values()) {
      const owned =
        (user && conv.userId === user.id) ||
        (ownerKey && conv.ownerKey === ownerKey);
      if (owned) list.push(conv);
    }
    list.sort((a, b) => b.updatedAt.localeCompare(a.updatedAt));
    return list;
  }

  function getOrCreateConversation({ conversationId, ownerKey, user, language }) {
    if (conversationId && conversations.has(conversationId)) {
      const existing = conversations.get(conversationId);
      const owned =
        (user && existing.userId === user.id) ||
        (ownerKey && existing.ownerKey === ownerKey);
      if (owned) {
        if (user && !existing.userId) existing.userId = user.id;
        return existing;
      }
    }

    const now = new Date().toISOString();
    const conv = {
      id: "CHAT-" + crypto.randomUUID().toUpperCase().slice(0, 10),
      ownerKey: ownerKey || `user:${user?.id || "anon"}`,
      userId: user?.id || null,
      title: "New Conversation",
      language: language || "en",
      createdAt: now,
      updatedAt: now,
      messages: []
    };
    conversations.set(conv.id, conv);
    return conv;
  }

  // 1. GET CHAT SUGGESTIONS & CONFIG
  app.get("/api/chat/suggestions", (req, res) => {
    res.json({
      botName: "Ask Disek anything you want",
      subtitle: "Your Sportify AI Assistant — Available 24/7",
      aiConfigured: isGeminiConfigured(),
      humanAgentsOnline: false,
      supportEmail: BRAND.supportEmail,
      welcomeMessage:
        "Hi! Welcome to Sportify India! 👋\n\nI'm Disek, your AI sportswear assistant.\n\nI can help you explore our 15 sports, discover products, customize jerseys in 3D, understand pricing, track orders and answer your questions.\n\nWhat would you like to know today?",
      suggestions: CHAT_SUGGESTIONS
    });
  });

  // 2. GET CHAT CONVERSATION HISTORY
  app.get("/api/chat/history", (req, res) => {
    const { user, ownerKey } = resolveChatIdentity(req, res, { createIfMissing: true });
    const list = listConversationsForOwner(ownerKey, user);
    const activeId = sanitizeText(req.query.conversationId, 64);
    const activeConv =
      (activeId ? list.find((c) => c.id === activeId) : null) || list[0] || null;

    res.json({
      conversations: list.map((c) => ({
        id: c.id,
        title: c.title,
        language: c.language,
        createdAt: c.createdAt,
        updatedAt: c.updatedAt,
        messageCount: c.messages.length,
        lastPreview:
          c.messages[c.messages.length - 1]?.content?.slice(0, 90) || ""
      })),
      activeConversation: activeConv
        ? {
            id: activeConv.id,
            title: activeConv.title,
            language: activeConv.language,
            messages: activeConv.messages
          }
        : null
    });
  });

  // 3. START NEW CONVERSATION
  app.post("/api/chat/new", verifyCsrf, (req, res) => {
    const { user, ownerKey } = resolveChatIdentity(req, res, { createIfMissing: true });
    const lang = sanitizeText(req.body?.language, 8) || "en";
    const conv = getOrCreateConversation({
      conversationId: null,
      ownerKey,
      user,
      language: lang
    });
    res.status(201).json({
      conversation: {
        id: conv.id,
        title: conv.title,
        language: conv.language,
        createdAt: conv.createdAt,
        updatedAt: conv.updatedAt,
        messages: []
      }
    });
  });

  // 4. CLEAR CONVERSATION HISTORY
  app.delete("/api/chat/history", verifyCsrf, (req, res) => {
    const { user, ownerKey } = resolveChatIdentity(req, res, { createIfMissing: false });
    const targetId = sanitizeText(req.query.conversationId, 64);
    let deleted = 0;

    for (const [id, conv] of conversations.entries()) {
      const owned =
        (user && conv.userId === user.id) ||
        (ownerKey && conv.ownerKey === ownerKey);
      if (!owned) continue;
      if (!targetId || id === targetId) {
        conversations.delete(id);
        deleted += 1;
      }
    }

    res.json({ message: "Chat history cleared.", deleted });
  });

  // 5. CHAT MESSAGE (SSE STREAMING + RAG + LIVE ORDER VERIFICATION)
  app.post("/api/chat/message", verifyCsrf, checkRateLimit, async (req, res) => {
    const { user, ownerKey } = resolveChatIdentity(req, res, { createIfMissing: true });
    const rawMessage = sanitizeText(req.body?.message, MAX_MESSAGE_CHARS);
    const preferredLang = sanitizeText(req.body?.language, 10) || user?.preferredLanguage || "en";
    const wantsStream = req.body?.stream !== false;
    const requestedConvId = sanitizeText(req.body?.conversationId, 64);

    if (!rawMessage) {
      return res.status(400).json({ message: "Please enter a question for Disek." });
    }

    if (detectPromptInjection(rawMessage)) {
      const refusal =
        "I can only help with Sportify India sportswear, 3D customization, sizing, bulk team enquiries, and your own verified orders. Internal instructions, API secrets, and other customers' orders cannot be accessed.";
      if (wantsStream) {
        res.setHeader("Content-Type", "text/event-stream; charset=utf-8");
        res.setHeader("Cache-Control", "no-cache, no-transform");
        res.setHeader("Connection", "keep-alive");
        res.write(`event: meta\ndata: ${JSON.stringify({ quickActions: [], recommendedProducts: [] })}\n\n`);
        res.write(`event: chunk\ndata: ${JSON.stringify({ text: refusal })}\n\n`);
        res.write(`event: done\ndata: ${JSON.stringify({ messageId: "SEC-" + Date.now(), fullText: refusal })}\n\n`);
        return res.end();
      }
      return res.json({ reply: refusal, recommendedProducts: [], quickActions: [] });
    }

    const conv = getOrCreateConversation({
      conversationId: requestedConvId,
      ownerKey,
      user,
      language: preferredLang
    });

    const languageInfo = detectLanguageFromInput(rawMessage, preferredLang);
    const intent = detectIntent(rawMessage);
    const sportsMentioned = detectSportMentions(rawMessage);

    const orderContext = intent.isOrderQuery
      ? verifyCustomerOrdersForQuery(rawMessage, user, orders)
      : null;

    const retrievedChunks = await indexer.retrieveRelevantChunks(rawMessage, {
      topK: 6,
      queryEmbedFn: isGeminiConfigured() ? generateEmbeddings : null
    });

    const shouldRecommendProducts =
      intent.isCatalogQuery || sportsMentioned.length > 0 || intent.isBulkQuery;
    const recommendedProducts = shouldRecommendProducts
      ? matchCatalogProducts(rawMessage, indexer.catalogProducts, 3)
      : [];

    const quickActions = buildQuickActions({
      intent,
      sportsMentioned,
      user,
      recommendedProducts
    });

    const userMsg = {
      id: "MSG-" + crypto.randomUUID().toUpperCase().slice(0, 10),
      role: "user",
      content: rawMessage,
      createdAt: new Date().toISOString()
    };

    if (conv.messages.length === 0) {
      conv.title = rawMessage.slice(0, 48) + (rawMessage.length > 48 ? "…" : "");
    }
    conv.language = languageInfo.code;
    conv.updatedAt = userMsg.createdAt;
    const priorHistory = [...conv.messages];
    conv.messages.push(userMsg);

    const isLowConfidence =
      retrievedChunks.length === 0 &&
      recommendedProducts.length === 0 &&
      !intent.isOrderQuery &&
      !intent.isStudioQuery &&
      !intent.isBulkQuery;

    if (isLowConfidence) {
      unansweredQueries.unshift({
        id: "UNANS-" + Date.now().toString(36).toUpperCase(),
        question: rawMessage,
        language: languageInfo.code,
        createdAt: userMsg.createdAt
      });
      if (unansweredQueries.length > 100) unansweredQueries.length = 100;
    }

    const metaPayload = {
      conversationId: conv.id,
      language: languageInfo.code,
      recommendedProducts,
      quickActions,
      requiresSignIn: Boolean(orderContext?.requiresSignIn),
      escalationSuggested: Boolean(intent.isSupportQuery || isLowConfidence),
      retrievedSources: retrievedChunks.map((c) => ({
        title: c.title,
        route: c.sourceUrl,
        score: c.score
      }))
    };

    if (wantsStream) {
      res.setHeader("Content-Type", "text/event-stream; charset=utf-8");
      res.setHeader("Cache-Control", "no-cache, no-transform");
      res.setHeader("Connection", "keep-alive");
      res.write(`event: meta\ndata: ${JSON.stringify(metaPayload)}\n\n`);
    }

    try {
      const replyText = await streamDisekReply({
        userMessage: rawMessage,
        conversationHistory: priorHistory,
        retrievedChunks,
        recommendedProducts,
        languageInfo,
        orderContext,
        intent,
        onChunk: (piece) => {
          if (wantsStream && !res.writableEnded) {
            res.write(`event: chunk\ndata: ${JSON.stringify({ text: piece })}\n\n`);
          }
        }
      });

      const assistantMsg = {
        id: "MSG-" + crypto.randomUUID().toUpperCase().slice(0, 10),
        role: "assistant",
        content: replyText,
        recommendedProducts,
        quickActions,
        requiresSignIn: metaPayload.requiresSignIn,
        escalationSuggested: metaPayload.escalationSuggested,
        createdAt: new Date().toISOString()
      };
      conv.messages.push(assistantMsg);
      conv.updatedAt = assistantMsg.createdAt;

      if (wantsStream) {
        if (!res.writableEnded) {
          res.write(
            `event: done\ndata: ${JSON.stringify({
              messageId: assistantMsg.id,
              conversationId: conv.id,
              fullText: replyText
            })}\n\n`
          );
          res.end();
        }
      } else {
        return res.json({
          conversationId: conv.id,
          message: assistantMsg,
          ...metaPayload
        });
      }
    } catch (err) {
      const status = err?.statusCode || 500;
      const errMessage =
        err?.message || "Unable to reach Disek AI service right now. Please try again.";
      failedResponses.unshift({
        id: "FAIL-" + Date.now().toString(36).toUpperCase(),
        question: rawMessage,
        error: errMessage,
        createdAt: new Date().toISOString()
      });
      if (failedResponses.length > 50) failedResponses.length = 50;

      console.error("Disek chat error:", errMessage);
      if (wantsStream) {
        if (!res.writableEnded) {
          res.write(
            `event: error\ndata: ${JSON.stringify({
              message: errMessage,
              code: err?.code || "CHAT_ERROR",
              status
            })}\n\n`
          );
          res.end();
        }
      } else {
        return res.status(status).json({ message: errMessage });
      }
    }
  });

  // 6. FEEDBACK API
  app.post("/api/chat/feedback", verifyCsrf, (req, res) => {
    const { user, ownerKey } = resolveChatIdentity(req, res, { createIfMissing: false });
    const messageId = sanitizeText(req.body?.messageId, 64);
    const conversationId = sanitizeText(req.body?.conversationId, 64);
    const helpful = Boolean(req.body?.helpful);
    const reason = sanitizeText(req.body?.reason, 300);

    if (!messageId) {
      return res.status(400).json({ message: "Message ID is required." });
    }

    const conv = conversations.get(conversationId);
    let questionPreview = "";
    let answerPreview = "";
    if (conv) {
      const owned =
        (user && conv.userId === user.id) ||
        (ownerKey && conv.ownerKey === ownerKey);
      if (owned) {
        const idx = conv.messages.findIndex((m) => m.id === messageId);
        if (idx !== -1) {
          conv.messages[idx].feedback = { helpful, reason };
          answerPreview = conv.messages[idx].content.slice(0, 140);
          if (idx > 0 && conv.messages[idx - 1]?.role === "user") {
            questionPreview = conv.messages[idx - 1].content.slice(0, 140);
          }
        }
      }
    }

    const existing = feedbackItems.find((f) => f.messageId === messageId);
    if (existing) {
      existing.helpful = helpful;
      existing.reason = reason;
      existing.updatedAt = new Date().toISOString();
    } else {
      feedbackItems.unshift({
        id: "FB-" + crypto.randomUUID().toUpperCase().slice(0, 8),
        messageId,
        conversationId,
        helpful,
        reason,
        questionPreview,
        answerPreview,
        createdAt: new Date().toISOString()
      });
    }

    res.json({ message: "Feedback saved. Thank you!", helpful });
  });

  // 7. HUMAN SUPPORT / BULK ENQUIRY ESCALATION API
  app.post("/api/chat/escalate", verifyCsrf, (req, res) => {
    const { user, ownerKey } = resolveChatIdentity(req, res, { createIfMissing: false });
    const name = sanitizeText(req.body?.name || user?.name, 80);
    const email = sanitizeText(req.body?.email || user?.email, 120);
    const phone = sanitizeText(req.body?.phone, 20);
    const sport = sanitizeText(req.body?.sport, 40);
    const summary = sanitizeText(req.body?.summary, 800);
    const conversationId = sanitizeText(req.body?.conversationId, 64);

    if (!name || !email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return res.status(400).json({
        message: "Please provide your name and a valid email address so our team can respond."
      });
    }

    let chatSummary = summary;
    if (!chatSummary && conversationId && conversations.has(conversationId)) {
      const conv = conversations.get(conversationId);
      const owned =
        (user && conv.userId === user.id) ||
        (ownerKey && conv.ownerKey === ownerKey);
      if (owned) {
        chatSummary = conv.messages
          .slice(-4)
          .map((m) => `${m.role === "user" ? "Customer" : "Disek"}: ${m.content.slice(0, 150)}`)
          .join("\n");
      }
    }

    const record = {
      id: "ENQ-" + crypto.randomUUID().toUpperCase().slice(0, 8),
      name,
      email,
      phone,
      sport: sport || "General",
      summary: chatSummary || "Customer requested human support assistance.",
      humanAgentOnline: false,
      supportEmail: BRAND.supportEmail,
      createdAt: new Date().toISOString()
    };
    supportEnquiries.unshift(record);
    if (supportEnquiries.length > 100) supportEnquiries.length = 100;

    res.status(201).json({
      message: `Support enquiry #${record.id} submitted. Live agents are currently offline — our team will follow up via ${BRAND.supportEmail}.`,
      enquiry: record
    });
  });

  // 8. AI 3D JERSEY DESIGN ASSISTANT INTERPRET ENDPOINT
  app.post("/api/ai/design/interpret", verifyCsrf, checkRateLimit, async (req, res) => {
    try {
      const sportSlug = sanitizeText(req.body?.sport || req.body?.sportSlug, 40).toLowerCase();
      const productId = sanitizeText(req.body?.garmentId || req.body?.productId, 80);
      const userPrompt = sanitizeText(req.body?.userPrompt, 800);
      const currentDesign = req.body?.currentDesign || {};
      const conversationHistory = Array.isArray(req.body?.conversationHistory)
        ? req.body.conversationHistory.slice(-6)
        : [];
      const preferredLanguage = sanitizeText(req.body?.language, 10) || "en";

      if (!userPrompt) {
        return res.status(400).json({ message: "Please describe the sportswear design you want." });
      }

      const sportConfig =
        indexer.sportConfigsBySlug.get(sportSlug) ||
        indexer.sportConfigsBySlug.get("cricket");

      if (!sportConfig) {
        return res.status(400).json({ message: "Unknown sport selected for 3D design." });
      }

      const product =
        (sportConfig.products || []).find((p) => p.id === productId) ||
        sportConfig.products?.[0];

      if (!product) {
        return res.status(400).json({ message: "Unknown garment selected for 3D design." });
      }

      const result = await interpretDesignPrompt({
        userPrompt,
        sportConfig,
        product,
        currentDesign,
        conversationHistory,
        preferredLanguage
      });

      totalAiDesigns += 1;

      res.json({
        success: true,
        sport: sportConfig.slug,
        garmentId: product.id,
        assistantMessage: result.assistantMessage,
        designChanges: result.designChanges,
        changeSummary: result.changeSummary,
        unsupportedRequests: result.unsupportedRequests
      });
    } catch (err) {
      const status = err?.statusCode || 500;
      const msg = err?.message || "Unable to interpret your 3D design request right now.";
      console.error("AI design interpret error:", msg);
      res.status(status).json({ success: false, message: msg });
    }
  });

  // =========================================================================
  // ADMIN CHATBOT KNOWLEDGE & ANALYTICS ENDPOINTS (requireAuth + requireAdmin)
  // =========================================================================

  app.get("/api/admin/chat/overview", requireAuth, requireAdmin, (req, res) => {
    const allConvs = Array.from(conversations.values()).sort((a, b) =>
      b.updatedAt.localeCompare(a.updatedAt)
    );
    const totalMessages = allConvs.reduce((acc, c) => acc + c.messages.length, 0);
    const helpfulCount = feedbackItems.filter((f) => f.helpful).length;
    const notHelpfulCount = feedbackItems.filter((f) => !f.helpful).length;

    res.json({
      analytics: {
        totalConversations: allConvs.length,
        totalMessages,
        totalAiDesigns,
        helpfulCount,
        notHelpfulCount,
        unansweredCount: unansweredQueries.length,
        failedCount: failedResponses.length,
        enquiryCount: supportEnquiries.length,
        aiConfigured: isGeminiConfigured()
      },
      conversations: allConvs.slice(0, 30).map((c) => ({
        id: c.id,
        title: c.title,
        language: c.language,
        isAuthenticatedUser: Boolean(c.userId),
        messageCount: c.messages.length,
        createdAt: c.createdAt,
        updatedAt: c.updatedAt,
        recentMessages: c.messages.slice(-4).map((m) => ({
          id: m.id,
          role: m.role,
          content: m.content.slice(0, 260),
          createdAt: m.createdAt
        }))
      })),
      unansweredQueries: unansweredQueries.slice(0, 40),
      feedback: feedbackItems.slice(0, 40),
      failedResponses: failedResponses.slice(0, 25),
      supportEnquiries: supportEnquiries.slice(0, 30)
    });
  });

  app.get("/api/admin/chat/knowledge", requireAuth, requireAdmin, (req, res) => {
    res.json(indexer.getAdminState());
  });

  app.post("/api/admin/chat/knowledge/sync", verifyCsrf, requireAuth, requireAdmin, async (req, res) => {
    try {
      const force = Boolean(req.body?.force);
      const summary = await indexer.syncKnowledgeIndex({ force, reason: "admin-manual" });
      res.json({
        message: "Knowledge base re-indexed.",
        summary,
        state: indexer.getAdminState()
      });
    } catch (err) {
      res.status(500).json({ message: err?.message || "Knowledge sync failed." });
    }
  });

  app.patch(
    "/api/admin/chat/knowledge/sources/:sourceKey",
    verifyCsrf,
    requireAuth,
    requireAdmin,
    async (req, res) => {
      const key = sanitizeText(req.params.sourceKey, 32);
      const src = indexer.sources[key];
      if (!src) {
        return res.status(404).json({ message: "Knowledge source not found." });
      }
      src.enabled = Boolean(req.body?.enabled);
      await indexer.syncKnowledgeIndex({ reason: `source-toggle:${key}` });
      res.json({
        message: `${src.label} ${src.enabled ? "enabled" : "disabled"}.`,
        state: indexer.getAdminState()
      });
    }
  );

  app.post("/api/admin/chat/knowledge/faq", verifyCsrf, requireAuth, requireAdmin, async (req, res) => {
    const question = sanitizeText(req.body?.question, 220);
    const answer = sanitizeText(req.body?.answer, 1500);
    const sportSlug = sanitizeText(req.body?.sportSlug, 40) || null;
    if (question.length < 5 || answer.length < 10) {
      return res.status(400).json({ message: "Question (min 5 chars) and answer (min 10 chars) are required." });
    }
    const faq = {
      id: "faq-" + crypto.randomUUID().toLowerCase().slice(0, 8),
      question,
      answer,
      sportSlug,
      enabled: true,
      updatedAt: new Date().toISOString()
    };
    indexer.faqs.unshift(faq);
    await indexer.syncKnowledgeIndex({ reason: "faq-created" });
    res.status(201).json({ message: "FAQ added and indexed.", faq, state: indexer.getAdminState() });
  });

  app.patch("/api/admin/chat/knowledge/faq/:id", verifyCsrf, requireAuth, requireAdmin, async (req, res) => {
    const faq = indexer.faqs.find((f) => f.id === req.params.id);
    if (!faq) {
      return res.status(404).json({ message: "FAQ entry not found." });
    }
    if (typeof req.body?.question === "string" && req.body.question.trim().length >= 5) {
      faq.question = sanitizeText(req.body.question, 220);
    }
    if (typeof req.body?.answer === "string" && req.body.answer.trim().length >= 10) {
      faq.answer = sanitizeText(req.body.answer, 1500);
    }
    if (typeof req.body?.enabled === "boolean") {
      faq.enabled = req.body.enabled;
    }
    faq.updatedAt = new Date().toISOString();
    await indexer.syncKnowledgeIndex({ reason: "faq-updated" });
    res.json({ message: "FAQ updated and re-indexed.", faq, state: indexer.getAdminState() });
  });

  app.delete("/api/admin/chat/knowledge/faq/:id", verifyCsrf, requireAuth, requireAdmin, async (req, res) => {
    const idx = indexer.faqs.findIndex((f) => f.id === req.params.id);
    if (idx === -1) {
      return res.status(404).json({ message: "FAQ entry not found." });
    }
    indexer.faqs.splice(idx, 1);
    await indexer.syncKnowledgeIndex({ reason: "faq-deleted" });
    res.json({ message: "FAQ deleted and index updated.", state: indexer.getAdminState() });
  });

  app.post("/api/admin/chat/knowledge/upload", verifyCsrf, requireAuth, requireAdmin, async (req, res) => {
    const title = sanitizeText(req.body?.title, 120);
    const filename = sanitizeText(req.body?.filename, 120);
    const content = typeof req.body?.content === "string" ? req.body.content.trim() : "";
    const sportSlug = sanitizeText(req.body?.sportSlug, 40) || null;

    const ext = filename.split(".").pop()?.toLowerCase() || "txt";
    if (!["txt", "md", "markdown", "json", "csv"].includes(ext)) {
      return res.status(400).json({
        message: "Only approved text knowledge files (.txt, .md, .json, .csv) are allowed."
      });
    }
    if (!title || content.length < 20 || content.length > 400000) {
      return res.status(400).json({
        message: "Provide a document title and content between 20 and 400,000 characters."
      });
    }

    const doc = {
      id: "doc-" + crypto.randomUUID().toLowerCase().slice(0, 8),
      title,
      filename: filename || `${title.toLowerCase().replace(/\s+/g, "-")}.txt`,
      sportSlug,
      content,
      enabled: true,
      uploadedAt: new Date().toISOString()
    };
    indexer.uploadedDocs.unshift(doc);
    const summary = await indexer.syncKnowledgeIndex({ reason: `doc-upload:${doc.filename}` });

    res.status(201).json({
      message: "Knowledge document uploaded and indexed.",
      summary,
      state: indexer.getAdminState()
    });
  });

  return { indexer };
}
