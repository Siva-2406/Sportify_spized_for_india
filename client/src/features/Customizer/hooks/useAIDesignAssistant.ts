import { useCallback, useEffect, useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import { aiDesignApi } from "../services/aiDesignApi";
import {
  applyAIDesignPatch,
  hasAIDesignChanges,
  type AIDesignPatch
} from "../utils/aiDesignMerge";
import type { CustomizationDesign } from "../types/customization.types";

export interface AIDesignTurn {
  id: string;
  role: "user" | "assistant";
  content: string;
  changeSummary?: string[];
  unsupportedRequests?: string[];
}

interface UseAIDesignAssistantArgs {
  design: CustomizationDesign;
  sportSlug: string;
  productId: string;
  updateDesign: (
    updater:
      | Partial<CustomizationDesign>
      | ((curr: CustomizationDesign) => CustomizationDesign)
  ) => void;
  onShowToast?: (message: string, type?: "success" | "error" | "info") => void;
}

export function useAIDesignAssistant({
  design,
  sportSlug,
  productId,
  updateDesign,
  onShowToast
}: UseAIDesignAssistantArgs) {
  const { i18n } = useTranslation();
  const [prompt, setPrompt] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [lastPrompt, setLastPrompt] = useState("");
  const [turns, setTurns] = useState<AIDesignTurn[]>([]);
  const [isPreviewPending, setIsPreviewPending] = useState(false);
  const [latestPatch, setLatestPatch] = useState<AIDesignPatch | null>(null);
  const [latestSummary, setLatestSummary] = useState<string[]>([]);
  const [latestUnsupported, setLatestUnsupported] = useState<string[]>([]);

  const baselineDesignRef = useRef<CustomizationDesign | null>(null);
  const abortRef = useRef<AbortController | null>(null);
  const inFlightRef = useRef(false);

  // Abort pending request on unmount
  useEffect(() => {
    return () => {
      abortRef.current?.abort();
    };
  }, []);

  // Reset preview baseline if sport or product changes underneath
  useEffect(() => {
    abortRef.current?.abort();
    setLastPrompt("");
    baselineDesignRef.current = null;
    setIsPreviewPending(false);
    setLatestPatch(null);
    setLatestSummary([]);
    setLatestUnsupported([]);
    setTurns([]);
    setError("");
  }, [sportSlug, productId]);

  const submitPrompt = useCallback(
    async (rawPrompt?: string, { isRegenerate = false } = {}) => {
      const textToSend = (rawPrompt !== undefined ? rawPrompt : prompt).trim();
      if (!textToSend || inFlightRef.current) return;

      inFlightRef.current = true;
      setLoading(true);
      setError("");
      setLastPrompt(textToSend);

      abortRef.current?.abort();
      const controller = new AbortController();
      abortRef.current = controller;

      // Capture baseline before first un-applied AI preview so Undo AI Changes restores cleanly
      if (!baselineDesignRef.current) {
        baselineDesignRef.current = design;
      }

      const designSource = isRegenerate && baselineDesignRef.current
        ? baselineDesignRef.current
        : design;

      const historyPayload = turns.slice(-6).map((t) => ({
        role: t.role,
        content: t.content
      }));

      try {
        const res = await aiDesignApi.interpretDesign(
          {
            sport: sportSlug,
            garmentId: productId,
            userPrompt: textToSend,
            currentDesign: {
              colours: designSource.colours,
              patternId: designSource.patternId,
              sleeveStyle: designSource.sleeveStyle,
              collarStyle: designSource.collarStyle,
              fit: designSource.fit,
              fabric: designSource.fabric,
              size: designSource.size,
              text: {
                teamName: designSource.text?.teamName,
                playerName: designSource.text?.playerName,
                playerNumber: designSource.text?.playerNumber,
                colour: designSource.text?.colour
              },
              logos: (designSource.logos || []).map(({ id, name, placement, x, y, scale }) => ({
                id,
                name,
                placement,
                x,
                y,
                scale
              }))
            },
            conversationHistory: historyPayload,
            language: i18n.language || "en"
          },
          controller.signal
        );
        if (controller.signal.aborted) return;
        const patch: AIDesignPatch = res?.designChanges || {};
        const changeSummary: string[] = Array.isArray(res?.changeSummary)
          ? res.changeSummary
          : [];
        const unsupportedRequests: string[] = Array.isArray(res?.unsupportedRequests)
          ? res.unsupportedRequests
          : [];
        const assistantMessage =
          res?.assistantMessage || "Updated your 3D sportswear design preview.";

        if (hasAIDesignChanges(patch)) {
          updateDesign((curr) =>
            applyAIDesignPatch(isRegenerate && baselineDesignRef.current ? baselineDesignRef.current : curr, patch)
          );
          setIsPreviewPending(true);
        } else {
          // No valid garment changes — drop unused baseline if no preview was active
          if (!isPreviewPending) {
            baselineDesignRef.current = null;
          }
        }

        setLatestPatch(patch);
        setLatestSummary(changeSummary);
        setLatestUnsupported(unsupportedRequests);

        const stamp = Date.now().toString(36);
        setTurns((prev) => [
          ...prev,
          { id: `u-${stamp}`, role: "user", content: textToSend },
          {
            id: `a-${stamp}`,
            role: "assistant",
            content: assistantMessage,
            changeSummary,
            unsupportedRequests
          }
        ]);

        if (rawPrompt === undefined && !isRegenerate) {
          setPrompt("");
        }
      } catch (err: any) {
        if (err?.name !== "AbortError") {
          setError(err?.message || "Unable to interpret your 3D design right now.");
          if (!isPreviewPending) {
            baselineDesignRef.current = null;
          }
        }
      } finally {
        inFlightRef.current = false;
        setLoading(false);
      }
    },
    [design, i18n.language, isPreviewPending, productId, prompt, sportSlug, turns, updateDesign]
  );

  const applyPreview = useCallback(() => {
    baselineDesignRef.current = null;
    setIsPreviewPending(false);
    onShowToast?.("AI 3D design applied to your customizer.", "success");
  }, [onShowToast]);

  const undoPreview = useCallback(() => {
    if (!baselineDesignRef.current) return;
    const restored = baselineDesignRef.current;
    baselineDesignRef.current = null;
    setIsPreviewPending(false);
    setLatestPatch(null);
    setLatestSummary([]);
    setLatestUnsupported([]);
    updateDesign(restored);
    onShowToast?.("Reverted AI preview changes.", "info");
  }, [onShowToast, updateDesign]);

  const regenerate = useCallback(() => {
    if (!lastPrompt) return;
    submitPrompt(lastPrompt, { isRegenerate: true });
  }, [lastPrompt, submitPrompt]);

  const clearAssistant = useCallback(() => {
    setPrompt("");
    setError("");
    setTurns([]);
    setLatestSummary([]);
    setLatestUnsupported([]);
    setLatestPatch(null);
  }, []);

  return {
    prompt,
    setPrompt,
    loading,
    error,
    lastPrompt,
    turns,
    isPreviewPending,
    latestPatch,
    latestSummary,
    latestUnsupported,
    submitPrompt,
    applyPreview,
    undoPreview,
    regenerate,
    clearAssistant
  };
}
