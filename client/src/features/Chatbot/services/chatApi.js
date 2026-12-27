import { API_BASE, apiRequest } from "../../../services/apiClient";

export const chatApi = {
  getSuggestions(signal) {
    return apiRequest("/api/chat/suggestions", { signal });
  },

  getHistory(conversationId = "", signal) {
    const qs = conversationId
      ? `?conversationId=${encodeURIComponent(conversationId)}`
      : "";
    return apiRequest(`/api/chat/history${qs}`, { signal });
  },

  startNewConversation(language = "en") {
    return apiRequest("/api/chat/new", {
      method: "POST",
      body: { language }
    });
  },

  clearHistory(conversationId = "") {
    const qs = conversationId
      ? `?conversationId=${encodeURIComponent(conversationId)}`
      : "";
    return apiRequest(`/api/chat/history${qs}`, {
      method: "DELETE"
    });
  },

  submitFeedback({ messageId, conversationId, helpful, reason = "" }) {
    return apiRequest("/api/chat/feedback", {
      method: "POST",
      body: { messageId, conversationId, helpful, reason }
    });
  },

  escalateToSupport(payload) {
    return apiRequest("/api/chat/escalate", {
      method: "POST",
      body: payload
    });
  },

  async streamMessage(
    { message, conversationId, language, history },
    { onMeta, onChunk, onDone, onError, signal } = {}
  ) {
    const response = await fetch(`${API_BASE}/api/chat/message`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "X-Requested-With": "XMLHttpRequest"
      },
      credentials: "include",
      signal,
      body: JSON.stringify({
        message,
        conversationId,
        language,
        ...(Array.isArray(history) && history.length > 0 ? { history } : {}),
        stream: true
      })
    });

    if (!response.ok) {
      let msg = "Unable to reach Disek right now.";
      let code = null;

      try {
        const data = await response.json();

        if (data?.message) msg = data.message;
        if (data?.code) code = data.code;
      } catch {
        // Ignore JSON parse error
      }

      const err = new Error(msg);
      err.status = response.status;
      err.code = code;

      throw err;
    }

    const contentType = response.headers.get("content-type") || "";
    if (!contentType.includes("text/event-stream") || !response.body) {
      const json = await response.json();
      if (onMeta) onMeta(json);
      if (onChunk && json?.message?.content) onChunk(json.message.content);
      if (onDone) {
        onDone({
          messageId: json?.message?.id,
          conversationId: json?.conversationId,
          fullText: json?.message?.content || json?.reply || ""
        });
      }
      return;
    }

    const reader = response.body.getReader();
    const decoder = new TextDecoder("utf-8");
    let buffer = "";

    const dispatchBlock = (block) => {
      const lines = block.split("\n");
      let eventName = "message";
      const dataLines = [];
      for (const line of lines) {
        if (line.startsWith("event:")) {
          eventName = line.slice(6).trim();
        } else if (line.startsWith("data:")) {
          dataLines.push(line.slice(5).trim());
        }
      }
      if (dataLines.length === 0) return;
      const rawData = dataLines.join("\n");
      let parsed = null;
      try {
        parsed = JSON.parse(rawData);
      } catch {
        parsed = { text: rawData };
      }

      if (eventName === "meta" && onMeta) onMeta(parsed);
      else if (eventName === "chunk" && onChunk) onChunk(parsed?.text || "");
      else if (eventName === "done" && onDone) onDone(parsed);
      else if (eventName === "error") {
        const err = new Error(parsed?.message || "Disek encountered an error.");
        err.code = parsed?.code;
        if (onError) onError(err);
        else throw err;
      }
    };

    while (true) {
      const { value, done } = await reader.read();
      if (done) break;
      buffer += decoder.decode(value, { stream: true });
      let sepIndex = buffer.indexOf("\n\n");
      while (sepIndex !== -1) {
        const block = buffer.slice(0, sepIndex).trim();
        buffer = buffer.slice(sepIndex + 2);
        if (block) dispatchBlock(block);
        sepIndex = buffer.indexOf("\n\n");
      }
    }

    if (buffer.trim()) {
      dispatchBlock(buffer.trim());
    }
  }
};
