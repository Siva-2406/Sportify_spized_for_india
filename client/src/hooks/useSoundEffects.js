import { useCallback, useEffect, useState } from "react";
import { soundManager } from "../services/sound/SoundManager";

export function useSoundEffects() {
  const [enabled, setEnabledState] = useState(() => soundManager.isEnabled());

  useEffect(() => {
    return soundManager.onPreferenceChange(setEnabledState);
  }, []);

  const setEnabled = useCallback((next) => {
    const updated = soundManager.setEnabled(next);
    setEnabledState(updated);
    return updated;
  }, []);

  const toggle = useCallback(() => {
    const updated = soundManager.toggle();
    setEnabledState(updated);
    return updated;
  }, []);

  const play = useCallback((key) => {
    return soundManager.play(key);
  }, []);

  return { enabled, setEnabled, toggle, play };
}
