import { Component, Suspense, useCallback, useEffect, useMemo, useRef, useState } from "react";
import type { ReactNode } from "react";
import { Canvas } from "@react-three/fiber";
import * as THREE from "three";
import { AlertTriangle, Layers, Loader2, RefreshCw } from "lucide-react";
import { GlbGarmentAdapter } from "../ModelLoader/GlbGarmentAdapter";
import type { GlbLoadState } from "../ModelLoader/GlbGarmentAdapter";
import type { GlbInspectionReport } from "../ModelLoader/poloGlbMaterials";
import { shouldUsePoloGlbModel } from "../ModelLoader/poloGlbMaterials";
import { CameraControls } from "../CameraControls/CameraControls";
import { StudioLighting } from "../Lighting/StudioLighting";
import { GarmentIllustration2D } from "../../components/GarmentIllustration2D";
import { useTheme } from "../../../../hooks";
import type { CustomizationDesign } from "../../types/customization.types";

function detectSoftwareWebGL(): boolean {
  if (typeof document === "undefined") return false;
  try {
    const canvas = document.createElement("canvas");
    const gl = canvas.getContext("webgl2") || canvas.getContext("webgl");
    if (!gl) return true;
    const ext = gl.getExtension("WEBGL_debug_renderer_info");
    const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
    const gpu = String(gl.getParameter(param) || "");
    gl.getExtension("WEBGL_lose_context")?.loseContext();
    return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
  } catch {
    return true;
  }
}

interface BoundaryProps {
  fallback: ReactNode;
  children: ReactNode;
}

class WebGLErrorBoundary extends Component<BoundaryProps, { hasError: boolean }> {
  constructor(props: BoundaryProps) {
    super(props);
    this.state = { hasError: false };
  }
  static getDerivedStateFromError() {
    return { hasError: true };
  }
  render() {
    if (this.state.hasError) {
      return this.props.fallback;
    }
    return this.props.children;
  }
}

interface ModelViewerProps {
  design: CustomizationDesign;
  cameraView?: string;
  viewTrigger?: number;
  zoomStepTrigger?: { dir: number; seq: number };
  lightingPreset?: "studio" | "stadium" | "daylight";
  autoRotate?: boolean;
  mode?: "3d" | "2d";
  preferPoloGlb?: boolean;
  diagnosticMode?: boolean;
  inspectedMaterialName?: string | null;
  onInspectionReady?: (report: GlbInspectionReport | null) => void;
  onSwitchTo2D?: () => void;
  onSnapshotReady?: (fn: () => string | null) => void;
}

