import { apiRequest } from "../../../services/apiClient";

export const aiDesignApi = {
  interpretDesign(
    {
      sport,
      garmentId,
      userPrompt,
      currentDesign,
      conversationHistory = [],
      language = "en"
    },
    signal
  ) {
    return apiRequest("/api/ai/design/interpret", {
      method: "POST",
      signal,
      body: {
        sport,
        garmentId,
        userPrompt,
        currentDesign,
        conversationHistory,
        language
      }
    });
  }
};
