import { useEffect, useMemo, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { SkipForward } from "lucide-react";
import { INTRO_SPORT_ICONS } from "./SportIcons15";
import { JerseyHeroSvg } from "./JerseyHeroSvg";
import { buildStrokeLineLayout } from "../utils/svgTextStrokes";
import "../styles/intro.css";

const SESSION_KEY = "sportify_india_intro_seen_v1";

function shouldBypassIntro() {
  if (typeof window === "undefined") return true;
  try {
    const params = new URLSearchParams(window.location.search);
    if (params.get("autostart") === "1") return true;
    if (params.get("replayIntro") === "1") return false;
    if (window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      return true;
    }
    return window.sessionStorage.getItem(SESSION_KEY) === "1";
  } catch {
    return false;
  }
}

export function SportifyIntro({ onComplete }) {
  const [visible, setVisible] = useState(() => !shouldBypassIntro());
  const [stage, setStage] = useState(1); // 1: 15 sports in, 2: converge + jersey, 3: pen writing, 4: hold lockup, 5: fade out

  const line1 = useMemo(
    () => buildStrokeLineLayout("SPORTIFY FOR INDIA", { scale: 1.02, letterGap: 5.5, startY: 16 }),
    []
  );
  const line2 = useMemo(
    () => buildStrokeLineLayout("BY SPIZED", { scale: 0.72, letterGap: 6.5, startY: 64 }),
    []
  );

  // Center both lines inside a 600x104 SVG coordinate box
  const viewWidth = 600;
  const line1OffsetX = (viewWidth - line1.width) / 2;
  const line2OffsetX = (viewWidth - line2.width) / 2;

  const penSequence = useMemo(() => {
    const points = [];
    line1.glyphs.forEach((g, idx) => {
      points.push({
        x: line1OffsetX + g.x + g.w * 0.5,
        y: g.y + 12,
        delay: idx * 0.045
      });
    });
    const line2Start = line1.glyphs.length * 0.045 + 0.08;
    line2.glyphs.forEach((g, idx) => {
      points.push({
        x: line2OffsetX + g.x + g.w * 0.5,
        y: g.y + 10,
        delay: line2Start + idx * 0.045
      });
    });
    return points;
  }, [line1, line2, line1OffsetX, line2OffsetX]);

  const finishIntro = () => {
    try {
      window.sessionStorage.setItem(SESSION_KEY, "1");
    } catch {
      // Ignore storage access restrictions
    }
    setVisible(false);
    onComplete?.();
  };

  useEffect(() => {
    if (!visible) {
      onComplete?.();
      return;
    }

    const t2 = window.setTimeout(() => setStage(2), 1650);
    const t3 = window.setTimeout(() => setStage(3), 2250);
    const t4 = window.setTimeout(() => setStage(4), 3700);
    const t5 = window.setTimeout(() => setStage(5), 4250);
    const tEnd = window.setTimeout(() => finishIntro(), 4650);

    const onKeyDown = (event) => {
      if (event.key === "Escape") {
        finishIntro();
      }
    };
    window.addEventListener("keydown", onKeyDown);

    return () => {
      window.clearTimeout(t2);
      window.clearTimeout(t3);
      window.clearTimeout(t4);
      window.clearTimeout(t5);
      window.clearTimeout(tEnd);
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [visible]);

  if (!visible) return null;

  return (
    <AnimatePresence>
      <motion.div
        className="si-intro-overlay"
        data-testid="sportify-intro"
        data-intro-stage={stage}
        role="dialog"
        aria-modal="true"
        aria-label="DISEK – Spized for India animated brand intro"
        initial={{ opacity: 1 }}
        animate={{ opacity: stage === 5 ? 0 : 1 }}
        transition={{ duration: 0.4, ease: "easeOut" }}
      >
        <div className="si-intro-top-bar" aria-hidden="true" />
        <h2 className="si-intro-sr-title">SPORTIFY FOR INDIA — BY SPIZED</h2>

        <button
          type="button"
          className="si-intro-skip"
          onClick={finishIntro}
          aria-label="Skip intro animation"
        >
          <span>Skip Intro</span>
          <SkipForward size={15} />
        </button>

        <div className="si-intro-stage">
          {/* Stage 1 & 2: All 15 custom sport SVG icons flying in from multiple directions then converging */}
          {stage <= 2 && (
            <div className="si-intro-icons-field" aria-hidden="true">
              {INTRO_SPORT_ICONS.map((sport, index) => (
                <motion.div
                  key={sport.id}
                  className="si-intro-sport-node"
                  initial={{
                    x: sport.fromX,
                    y: sport.fromY,
                    scale: 0.55,
                    opacity: 0
                  }}
                  animate={
                    stage === 1
                      ? {
                          x: sport.targetX,
                          y: sport.targetY,
                          scale: 1,
                          opacity: 1
                        }
                      : {
                          x: 0,
                          y: -38,
                          scale: 0.25,
                          opacity: 0
                        }
                  }
                  transition={{
                    duration: stage === 1 ? 0.65 : 0.52,
                    delay: stage === 1 ? index * 0.045 : index * 0.015,
                    ease: [0.16, 1, 0.3, 1]
                  }}
                >
                  <div className="si-intro-sport-badge">{sport.render()}</div>
                  <span className="si-intro-sport-label">{sport.label}</span>
                </motion.div>
              ))}
            </div>
          )}

          {/* Stage 2, 3, 4: Contoured Jersey Silhouette + Progressive Pen Handwriting Lockup */}
          {stage >= 2 && (
            <div className="si-intro-lockup">
              <motion.div
                className="si-intro-jersey-wrap"
                initial={{ scale: 0.3, opacity: 0, rotate: -7 }}
                animate={{ scale: 1, opacity: 1, rotate: 0 }}
                transition={{
                  type: "spring",
                  stiffness: 210,
                  damping: 18
                }}
              >
                <JerseyHeroSvg className="si-intro-jersey-svg" />
              </motion.div>

              {stage >= 3 && (
                <motion.div
                  className="si-intro-handwriting-wrap"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ duration: 0.2 }}
                >
                  <svg
                    viewBox="0 0 600 106"
                    className="si-intro-handwriting-svg"
                    aria-label="SPORTIFY FOR INDIA BY SPIZED"
                  >
                    {/* Line 1: SPORTIFY FOR INDIA */}
                    {line1.glyphs.map((g, idx) => (
                      <g
                        key={`l1-${idx}-${g.char}`}
                        transform={`translate(${line1OffsetX + g.x}, ${g.y}) scale(${g.scale})`}
                      >
                        <path
                          d={g.d}
                          className="si-intro-glyph-path si-intro-glyph-line1"
                          style={{ animationDelay: `${idx * 45}ms` }}
                        />
                      </g>
                    ))}

                    {/* Line 2: BY SPIZED */}
                    {line2.glyphs.map((g, idx) => {
                      const delayMs = Math.round((line1.glyphs.length * 45) + 80 + idx * 45);
                      return (
                        <g
                          key={`l2-${idx}-${g.char}`}
                          transform={`translate(${line2OffsetX + g.x}, ${g.y}) scale(${g.scale})`}
                        >
                          <path
                            d={g.d}
                            className="si-intro-glyph-path si-intro-glyph-line2"
                            style={{ animationDelay: `${delayMs}ms` }}
                          />
                        </g>
                      );
                    })}

                    {/* Animated pen nib tracking along letter paths during Stage 3 */}
                    {stage === 3 && penSequence.length > 0 && (
                      <motion.g
                        initial={{ x: penSequence[0].x, y: penSequence[0].y, opacity: 1 }}
                        animate={{
                          x: penSequence.map((p) => p.x),
                          y: penSequence.map((p) => p.y),
                          opacity: [1, 1, 1, 0]
                        }}
                        transition={{
                          duration: 1.35,
                          ease: "linear"
                        }}
                      >
                        {/* Fountain pen nib & grip */}
                        <g transform="translate(0, -2) rotate(-32)">
                          <path
                            d="M0 0 L6 -14 L12 -9 L0 0Z"
                            fill="#FF671F"
                            stroke="#0F172A"
                            strokeWidth="1.4"
                          />
                          <rect
                            x="6"
                            y="-30"
                            width="9"
                            height="18"
                            rx="3"
                            transform="rotate(24 6 -14)"
                            fill="#0D1B2A"
                            stroke="#FFFFFF"
                            strokeWidth="1.2"
                          />
                          <circle cx="0" cy="0" r="2.2" fill="#046A38" />
                        </g>
                      </motion.g>
                    )}
                  </svg>

                  {stage >= 4 && (
                    <motion.p
                      className="si-intro-subtag"
                      initial={{ opacity: 0, y: 6 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ duration: 0.25 }}
                    >
                      15 Sports · 3D Kit Studio · Made for India
                    </motion.p>
                  )}
                </motion.div>
              )}
            </div>
          )}
        </div>
      </motion.div>
    </AnimatePresence>
  );
}
