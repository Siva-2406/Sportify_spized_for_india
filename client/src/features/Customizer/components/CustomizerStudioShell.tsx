import { useEffect, useMemo, useRef, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useTranslation } from "react-i18next";
import {
  ArrowLeft,
  Undo2,
  Redo2,
  RotateCcw,
  Bookmark,
  Download,
  ShoppingBag,
  Palette,
  Grid,
  Type,
  Image as ImageIcon,
  Shirt,
  Sliders,
  Users,
  Plus,
  Trash2,
  Repeat,
  FileJson,
  ShieldCheck,
  Award,
  Copy,
  Pencil,
  Check,
  X,
  Sparkles
} from "lucide-react";
import { ModelViewer } from "../engine/ModelViewer/ModelViewer";
import { FABRIC_PROFILES } from "../engine/MaterialManager/MaterialManager";
import {
  POLO_GLB_ATTRIBUTION,
  shouldUsePoloGlbModel
} from "../engine/ModelLoader/poloGlbMaterials";
import type { GlbInspectionReport } from "../engine/ModelLoader/poloGlbMaterials";
import { ColourPicker } from "./ColourPicker/ColourPicker";
import { PatternPicker } from "./PatternPicker/PatternPicker";
import { TextEditor } from "./TextEditor/TextEditor";
import { LogoUploader } from "./LogoUploader/LogoUploader";
import { PreviewControls } from "./PreviewControls/PreviewControls";
import { ValidationReportModal } from "./ValidationReportModal";
import { AIDesignAssistant } from "./AIDesignAssistant";
import {
  calculateDesignPricing,
  createInitialDesign,
  findDuplicateRosterNumber,
  normalizeDesignColours,
  useCustomizerStore
} from "../store/customizerStore";
import {
  buildCartPayloadFromDesign,
  downloadDataUrl,
  downloadDesignSpecJson
} from "../services/designExportService";
import {
  useCart,
  useToast,
  useUserLibrary,
  useCatalogue
} from "../../../hooks";
import { formatINR } from "../../../utils/formatters";
import { getSizeChartForGarment } from "../../../constants/sizeCharts";
import {
  CATEGORY_LIST,
  getCustomerCategoryMeta,
  getFitsForProductAndCategory,
  getSizesForProductAndCategory
} from "../../../constants/customerCategories.js";
import type { CustomerCategoryId, MaterialRegionId } from "../types/garment.types";
import type { TeamRosterEntry } from "../types/customization.types";
import "../styles/customizer.css";

const TABS = [
  { id: "ai", label: "AI Design", labelKey: "customizer.aiDesign", icon: Sparkles },
  { id: "garment", label: "Garment", labelKey: "common.details", icon: Shirt },
  { id: "colours", label: "Colours", labelKey: "customizer.colours", icon: Palette },
  { id: "patterns", label: "Patterns", labelKey: "customizer.pattern", icon: Grid },
  { id: "text", label: "Text", labelKey: "customizer.teamText", icon: Type },
  { id: "logos", label: "Logos", labelKey: "customizer.logos", icon: ImageIcon },
  { id: "fabric", label: "Fabric", labelKey: "customizer.fabric", icon: Sliders },
  { id: "team", label: "Team Roster", labelKey: "customizer.roster", icon: Users }
];

interface CustomizerStudioShellProps {
  sportConfig: any;
  initialProduct?: any;
  initialSavedDesign?: any;
}

