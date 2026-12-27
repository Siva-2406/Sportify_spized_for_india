import { Volume2, VolumeX } from "lucide-react";
import { useSoundEffects } from "../../hooks/useSoundEffects";
import "./feedback.css";

export function SoundToggle() {
  const { enabled, toggle } = useSoundEffects();

  return (
    <button
      type="button"
      className={`si-icon-btn dk-sound-btn ${enabled ? "is-on" : ""}`}
      onClick={toggle}
      aria-pressed={enabled}
      aria-label={enabled ? "Mute UI sound effects" : "Enable UI sound effects"}
      title={enabled ? "Sound Effects: ON" : "Sound Effects: OFF (click to enable)"}
    >
      {enabled ? <Volume2 size={17} /> : <VolumeX size={17} />}
    </button>
  );
}