export function ModelViewer({
  design,
  cameraView = "front",
  viewTrigger = 0,
  zoomStepTrigger,
  lightingPreset = "studio",
  autoRotate = false,
  mode = "3d",
  preferPoloGlb = true,
  diagnosticMode = false,
  inspectedMaterialName = null,
  onInspectionReady,
  onSwitchTo2D,
  onSnapshotReady
}: ModelViewerProps) {
  const { isDark } = useTheme();
  const [contextLost, setContextLost] = useState(false);
  const [loadedLogoImages, setLoadedLogoImages] = useState<Record<string, HTMLImageElement>>({});
  const [glbState, setGlbState] = useState<GlbLoadState>({
    status: "idle",
    progress: 0,
    modelPath: null
  });
  const [reloadKey, setReloadKey] = useState(0);
  const canvasDomRef = useRef<HTMLCanvasElement | null>(null);
  const isSoftwareGl = useMemo(() => detectSoftwareWebGL(), []);

  const usingPoloGlb = shouldUsePoloGlbModel(design.garmentType, preferPoloGlb);

  const handleLoadStateChange = useCallback((next: GlbLoadState) => {
    setGlbState(next);
  }, []);

  useEffect(() => {
    let active = true;
    const logos = design.logos || [];

    if (logos.length === 0) {
      Promise.resolve().then(() => {
        if (active) setLoadedLogoImages({});
      });
      return () => {
        active = false;
      };
    }

    const nextImages: Record<string, HTMLImageElement> = {};
    let pending = logos.length;
    logos.forEach((logo) => {
      const img = new Image();
      img.crossOrigin = "anonymous";
      img.onload = () => {
        if (!active) return;
        nextImages[logo.id] = img;
        pending -= 1;
        if (pending === 0) setLoadedLogoImages({ ...nextImages });
      };
      img.onerror = () => {
        if (!active) return;
        pending -= 1;
        if (pending === 0) setLoadedLogoImages({ ...nextImages });
      };
      img.src = logo.dataUrl;
    });

    return () => {
      active = false;
    };
  }, [design.logos]);

  useEffect(() => {
    if (!onSnapshotReady) return;
    onSnapshotReady(() => {
      const canvas = canvasDomRef.current;
      if (!canvas) return null;
      try {
        return canvas.toDataURL("image/png");
      } catch {
        return null;
      }
    });
  }, [onSnapshotReady]);

  const fallback2D = (
    <div className="si-2d-stage" data-testid="customizer-2d-stage">
      <GarmentIllustration2D
        garmentType={design.garmentType}
        customerCategory={design.customerCategory || "men"}
        colour={design.colours?.body}
        secondary={design.colours?.secondary}
        accent={design.colours?.trim || design.colours?.sidePanels}
        sleeveStyle={design.sleeveStyle}
        collarStyle={design.collarStyle}
        pattern={design.patternId}
        name={
          cameraView === "back"
            ? design.text?.playerName
            : design.text?.teamName || design.text?.clubName
        }
        number={design.text?.playerNumber}
        side={cameraView === "back" ? "back" : "front"}
        size={340}
      />
      {contextLost && (
        <p className="si-fallback-note">
          WebGL preview paused — showing interactive 2D garment blueprint.
        </p>
      )}
    </div>
  );

  if (mode === "2d" || contextLost) {
    return fallback2D;
  }

  return (
    <WebGLErrorBoundary fallback={fallback2D}>
      <div
        className="si-3d-canvas-wrap"
        data-testid="customizer-3d-canvas"
        data-garment={design.garmentType}
        data-category={design.customerCategory || "men"}
        data-sport={design.sportSlug}
        data-glb-active={usingPoloGlb ? "true" : "false"}
        data-glb-status={glbState.status}
      >
        <Canvas
          frameloop={isSoftwareGl ? "demand" : "always"}
          shadows={!isSoftwareGl}
          dpr={isSoftwareGl ? 1 : [1, 2]}
          camera={{ position: [0, 0.14, 3.15], fov: 40, near: 0.1, far: 100 }}
          gl={{
            antialias: !isSoftwareGl,
            preserveDrawingBuffer: true,
            toneMapping: THREE.ACESFilmicToneMapping,
            toneMappingExposure: 1.08,
            outputColorSpace: THREE.SRGBColorSpace
          }}
          onCreated={({ gl }) => {
            canvasDomRef.current = gl.domElement;
            gl.domElement.addEventListener("webglcontextlost", (e) => {
              e.preventDefault();
              setContextLost(true);
            });
            gl.domElement.addEventListener("webglcontextrestored", () => {
              setContextLost(false);
            });
          }}
        >
          <color attach="background" args={[isDark ? "#151E2E" : "#EEF2F6"]} />
          <StudioLighting preset={lightingPreset} isSoftwareGl={isSoftwareGl} />
          <Suspense fallback={null}>
            <GlbGarmentAdapter
              design={design}
              loadedLogoImages={loadedLogoImages}
              preferPoloGlb={preferPoloGlb}
              diagnosticMode={diagnosticMode}
              inspectedMaterialName={inspectedMaterialName}
              reloadKey={reloadKey}
              onLoadStateChange={handleLoadStateChange}
              onInspectionReady={onInspectionReady}
            />
            <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -1.18, 0]} receiveShadow>
              <circleGeometry args={[1.45, 48]} />
              <meshStandardMaterial
                color={isDark ? "#233044" : "#D8E0EA"}
                roughness={0.95}
                metalness={0}
                transparent
                opacity={0.55}
              />
            </mesh>
          </Suspense>
          <CameraControls
            cameraView={cameraView}
            viewTrigger={viewTrigger}
            zoomStepTrigger={zoomStepTrigger}
            autoRotate={autoRotate}
            isSoftwareGl={isSoftwareGl}
          />
        </Canvas>

        {glbState.status === "loading" && (
          <div className="cust-glb-overlay" role="status" aria-live="polite">
            <div className="cust-glb-status-card">
              <Loader2 size={24} className="cust-spin-icon" />
              <strong>Loading 3D Polo T-Shirt Model</strong>
              <span>
                Fetching verified glTF 2.0 geometry ({glbState.progress}%)
              </span>
              <div className="cust-glb-progress-track" aria-hidden="true">
                <div
                  className="cust-glb-progress-fill"
                  style={{ width: `${Math.max(8, glbState.progress)}%` }}
                />
              </div>
            </div>
          </div>
        )}

        {glbState.status === "error" && (
          <div className="cust-glb-overlay" role="alert">
            <div className="cust-glb-status-card cust-glb-error-card">
              <AlertTriangle size={24} />
              <strong>3D Model Failed to Load</strong>
              <p>
                Could not load <code>{glbState.modelPath}</code>.{" "}
                {glbState.errorMessage || "Please verify the GLB file is accessible."}
              </p>
              <div className="cust-glb-error-actions">
                <button
                  type="button"
                  className="si-btn si-btn-primary si-btn-sm"
                  onClick={() => setReloadKey((k) => k + 1)}
                >
                  <RefreshCw size={14} />
                  Retry 3D Model
                </button>
                {onSwitchTo2D && (
                  <button
                    type="button"
                    className="si-btn si-btn-outline si-btn-sm"
                    onClick={onSwitchTo2D}
                  >
                    <Layers size={14} />
                    Switch to 2D View
                  </button>
                )}
              </div>
            </div>
          </div>
        )}
      </div>
    </WebGLErrorBoundary>
  );
}