export function CustomizerStudioShell({
  sportConfig,
  initialProduct,
  initialSavedDesign
}: CustomizerStudioShellProps) {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const { addItem } = useCart();
  const { showToast } = useToast();
  const { saveDesign, cloudDesigns, designBusy, designsLoading } = useUserLibrary();
  const savedIdRef = useRef<string | undefined>(initialSavedDesign?.designId);
  const savingRef = useRef(false);
  const [savingDraft, setSavingDraft] = useState(false);
  const { sports } = useCatalogue();

  const ALL_SPORTS = sports.filter(
    (sport) => sport.products.length > 0
  );
  const startDesign = useMemo(() => {
    if (initialSavedDesign) return initialSavedDesign;
    return createInitialDesign(sportConfig, initialProduct, sportConfig.templates[0]);
  }, [sportConfig, initialProduct, initialSavedDesign]);

  const design = useCustomizerStore((s) => s.design) || startDesign;
  const history = useCustomizerStore((s) => s.history);
  const historyIndex = useCustomizerStore((s) => s.historyIndex);
  const recentColours = useCustomizerStore((s) => s.recentColours);
  const activeTab = useCustomizerStore((s) => s.activeTab);
  const activeZone = useCustomizerStore((s) => s.activeZone);
  const cameraView = useCustomizerStore((s) => s.cameraView);
  const viewTrigger = useCustomizerStore((s) => s.viewTrigger);
  const viewMode = useCustomizerStore((s) => s.viewMode);
  const lightingPreset = useCustomizerStore((s) => s.lightingPreset);
  const autoRotate = useCustomizerStore((s) => s.autoRotate);
  const validationDrawerOpen = useCustomizerStore((s) => s.validationDrawerOpen);
  const preferPoloGlb = useCustomizerStore((s) => s.preferPoloGlb);
  const glbDiagnosticMode = useCustomizerStore((s) => s.glbDiagnosticMode);
  const inspectedMaterialName = useCustomizerStore((s) => s.inspectedMaterialName);

  const initDesign = useCustomizerStore((s) => s.initDesign);
  const updateDesign = useCustomizerStore((s) => s.updateDesign);
  const setCustomerCategory = useCustomizerStore((s) => s.setCustomerCategory);
  const setColourZone = useCustomizerStore((s) => s.setColourZone);
  const updateText = useCustomizerStore((s) => s.updateText);
  const addLogo = useCustomizerStore((s) => s.addLogo);
  const updateLogo = useCustomizerStore((s) => s.updateLogo);
  const removeLogo = useCustomizerStore((s) => s.removeLogo);
  const duplicateLogo = useCustomizerStore((s) => s.duplicateLogo);
  const moveLogoLayer = useCustomizerStore((s) => s.moveLogoLayer);
  const addRosterPlayer = useCustomizerStore((s) => s.addRosterPlayer);
  const updateRosterPlayer = useCustomizerStore((s) => s.updateRosterPlayer);
  const duplicateRosterPlayer = useCustomizerStore((s) => s.duplicateRosterPlayer);
  const toggleCaptainRosterPlayer = useCustomizerStore((s) => s.toggleCaptainRosterPlayer);
  const removeRosterPlayer = useCustomizerStore((s) => s.removeRosterPlayer);
  const undo = useCustomizerStore((s) => s.undo);
  const redo = useCustomizerStore((s) => s.redo);
  const resetDesign = useCustomizerStore((s) => s.resetDesign);
  const setActiveTab = useCustomizerStore((s) => s.setActiveTab);
  const setActiveZone = useCustomizerStore((s) => s.setActiveZone);
  const focusView = useCustomizerStore((s) => s.focusView);
  const setViewMode = useCustomizerStore((s) => s.setViewMode);
  const setLightingPreset = useCustomizerStore((s) => s.setLightingPreset);
  const toggleAutoRotate = useCustomizerStore((s) => s.toggleAutoRotate);
  const setValidationDrawerOpen = useCustomizerStore((s) => s.setValidationDrawerOpen);
  const setPreferPoloGlb = useCustomizerStore((s) => s.setPreferPoloGlb);
  const setGlbDiagnosticMode = useCustomizerStore((s) => s.setGlbDiagnosticMode);
  const setInspectedMaterialName = useCustomizerStore((s) => s.setInspectedMaterialName);

  useEffect(() => {
    initDesign(startDesign);
  }, [initDesign, startDesign]);

  const [isFullscreen, setIsFullscreen] = useState(false);
  const [designTitle, setDesignTitle] = useState(startDesign.title || `${sportConfig.name} Custom Kit`);
  const [showSizeGuide, setShowSizeGuide] = useState(false);
  const [rosterDraft, setRosterDraft] = useState({
    name: "",
    number: "",
    size: "M",
    isCaptain: false
  });
  const [preventDuplicateNumbers, setPreventDuplicateNumbers] = useState(true);
  const [rosterError, setRosterError] = useState("");
  const [editingRosterId, setEditingRosterId] = useState<string | null>(null);
  const [editDraft, setEditDraft] = useState({ name: "", number: "", size: "M" });
  const [zoomStepTrigger, setZoomStepTrigger] = useState({ dir: 0, seq: 0 });
  const [glbInspection, setGlbInspection] = useState<GlbInspectionReport | null>(null);

  useEffect(() => {
    setDesignTitle(startDesign.title || `${sportConfig.name} Custom Kit`);
  }, [startDesign.title, sportConfig.name]);

  const snapshotFnRef = useRef<(() => string | null) | null>(null);
  const stageRef = useRef<HTMLElement | null>(null);

  const canUndo = historyIndex > 0;
  const canRedo = historyIndex < history.length - 1;

  const activeProduct = useMemo(
    () =>
      sportConfig.products.find((p: any) => p.id === design.productId) ||
      sportConfig.products[0],
    [sportConfig.products, design.productId]
  );

  const isBottomGarment = ["shorts", "trousers", "skirt", "jammers"].includes(
    design.garmentType
  );
  const isSwimwear = ["swimsuit", "jammers"].includes(design.garmentType);
  const isSleeveless =
    design.garmentType === "singlet" ||
    design.garmentType === "dress" ||
    design.sleeveStyle === "sleeveless";
  const isPoloGlbActive = shouldUsePoloGlbModel(
    design.garmentType,
    preferPoloGlb,
    design.sleeveStyle,
    design.collarStyle
  );
  const isPremiumFull =
    isPoloGlbActive &&
    design.garmentType === "jersey" &&
    design.sleeveStyle === "full" &&
    ["round", "v", "vneck", "v-neck"].includes(
      (design.collarStyle ?? "").toLowerCase()
    );

  const isBinaryClothJersey =
    isPoloGlbActive &&
    design.garmentType === "jersey" &&
    ["half", "sleeveless"].includes(
      design.sleeveStyle ?? ""
    ) &&
    ["round", "v", "vneck", "v-neck"].includes(
      (design.collarStyle ?? "").toLowerCase()
    );

  const modelAttribution = isPremiumFull
    ? {
      title: "Sweater Pack (adapted by Sportify Studio)",
      author: "MadeByYeshe",
      license: "CC BY 4.0",
      sourceUrl: "https://skfb.ly/pCGWO",
      authorUrl: "https://sketchfab.com/MadeByYeshe",
      licenseUrl: "https://creativecommons.org/licenses/by/4.0/"
    }
    : isBinaryClothJersey
      ? {
        title: "Men Regular Apparel Fit Sporty T-Shirt (adapted by Sportify Studio)",
        author: "BINARYCLOTH",
        license: "CC BY 4.0",
        sourceUrl: "https://sketchfab.com/3d-models/men-regular-apparel-fit-sporty-t-shirt-4d055bb8c1e04549a4b2dac7b27ebb2c",
        authorUrl: "https://sketchfab.com/binaryclothofficial",
        licenseUrl: "https://creativecommons.org/licenses/by/4.0/"
      }
      : POLO_GLB_ATTRIBUTION;

  const canTogglePoloGlb = shouldUsePoloGlbModel(
    design.garmentType,
    true,
    design.sleeveStyle,
    design.collarStyle
  );
  const colourZones = useMemo(() => {
    if (isPoloGlbActive) {
      return [
        { id: "body", label: "Front Body" },
        { id: "back", label: "Back Body" },
        { id: "leftSleeve", label: "Left Sleeve" },
        { id: "rightSleeve", label: "Right Sleeve" },
        { id: "cuffs", label: "Lower Sleeve Panels" },
        { id: "collar", label: "Collar" },
        { id: "placket", label: "Front Placket" },
        { id: "buttons", label: "Buttons" },
        { id: "pocket", label: "Chest Pocket" },
        { id: "secondary", label: "Pattern Accent" }
      ];
    }
    if (isBottomGarment) {
      return [
        { id: "body", label: "Main Body" },
        { id: "waistband", label: "Waistband" },
        { id: "sidePanels", label: "Side Stripes" },
        { id: "secondary", label: "Pattern Accent" },
        { id: "trim", label: "Hem Trim" }
      ];
    }
    if (design.garmentType === "swimsuit") {
      return [
        { id: "body", label: "Front Suit" },
        { id: "back", label: "Back Suit" },
        { id: "collar", label: "Racer Straps" },
        { id: "sidePanels", label: "Side Panels" },
        { id: "secondary", label: "Pattern & Cap" },
        { id: "trim", label: "Leg & Cap Trim" }
      ];
    }
    if (design.garmentType === "dress") {
      return [
        { id: "body", label: "Front Bodice & Skirt" },
        { id: "back", label: "Back Bodice" },
        { id: "collar", label: "Neckline Trim" },
        { id: "waistband", label: "Waist Seam" },
        { id: "sidePanels", label: "Side Panels" },
        { id: "secondary", label: "Pattern Accent" },
        { id: "trim", label: "Skirt Hem Trim" }
      ];
    }
    const zones = [
      { id: "body", label: "Front Body" },
      { id: "back", label: "Back Body" },
      { id: "collar", label: "Collar / Neck" },
      { id: "sidePanels", label: "Side Panels" },
      { id: "shoulders", label: "Shoulders" },
      { id: "secondary", label: "Pattern Accent" },
      { id: "trim", label: "Waist Hem Trim" }
    ];
    if (!isSleeveless) {
      zones.splice(
        2,
        0,
        { id: "leftSleeve", label: "Left Sleeve" },
        { id: "rightSleeve", label: "Right Sleeve" },
        { id: "cuffs", label: "Sleeve Cuffs" }
      );
    }
    return zones;
  }, [isPoloGlbActive, isBottomGarment, design.garmentType, isSleeveless]);

  const liveProduct = sportConfig.products.find(
    (p: any) => p.id === design.productId
  );

  const pricedDesign = useMemo(() => ({
    ...design,
    basePrice: liveProduct?.price ?? design.basePrice
  }), [design, liveProduct]);

  const pricing = useMemo(
    () => calculateDesignPricing(pricedDesign),
    [pricedDesign]
  );
  const activeCategory = (design.customerCategory || "men") as CustomerCategoryId;
  const activeCategoryMeta = getCustomerCategoryMeta(activeCategory);
  const categorySizes = useMemo(
    () => getSizesForProductAndCategory(activeProduct, activeCategory),
    [activeProduct, activeCategory]
  );
  const categoryFits = useMemo(
    () => getFitsForProductAndCategory(activeProduct, activeCategory),
    [activeProduct, activeCategory]
  );
  const sizeChart = useMemo(
    () => getSizeChartForGarment(design.garmentType, activeCategory),
    [design.garmentType, activeCategory]
  );

  useEffect(() => {
    setRosterDraft((prev) =>
      categorySizes.includes(prev.size)
        ? prev
        : { ...prev, size: categorySizes[Math.min(2, categorySizes.length - 1)] || "M" }
    );
  }, [categorySizes]);

  function handleSelectCategory(catId: CustomerCategoryId) {
    if (catId === activeCategory) return;
    const result = setCustomerCategory(catId, activeProduct);
    const meta = getCustomerCategoryMeta(catId);
    if (result?.sizeAdjusted) {
      showToast(
        `Switched silhouette to ${meta.label} · Size mapped ${result.previousSize} → ${result.nextSize} (customization kept)`,
        "info"
      );
    } else {
      showToast(`Switched 3D silhouette to ${meta.label}`, "info");
    }
  }

  function handleSelectGarment(prod: any) {
    const nextSizes = getSizesForProductAndCategory(prod, activeCategory);
    const nextFits = getFitsForProductAndCategory(prod, activeCategory);
    updateDesign((curr) => ({
      ...curr,
      productId: prod.id,
      backendProductId: prod.backendProductId,
      productName: prod.name,
      basePrice: prod.price,
      garmentType: prod.garmentType,
      fit: nextFits.includes(curr.fit) ? curr.fit : nextFits[0] || curr.fit,
      sleeveStyle: prod.sleeveOptions?.[0] || "half",
      collarStyle: prod.collarOptions?.[0] || "round",
      fabric: prod.defaultFabric || curr.fabric,
      size: nextSizes.includes(curr.size) ? curr.size : nextSizes[0] || "M"
    }));
    setActiveZone("body");
  }

  function handleApplyTemplate(tpl: any) {
    updateDesign((curr) => ({
      ...curr,
      title: `${sportConfig.name} — ${tpl.name}`,
      patternId: tpl.patternId,
      colours: normalizeDesignColours({
        ...curr.colours,
        ...tpl.colours,
        back: tpl.colours.back || tpl.colours.body,
        leftSleeve: tpl.colours.leftSleeve || tpl.colours.sleeves || tpl.colours.body,
        rightSleeve: tpl.colours.rightSleeve || tpl.colours.sleeves || tpl.colours.body,
        cuffs: tpl.colours.cuffs || tpl.colours.trim || curr.colours.cuffs
      }),
      text: {
        ...curr.text,
        teamName: tpl.sampleTeam || curr.text.teamName,
        colour: tpl.textColour || curr.text.colour
      }
    }));
    setDesignTitle(`${sportConfig.name} — ${tpl.name}`);
    showToast(`Applied "${tpl.name}" template`, "success");
  }

  function handleToggleFullscreen() {
    if (!stageRef.current) return;
    if (!document.fullscreenElement) {
      stageRef.current.requestFullscreen?.().catch(() => { });
      setIsFullscreen(true);
    } else {
      document.exitFullscreen?.().catch(() => { });
      setIsFullscreen(false);
    }
  }

  async function handleSaveDesign() {
    if (savingRef.current || designBusy || designsLoading) return;
    if (!liveProduct) {
      showToast("This product is currently unavailable.", "error");
      return;
    }
    savingRef.current = true;
    setSavingDraft(true);
    try {
      const preview = snapshotFnRef.current?.() || null;
      const logos = await Promise.all((pricedDesign.logos || []).map(async (logo: any) => {
        if (!cloudDesigns || !/^data:image\/svg\+xml[;,]/i.test(logo.dataUrl)) return logo;
        const img = new Image();
        await new Promise<void>((resolve, reject) => {
          img.onload = () => resolve();
          img.onerror = () => reject(new Error("Unable to convert SVG logo."));
          img.src = logo.dataUrl;
        });
        const w = img.naturalWidth, h = img.naturalHeight;
        if (!w || !h) throw new Error("Invalid SVG dimensions.");
        const ratio = Math.min(1, 1024 / Math.max(w, h));
        const canvas = document.createElement("canvas");
        canvas.width = Math.max(1, Math.round(w * ratio));
        canvas.height = Math.max(1, Math.round(h * ratio));
        const ctx = canvas.getContext("2d");
        if (!ctx) throw new Error("Image conversion unavailable.");
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
        return { ...logo, mimeType: "image/png", dataUrl: canvas.toDataURL("image/png") };
      }));
      const entry = await saveDesign({
        ...pricedDesign,
        designId: savedIdRef.current,
        title: designTitle.trim() || `${sportConfig.name} Custom Design`,
        logos,
        previewDataUrl: preview
      });
      if (!entry?.designId) throw new Error("Save was not confirmed.");
      savedIdRef.current = entry.designId;
      showToast(cloudDesigns ? "Design saved to your account." : "Design saved to your browser library.", "success");
    } catch (error) {
      showToast(error instanceof Error ? error.message : "Unable to save design.", "error");
    } finally {
      savingRef.current = false;
      setSavingDraft(false);
    }
  }

  function handleDownloadPreview() {
    const dataUrl = snapshotFnRef.current?.();
    if (!dataUrl) {
      showToast("Switch to 3D View to download a high-res snapshot.", "error");
      return;
    }
    downloadDataUrl(
      dataUrl,
      `${sportConfig.slug}-${design.garmentType}-sportify-india.png`
    );
    showToast("Design preview downloaded!", "success");
  }

  function handleExportJson() {
    downloadDesignSpecJson({
      ...pricedDesign,
      title: designTitle
    });
    showToast("Customization specification JSON exported.", "success");
  }

  function handleAddToCart() {
    if (!liveProduct) {
      showToast(
        "This product is currently unavailable.",
        "error"
      );
      return;
    }

    const preview = snapshotFnRef.current?.() || null;

    const payload = buildCartPayloadFromDesign(
      { ...pricedDesign, title: designTitle },
      preview
    );

    addItem(payload);

    showToast(
      `Added ${payload.productName} to cart`,
      "success"
    );

    navigate("/cart");
  }

  function handleAddRosterRow() {
    setRosterError("");
    const cleanName = rosterDraft.name.trim().toUpperCase();
    const cleanNum = rosterDraft.number.trim();
    if (!cleanName && !cleanNum) {
      setRosterError("Enter a player name or jersey number.");
      return;
    }
    if (preventDuplicateNumbers && cleanNum) {
      const conflict = findDuplicateRosterNumber(design.teamRoster || [], cleanNum);
      if (conflict) {
        setRosterError(
          `Jersey #${cleanNum} is already assigned to ${conflict.name || "another player"}.`
        );
        return;
      }
    }
    addRosterPlayer({
      id:
        typeof crypto !== "undefined" && crypto.randomUUID
          ? crypto.randomUUID()
          : `player-${Date.now()}`,
      name: cleanName,
      number: cleanNum,
      size: rosterDraft.size,
      isCaptain: rosterDraft.isCaptain
    });
    setRosterDraft({
      name: "",
      number: "",
      size: rosterDraft.size,
      isCaptain: false
    });
  }

  function handleStartEditRoster(player: TeamRosterEntry) {
    setRosterError("");
    setEditingRosterId(player.id);
    setEditDraft({
      name: player.name || "",
      number: player.number || "",
      size: player.size || "M"
    });
  }

  function handleSaveRosterEdit(id: string) {
    setRosterError("");
    const cleanNum = editDraft.number.trim();
    if (preventDuplicateNumbers && cleanNum) {
      const conflict = findDuplicateRosterNumber(design.teamRoster || [], cleanNum, id);
      if (conflict) {
        setRosterError(
          `Jersey #${cleanNum} is already assigned to ${conflict.name || "another player"}.`
        );
        return;
      }
    }
    updateRosterPlayer(id, {
      name: editDraft.name.trim().toUpperCase(),
      number: cleanNum,
      size: editDraft.size
    });
    setEditingRosterId(null);
  }

  return (
    <div className="cust-studio">
      {/* Top Studio Header Strip */}
      <div className="cust-topbar">
        <div className="cust-topbar-left">
          <Link to={`/sports/${sportConfig.slug}`} className="cust-back-link">
            <ArrowLeft size={16} />
            {sportConfig.name} Store
          </Link>
          <span className="cust-divider">/</span>
          <select
            aria-label="Switch Sport"
            className="cust-sport-switcher"
            value={sportConfig.slug}
            onChange={(e) => navigate(`/customize/${e.target.value}`)}
          >
            {ALL_SPORTS.map((s) => (
              <option key={s.slug} value={s.slug}>
                {s.name}
              </option>
            ))}
          </select>
          <input
            type="text"
            aria-label="Design title"
            className="cust-title-input"
            value={designTitle}
            onChange={(e) => setDesignTitle(e.target.value)}
          />
        </div>

        <div className="cust-topbar-meta">
          <span>{sportConfig.name} 3D Studio</span>
          <span>·</span>
          <span>{activeCategoryMeta.shortLabel}</span>
          <span>·</span>
          <span>{activeProduct.name}</span>
          <span>·</span>
          <span className="tabular-nums">
            {formatINR(pricing.unitPrice)}
            {design.teamRoster?.length > 0
              ? " / player (avg.)"
              : " / unit"}
          </span>
          <button
            type="button"
            className={`cust-ai-topbar-btn ${activeTab === "ai" ? "active" : ""}`}
            onClick={() => setActiveTab("ai")}
          >
            <Sparkles size={14} />
            {t("customizer.aiDesign", { defaultValue: "AI Design" })}
          </button>
          <button
            type="button"
            className="cust-audit-btn"
            onClick={() => setValidationDrawerOpen(true)}
          >
            <ShieldCheck size={14} />
            15-Sport 3D Audit
          </button>
        </div>
      </div>

      {/* 7-Step Guided Workflow Strip */}
      <div className="cust-stepper-strip" aria-label="7-step customization workflow">
        <button
          type="button"
          className="cust-step-item done"
          onClick={() => navigate("/sports")}
        >
          <span className="cust-step-num">1</span>
          <span>Sport: {sportConfig.name}</span>
        </button>
        <button
          type="button"
          className={`cust-step-item ${activeTab === "garment" ? "active" : "done"}`}
          onClick={() => setActiveTab("garment")}
        >
          <span className="cust-step-num">2</span>
          <span>Category: {activeCategoryMeta.shortLabel}</span>
        </button>
        <button
          type="button"
          className={`cust-step-item ${activeTab === "garment" ? "active" : "done"}`}
          onClick={() => setActiveTab("garment")}
        >
          <span className="cust-step-num">3</span>
          <span>Garment</span>
        </button>
        <button
          type="button"
          className={`cust-step-item ${activeTab === "garment" ? "active" : "done"}`}
          onClick={() => {
            setActiveTab("garment");
            setShowSizeGuide(true);
          }}
        >
          <span className="cust-step-num">4</span>
          <span>Size: {design.size}</span>
        </button>
        <button
          type="button"
          className={`cust-step-item ${["ai", "colours", "patterns", "text", "logos", "fabric", "team"].includes(activeTab)
            ? "active"
            : ""
            }`}
          onClick={() => setActiveTab("colours")}
        >
          <span className="cust-step-num">5</span>
          <span>Customize</span>
        </button>
        <button
          type="button"
          className="cust-step-item"
          onClick={() => focusView("threeQuarter")}
        >
          <span className="cust-step-num">6</span>
          <span>3D Preview</span>
        </button>
        <button
          type="button"
          className="cust-step-item"
          onClick={handleAddToCart}
        >
          <span className="cust-step-num">7</span>
          <span>Save / Cart</span>
        </button>
      </div>

      {/* 3-Panel Main Workspace */}
      <div className="cust-workspace">
        {/* LEFT PANEL: Category Selector, Garments, 5 Editable Templates & Customization Rail */}
        <aside className="cust-left-rail">
          <div className="cust-rail-block">
            <h2 className="cust-rail-heading">
              {t("categories.customerCategory", { defaultValue: "Customer Category" })}
            </h2>
            <div className="cust-cat-segmented" role="group" aria-label="Select Men, Women, or Kids fit">
              {CATEGORY_LIST.map((cat) => (
                <button
                  key={cat.id}
                  type="button"
                  className={`cust-cat-seg-btn ${activeCategory === cat.id ? "active" : ""}`}
                  aria-pressed={activeCategory === cat.id}
                  onClick={() => handleSelectCategory(cat.id as CustomerCategoryId)}
                >
                  <strong>{cat.shortLabel}</strong>
                  <small>{cat.id === "kids" ? "4–15Y" : "XS–XXL"}</small>
                </button>
              ))}
            </div>
            <p className="cust-hint" style={{ marginTop: 6 }}>
              {activeCategoryMeta.badgeNote}
            </p>
          </div>

          <div className="cust-rail-block">
            <h2 className="cust-rail-heading">{sportConfig.name} Garments</h2>
            <div className="cust-garment-list">
              {sportConfig.products.map((prod: any) => (
                <button
                  key={prod.id}
                  type="button"
                  className={`cust-garment-item ${prod.id === design.productId ? "active" : ""
                    }`}
                  onClick={() => handleSelectGarment(prod)}
                >
                  <div>
                    <strong>{prod.name}</strong>
                    <small>{prod.garmentLabel}</small>
                  </div>
                  <span className="tabular-nums">{formatINR(prod.price)}</span>
                </button>
              ))}
            </div>
          </div>

          <div className="cust-rail-block">
            <h2 className="cust-rail-heading">
              {sportConfig.name} Templates ({sportConfig.templates.length})
            </h2>
            <div className="cust-template-list">
              {sportConfig.templates.map((tpl: any) => (
                <button
                  key={tpl.id}
                  type="button"
                  className="cust-template-btn"
                  onClick={() => handleApplyTemplate(tpl)}
                >
                  <span className="cust-template-swatches">
                    <i style={{ backgroundColor: tpl.colours.body }} />
                    <i style={{ backgroundColor: tpl.colours.secondary }} />
                    <i style={{ backgroundColor: tpl.colours.trim || "#FFFFFF" }} />
                  </span>
                  <span className="cust-template-name">{tpl.name}</span>
                </button>
              ))}
            </div>
          </div>

          <div className="cust-rail-block">
            <h2 className="cust-rail-heading">Customize</h2>
            <nav className="cust-tab-nav" aria-label="Customization sections">
              {TABS.map((tab) => {
                const Icon = tab.icon;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    className={`cust-tab-btn ${activeTab === tab.id ? "active" : ""}`}
                    onClick={() => setActiveTab(tab.id)}
                  >
                    <Icon size={16} />
                    <span>{t(tab.labelKey, { defaultValue: tab.label })}</span>
                  </button>
                );
              })}
            </nav>
          </div>
        </aside>

        {/* CENTER STAGE: 3D Viewport */}
        <section className="cust-center-stage" ref={stageRef}>
          <PreviewControls
            cameraView={cameraView}
            onSelectView={(v) => focusView(v)}
            onResetView={() => focusView("front")}
            onZoomIn={() => setZoomStepTrigger((z) => ({ dir: 1, seq: z.seq + 1 }))}
            onZoomOut={() => setZoomStepTrigger((z) => ({ dir: -1, seq: z.seq + 1 }))}
            viewMode={viewMode}
            onToggleViewMode={setViewMode}
            lightingPreset={lightingPreset}
            onChangeLighting={setLightingPreset}
            autoRotate={autoRotate}
            onToggleAutoRotate={toggleAutoRotate}
            isFullscreen={isFullscreen}
            onToggleFullscreen={handleToggleFullscreen}
            canTogglePoloGlb={canTogglePoloGlb}
            isPoloGlbActive={isPoloGlbActive}
            onTogglePoloGlb={() => {
              const next = !preferPoloGlb;
              setPreferPoloGlb(next);
              if (!next) setGlbDiagnosticMode(false);
            }}
            diagnosticMode={glbDiagnosticMode}
            onToggleDiagnosticMode={() => setGlbDiagnosticMode(!glbDiagnosticMode)}
          />

          <div className="cust-viewport-body">
            <ModelViewer
              design={design}
              cameraView={cameraView}
              viewTrigger={viewTrigger}
              zoomStepTrigger={zoomStepTrigger}
              lightingPreset={lightingPreset}
              autoRotate={autoRotate}
              mode={viewMode}
              preferPoloGlb={preferPoloGlb}
              diagnosticMode={glbDiagnosticMode}
              inspectedMaterialName={inspectedMaterialName}
              onInspectionReady={setGlbInspection}
              onSwitchTo2D={() => setViewMode("2d")}
              onSnapshotReady={(fn) => {
                snapshotFnRef.current = fn;
              }}
            />

            {glbDiagnosticMode && isPoloGlbActive && glbInspection && (
              <aside
                className="cust-glb-diagnostic-panel"
                aria-label="GLB Material Diagnostic Inspector"
                data-testid="glb-diagnostic-panel"
              >
                <div className="cust-glb-diag-head">
                  <div>
                    <strong>GLB Material Inspector</strong>
                    <small>
                      {glbInspection.totalMeshes} meshes · {glbInspection.totalMaterials} materials ·{" "}
                      {glbInspection.totalTriangles.toLocaleString()} tris
                    </small>
                  </div>
                  <button
                    type="button"
                    className="cust-icon-btn"
                    aria-label="Close material inspector"
                    onClick={() => setGlbDiagnosticMode(false)}
                  >
                    <X size={14} />
                  </button>
                </div>

                <div className="cust-glb-diag-actions">
                  <button
                    type="button"
                    className={`cust-vbtn ${inspectedMaterialName === null ? "active" : ""}`}
                    onClick={() => setInspectedMaterialName(null)}
                  >
                    Show All Regions
                  </button>
                  <button
                    type="button"
                    className="cust-vbtn"
                    onClick={() => {
                      setGlbDiagnosticMode(false);
                      setActiveTab("colours");
                    }}
                  >
                    Back to Colours
                  </button>
                </div>

                <div className="cust-glb-diag-list">
                  {glbInspection.materials.map((item) => {
                    const isSelected = inspectedMaterialName === item.materialName;
                    return (
                      <button
                        key={item.materialName}
                        type="button"
                        className={`cust-glb-diag-row ${isSelected ? "active" : ""}`}
                        onClick={() => {
                          setInspectedMaterialName(isSelected ? null : item.materialName);
                          if (item.regionId === "back") focusView("back");
                          else if (item.regionId === "leftSleeve") focusView("left");
                          else if (item.regionId === "rightSleeve") focusView("right");
                          else focusView("front");
                        }}
                      >
                        <span
                          className="cust-swatch-dot"
                          style={{ backgroundColor: item.diagnosticColor }}
                        />
                        <div className="cust-glb-diag-info">
                          <strong>{item.label}</strong>
                          <code>{item.materialName}</code>
                          <small>
                            {item.meshNames.join(", ")} · {item.vertexCount.toLocaleString()} verts ·{" "}
                            {item.hasUV ? "UV ✓" : "No UV"}
                          </small>
                        </div>
                      </button>
                    );
                  })}
                </div>
              </aside>
            )}

            {sportConfig.slug === "basketball" && activeProduct.reversible && (
              <button
                type="button"
                className="cust-reversible-pill"
                onClick={() =>
                  updateDesign((c) => ({
                    ...c,
                    reversibleSide: c.reversibleSide === "primary" ? "secondary" : "primary"
                  }))
                }
              >
                <Repeat size={15} />
                Showing: {design.reversibleSide === "primary" ? "Home Side A" : "Reverse Side B"}
              </button>
            )}

            <div className="cust-stage-caption">
              {isPoloGlbActive ? (
                <>
                  Drag to rotate 360° · Scroll to zoom · 3D Model:{" "}
                  <a
                    href={modelAttribution.sourceUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="cust-attribution-link"
                  >
                    {modelAttribution.title}
                  </a>{" "}
                  by{" "}
                  <a
                    href={modelAttribution.authorUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="cust-attribution-link"
                  >
                    {modelAttribution.author}
                  </a>{" "}
                  (
                  <a
                    href={modelAttribution.licenseUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="cust-attribution-link"
                  >
                    {modelAttribution.license}
                  </a>
                  )
                </>
              ) : (
                "Drag to rotate 360° · Scroll to zoom · Anatomically sculpted 3D garment prototype"
              )}
            </div>
          </div>
        </section>

        {/* RIGHT PANEL: Active Controls + Live Price Estimate */}
        <aside className="cust-right-panel">
          <div className="cust-right-scroll">
            {activeTab === "ai" && (
              <AIDesignAssistant
                design={design}
                sportConfig={sportConfig}
                activeProduct={activeProduct}
                updateDesign={updateDesign}
                onResetAll={() => {
                  resetDesign(
                    createInitialDesign(
                      sportConfig,
                      activeProduct,
                      sportConfig.templates[0],
                      design.customerCategory,
                      design.size
                    )
                  );
                  showToast("Design reset to sport default.");
                }}
                onShowToast={showToast}
              />
            )}

            {activeTab === "garment" && (
              <div className="cust-panel-stack">
                <span className="cust-field-label">Garment Configuration</span>

                <div className="cust-field">
                  <label className="cust-field-label">
                    Fit Category ({activeCategoryMeta.label})
                  </label>
                  <div className="cust-cat-segmented" role="group" aria-label="Fit silhouette category">
                    {CATEGORY_LIST.map((cat) => (
                      <button
                        key={cat.id}
                        type="button"
                        className={`cust-cat-seg-btn ${activeCategory === cat.id ? "active" : ""}`}
                        onClick={() => handleSelectCategory(cat.id as CustomerCategoryId)}
                      >
                        <strong>{cat.shortLabel}</strong>
                        <small>{cat.chestRangeCm}</small>
                      </button>
                    ))}
                  </div>
                </div>

                {activeProduct.collarOptions?.length > 0 && !isSwimwear && !isBottomGarment && (
                  <div className="cust-field">
                    <label className="cust-field-label">Collar Design</label>
                    <div className="cust-option-grid">
                      {activeProduct.collarOptions.map((opt: any) => (
                        <button
                          key={opt}
                          type="button"
                          className={`cust-chip-btn ${design.collarStyle === opt ? "active" : ""
                            }`}
                          onClick={() => updateDesign({ collarStyle: opt })}
                        >
                          {opt === "vneck"
                            ? "V-Neck"
                            : opt === "polo"
                              ? "Polo Collar"
                              : opt === "zip"
                                ? "Stand Zip"
                                : "Round Neck"}
                        </button>
                      ))}
                    </div>
                  </div>
                )}

                {activeProduct.sleeveOptions?.length > 0 && !isSwimwear && !isBottomGarment && (
                  <div className="cust-field">
                    <label className="cust-field-label">Sleeve Design</label>
                    <div className="cust-option-grid">
                      {activeProduct.sleeveOptions.map((opt: any) => (
                        <button
                          key={opt}
                          type="button"
                          className={`cust-chip-btn ${design.sleeveStyle === opt ? "active" : ""
                            }`}
                          onClick={() => updateDesign({ sleeveStyle: opt })}
                        >
                          {opt === "full"
                            ? "Full Sleeves"
                            : opt === "sleeveless"
                              ? "Sleeveless"
                              : "Half Sleeves"}
                        </button>
                      ))}
                    </div>
                  </div>
                )}

                {categoryFits.length > 0 && (
                  <div className="cust-field">
                    <label className="cust-field-label">Fit Cut</label>
                    <div className="cust-option-grid">
                      {categoryFits.map((fit: string) => (
                        <button
                          key={fit}
                          type="button"
                          className={`cust-chip-btn ${design.fit === fit ? "active" : ""}`}
                          onClick={() => updateDesign({ fit })}
                        >
                          {fit}
                        </button>
                      ))}
                    </div>
                  </div>
                )}

                {isSwimwear && (
                  <p className="cust-hint">
                    Hydrodynamic chlorine-resistant construction with streamlined flatlock seams.
                  </p>
                )}

                {sportConfig.slug === "volleyball" && !isBottomGarment && (
                  <label className="cust-check-row">
                    <input
                      type="checkbox"
                      checked={Boolean(design.captainBar)}
                      onChange={(e) => updateDesign({ captainBar: e.target.checked })}
                    />
                    <span>Include FIVB Captain Bar under front number</span>
                  </label>
                )}

                <div className="cust-field">
                  <div className="cust-row-between">
                    <label className="cust-field-label">
                      Indian {activeCategoryMeta.shortLabel} Size ({activeCategory === "kids" ? "Age" : "cm"})
                    </label>
                    <button
                      type="button"
                      className="cust-link-btn"
                      onClick={() => setShowSizeGuide((s) => !s)}
                    >
                      {showSizeGuide ? "Hide chart" : "Size chart"}
                    </button>
                  </div>
                  <div className="cust-size-grid">
                    {categorySizes.map((sz: string) => (
                      <button
                        key={sz}
                        type="button"
                        className={`cust-size-btn ${design.size === sz ? "active" : ""}`}
                        onClick={() => updateDesign({ size: sz })}
                      >
                        {sz}
                      </button>
                    ))}
                  </div>
                </div>

                {showSizeGuide && (
                  <div className="cust-size-table-wrap">
                    <strong>{sizeChart.label}</strong>
                    <table className="cust-size-table tabular-nums">
                      <thead>
                        <tr>
                          {sizeChart.columns.map((col) => (
                            <th key={col}>{col}</th>
                          ))}
                        </tr>
                      </thead>
                      <tbody>
                        {sizeChart.rows.map((row) => (
                          <tr key={row[0]}>
                            {row.map((cell, idx) => (
                              <td key={idx}>{cell}</td>
                            ))}
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}

                <div className="cust-field">
                  <label className="cust-field-label">Quantity (Single Design)</label>
                  <div className="cust-qty-row">
                    <button
                      type="button"
                      aria-label="Decrease quantity"
                      onClick={() =>
                        updateDesign({ quantity: Math.max(1, design.quantity - 1) })
                      }
                    >
                      −
                    </button>
                    <span className="tabular-nums">{design.quantity}</span>
                    <button
                      type="button"
                      aria-label="Increase quantity"
                      onClick={() =>
                        updateDesign({ quantity: Math.min(100, design.quantity + 1) })
                      }
                    >
                      +
                    </button>
                  </div>
                </div>
              </div>
            )}

            {activeTab === "colours" && (
              <ColourPicker
                zones={colourZones}
                colours={design.colours}
                activeZone={activeZone}
                onSelectZone={(z) => {
                  setActiveZone(z as MaterialRegionId);
                  if (z === "back") focusView("back");
                  else if (z === "sidePanels" || z === "leftSleeve") focusView("left");
                  else if (z === "rightSleeve") focusView("right");
                  else if (
                    z === "body" ||
                    z === "collar" ||
                    z === "placket" ||
                    z === "buttons" ||
                    z === "pocket"
                  ) {
                    focusView("front");
                  }
                }}
                onChangeColour={(z, hex) => setColourZone(z as MaterialRegionId, hex)}
                onSyncFrontBack={() => setColourZone("back", design.colours.body)}
                showSleeveSync={!isBottomGarment && !isSleeveless && !isSwimwear}
                onSyncSleeves={() =>
                  setColourZone("rightSleeve", design.colours.leftSleeve)
                }
                recentColours={recentColours}
                onResetColours={() =>
                  updateDesign({
                    colours: normalizeDesignColours(sportConfig.modelConfig.defaultColours)
                  })
                }
              />
            )}

            {activeTab === "patterns" && (
              <PatternPicker
                allowedPatterns={sportConfig.modelConfig.allowedPatterns}
                selectedPattern={design.patternId}
                onSelectPattern={(patternId: any) => updateDesign({ patternId })}
              />
            )}

            {activeTab === "text" && (
              <TextEditor
                text={design.text}
                onChangeText={updateText}
                onFocusView={(v) => focusView(v)}
                showNumberField={sportConfig.slug !== "chess" && !["skirt"].includes(design.garmentType)}
                sportName={sportConfig.name}
              />
            )}

            {activeTab === "logos" && (
              <LogoUploader
                logos={design.logos}
                isBottomGarment={isBottomGarment}
                isSleeveless={isSleeveless || isSwimwear}
                onAddLogo={addLogo}
                onUpdateLogo={updateLogo}
                onRemoveLogo={removeLogo}
                onDuplicateLogo={duplicateLogo}
                onMoveLayer={moveLogoLayer}
                onFocusView={(v) => focusView(v)}
              />
            )}

            {activeTab === "fabric" && (
              <div className="cust-panel-stack">
                <span className="cust-field-label">Fabric Surface Material</span>
                <p className="cust-hint">
                  PBR weave normal, micro-roughness, and textile sheen tailored for {sportConfig.name}.
                </p>
                <div className="cust-fabric-list">
                  {(sportConfig.modelConfig.supportedFabrics || Object.keys(FABRIC_PROFILES)).map(
                    (fabId: string) => {
                      const fab = FABRIC_PROFILES[fabId as keyof typeof FABRIC_PROFILES];
                      if (!fab) return null;
                      return (
                        <button
                          key={fab.id}
                          type="button"
                          className={`cust-fabric-btn ${design.fabric === fab.id ? "active" : ""
                            }`}
                          onClick={() => updateDesign({ fabric: fab.id })}
                        >
                          <strong>{fab.label}</strong>
                          <small>{fab.description}</small>
                        </button>
                      );
                    }
                  )}
                </div>
              </div>
            )}

            {activeTab === "team" && (
              <div className="cust-panel-stack">
                <span className="cust-field-label">Squad / Team Roster Ordering</span>
                <p className="cust-hint">
                  Add individual player names, numbers, sizes & captain designations for your squad.
                </p>

                <label className="cust-check-row">
                  <input
                    type="checkbox"
                    checked={preventDuplicateNumbers}
                    onChange={(e) => {
                      setPreventDuplicateNumbers(e.target.checked);
                      setRosterError("");
                    }}
                  />
                  <span>Prevent duplicate jersey numbers</span>
                </label>

                <div className="cust-roster-form">
                  <input
                    type="text"
                    aria-label="Player Name"
                    className="cust-input"
                    placeholder="Player Name"
                    maxLength={18}
                    value={rosterDraft.name}
                    onChange={(e) => {
                      setRosterError("");
                      setRosterDraft((r) => ({ ...r, name: e.target.value }));
                    }}
                  />
                  <div className="cust-two-col">
                    <input
                      type="text"
                      aria-label="Jersey Number"
                      className="cust-input tabular-nums"
                      placeholder="No."
                      maxLength={3}
                      value={rosterDraft.number}
                      onChange={(e) => {
                        setRosterError("");
                        setRosterDraft((r) => ({
                          ...r,
                          number: e.target.value.replace(/\D/g, "").slice(0, 3)
                        }));
                      }}
                    />
                    <select
                      aria-label="Player Size"
                      className="cust-select"
                      value={rosterDraft.size}
                      onChange={(e) =>
                        setRosterDraft((r) => ({ ...r, size: e.target.value }))
                      }
                    >
                      {(categorySizes || ["S", "M", "L", "XL", "XXL"]).map((sz: string) => (
                        <option key={sz} value={sz}>
                          Size {sz}
                        </option>
                      ))}
                    </select>
                  </div>
                  <label className="cust-check-row">
                    <input
                      type="checkbox"
                      checked={rosterDraft.isCaptain}
                      onChange={(e) =>
                        setRosterDraft((r) => ({ ...r, isCaptain: e.target.checked }))
                      }
                    />
                    <span>Designate as Team Captain (C)</span>
                  </label>

                  {rosterError && (
                    <p className="cust-error-msg" role="alert">
                      {rosterError}
                    </p>
                  )}

                  <button
                    type="button"
                    className="si-btn si-btn-outline si-btn-sm"
                    onClick={handleAddRosterRow}
                  >
                    <Plus size={15} />
                    Add Player to Squad
                  </button>
                </div>

                {design.teamRoster?.length > 0 && (
                  <div className="cust-roster-list">
                    {design.teamRoster.map((player) => {
                      const isEditing = editingRosterId === player.id;
                      if (isEditing) {
                        return (
                          <div key={player.id} className="cust-roster-edit-card">
                            <input
                              type="text"
                              aria-label="Edit player name"
                              className="cust-input"
                              maxLength={18}
                              value={editDraft.name}
                              onChange={(e) =>
                                setEditDraft((d) => ({ ...d, name: e.target.value }))
                              }
                            />
                            <div className="cust-two-col">
                              <input
                                type="text"
                                aria-label="Edit jersey number"
                                className="cust-input tabular-nums"
                                maxLength={3}
                                value={editDraft.number}
                                onChange={(e) =>
                                  setEditDraft((d) => ({
                                    ...d,
                                    number: e.target.value.replace(/\D/g, "").slice(0, 3)
                                  }))
                                }
                              />
                              <select
                                aria-label="Edit player size"
                                className="cust-select"
                                value={editDraft.size}
                                onChange={(e) =>
                                  setEditDraft((d) => ({ ...d, size: e.target.value }))
                                }
                              >
                                {(categorySizes || ["S", "M", "L", "XL", "XXL"]).map(
                                  (sz: string) => (
                                    <option key={sz} value={sz}>
                                      {sz}
                                    </option>
                                  )
                                )}
                              </select>
                            </div>
                            <div className="cust-roster-edit-actions">
                              <button
                                type="button"
                                className="cust-mini-btn"
                                onClick={() => handleSaveRosterEdit(player.id)}
                              >
                                <Check size={13} />
                                Save
                              </button>
                              <button
                                type="button"
                                className="cust-mini-btn"
                                onClick={() => setEditingRosterId(null)}
                              >
                                <X size={13} />
                                Cancel
                              </button>
                            </div>
                          </div>
                        );
                      }

                      return (
                        <div key={player.id} className="cust-roster-row">
                          <div className="cust-roster-info">
                            <span className="tabular-nums cust-roster-num">
                              #{player.number || "—"}
                            </span>
                            <strong>{player.name || "Unnamed"}</strong>
                            <span className="cust-roster-size">{player.size}</span>
                            {player.isCaptain && (
                              <span className="cust-captain-badge">CAPTAIN</span>
                            )}
                          </div>
                          <div className="cust-roster-actions">
                            <button
                              type="button"
                              className={`cust-icon-btn ${player.isCaptain ? "active" : ""}`}
                              title="Toggle Captain"
                              aria-label={`Toggle captain for ${player.name || "player"}`}
                              onClick={() => toggleCaptainRosterPlayer(player.id)}
                            >
                              <Award size={13} />
                            </button>
                            <button
                              type="button"
                              className="cust-icon-btn"
                              title="Edit Player"
                              aria-label={`Edit ${player.name || "player"}`}
                              onClick={() => handleStartEditRoster(player)}
                            >
                              <Pencil size={13} />
                            </button>
                            <button
                              type="button"
                              className="cust-icon-btn"
                              title="Duplicate Player"
                              aria-label={`Duplicate ${player.name || "player"}`}
                              onClick={() => duplicateRosterPlayer(player.id)}
                            >
                              <Copy size={13} />
                            </button>
                            <button
                              type="button"
                              className="cust-icon-danger"
                              title="Remove Player"
                              aria-label={`Remove ${player.name || "player"}`}
                              onClick={() => removeRosterPlayer(player.id)}
                            >
                              <Trash2 size={14} />
                            </button>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Live Price Summary Card */}
          <div className="cust-price-box tabular-nums">
            <div className="cust-price-row">
              <span>Base garment</span>
              <span>{formatINR(pricing.basePrice)}</span>
            </div>
            <div className="cust-price-row">
              <span>
                {design.teamRoster?.length > 0
                  ? "Name + Number print (avg.)"
                  : "Name + Number print"}
              </span>
              <span>{formatINR(pricing.nameCharge + pricing.numberCharge)}</span>
            </div>
            <div className="cust-price-row">
              <span>Quantity</span>
              <span>× {pricing.effectiveQuantity}</span>
            </div>
            <div className="cust-price-total">
              <strong>Estimated Total</strong>
              <strong>{formatINR(pricing.estimatedTotal)}</strong>
            </div>
          </div>
        </aside>
      </div>

      {/* BOTTOM ACTION DOCK */}
      <footer className="cust-bottom-bar">
        <div className="cust-bottom-left">
          <button
            type="button"
            className="si-btn si-btn-outline si-btn-sm"
            disabled={!canUndo}
            onClick={undo}
          >
            <Undo2 size={15} />
            Undo
          </button>
          <button
            type="button"
            className="si-btn si-btn-outline si-btn-sm"
            disabled={!canRedo}
            onClick={redo}
          >
            <Redo2 size={15} />
            Redo
          </button>
          <button
            type="button"
            className="si-btn si-btn-ghost si-btn-sm"
            onClick={() => {
              resetDesign(
                createInitialDesign(
                  sportConfig,
                  activeProduct,
                  sportConfig.templates[0],
                  design.customerCategory,
                  design.size
                )
              );
              showToast("Design reset to sport default.");
            }}
          >
            <RotateCcw size={15} />
            {t("customizer.resetDesign")}
          </button>
        </div>

        <div className="cust-bottom-right">
          <button
            type="button"
            className="si-btn si-btn-outline si-btn-sm"
            onClick={handleExportJson}
          >
            <FileJson size={15} />
            Export Spec
          </button>
          <button
            type="button"
            className="si-btn si-btn-outline si-btn-sm"
            disabled={savingDraft || designBusy || designsLoading}
            onClick={handleSaveDesign}
          >
            <Bookmark size={15} />
            {savingDraft ? "Saving..." : t("customizer.saveDraft")}
          </button>
          <button
            type="button"
            className="si-btn si-btn-outline si-btn-sm"
            onClick={handleDownloadPreview}
            title="Download a 3D snapshot PNG of the current viewport angle"
          >
            <Download size={15} />
            {t("customizer.downloadPng")}
          </button>
          <button
            type="button"
            className="si-btn si-btn-primary"
            onClick={handleAddToCart}
          >
            <ShoppingBag size={16} />
            {t("customizer.addToCart")} · {formatINR(pricing.estimatedTotal)}
          </button>
        </div>
      </footer>

      <ValidationReportModal
        open={validationDrawerOpen}
        onClose={() => setValidationDrawerOpen(false)}
      />
    </div>
  );
}
