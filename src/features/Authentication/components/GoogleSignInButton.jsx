import { useCallback, useEffect, useRef, useState } from "react";
import { Loader2 } from "lucide-react";
import { authApi } from "../../../services";

const GIS_SCRIPT_ID = "google-identity-services-script";

function GoogleGLogo() {
  return (
    <svg
      width="18"
      height="18"
      viewBox="0 0 24 24"
      aria-hidden="true"
      focusable="false"
    >
      <path
        fill="#4285F4"
        d="M23.49 12.27c0-.79-.07-1.54-.2-2.27H12v4.51h6.47c-.29 1.48-1.14 2.73-2.4 3.58v3h3.86c2.26-2.09 3.56-5.17 3.56-8.82z"
      />
      <path
        fill="#34A853"
        d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.86-3c-1.08.72-2.45 1.16-4.07 1.16-3.13 0-5.78-2.11-6.73-4.96H1.29v3.09C3.26 21.3 7.31 24 12 24z"
      />
      <path
        fill="#FBBC05"
        d="M5.27 14.29c-.24-.72-.38-1.49-.38-2.29s.14-1.57.38-2.29V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.98-3.09z"
      />
      <path
        fill="#EA4335"
        d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.98 3.09c.95-2.85 3.6-4.96 6.73-4.96z"
      />
    </svg>
  );
}

function loadGisScript() {
  if (typeof window === "undefined") return Promise.reject(new Error("Browser required"));
  if (window.google?.accounts?.id) return Promise.resolve();

  return new Promise((resolve, reject) => {
    const existing = document.getElementById(GIS_SCRIPT_ID);
    if (existing) {
      existing.addEventListener("load", () => resolve(), { once: true });
      existing.addEventListener("error", () => reject(new Error("Failed to load Google script")), {
        once: true
      });
      return;
    }

    const script = document.createElement("script");
    script.id = GIS_SCRIPT_ID;
    script.src = "https://accounts.google.com/gsi/client";
    script.async = true;
    script.defer = true;
    script.onload = () => resolve();
    script.onerror = () => reject(new Error("Unable to load Google Identity Services."));
    document.head.appendChild(script);
  });
}

export function GoogleSignInButton({ mode = "login", onCredential, disabled = false }) {
  const envClientId = (
    (typeof import.meta !== "undefined" && import.meta.env?.VITE_GOOGLE_CLIENT_ID) ||
    ""
  ).trim();

  const [clientId, setClientId] = useState(envClientId);
  const [configChecked, setConfigChecked] = useState(Boolean(envClientId));
  const [loading, setLoading] = useState(false);
  const [gisReady, setGisReady] = useState(false);
  const [infoMessage, setInfoMessage] = useState("");
  const gisHostRef = useRef(null);
  const onCredentialRef = useRef(onCredential);

  useEffect(() => {
    onCredentialRef.current = onCredential;
  }, [onCredential]);

  useEffect(() => {
    if (envClientId) return undefined;
    const controller = new AbortController();
    authApi
      .getGoogleConfig(controller.signal)
      .then((res) => {
        if (!controller.signal.aborted && res?.clientId) {
          setClientId(String(res.clientId).trim());
        }
      })
      .catch(() => {})
      .finally(() => {
        if (!controller.signal.aborted) {
          setConfigChecked(true);
        }
      });
    return () => controller.abort();
  }, [envClientId]);

  const handleCredential = useCallback(async (response) => {
    if (!response?.credential) {
      setInfoMessage("Google did not return an ID token. Please try again.");
      return;
    }
    setInfoMessage("");
    setLoading(true);
    try {
      await onCredentialRef.current?.(response.credential);
    } catch (err) {
      setInfoMessage(err?.message || "Google authentication failed.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (!clientId) return undefined;
    let active = true;

    loadGisScript()
      .then(() => {
        if (!active || !window.google?.accounts?.id) return;
        window.google.accounts.id.initialize({
          client_id: clientId,
          callback: handleCredential,
          ux_mode: "popup",
          context: mode === "register" ? "signup" : "signin"
        });

        if (gisHostRef.current) {
          gisHostRef.current.innerHTML = "";
          const width = Math.min(396, Math.max(240, gisHostRef.current.clientWidth || 360));
          window.google.accounts.id.renderButton(gisHostRef.current, {
            type: "standard",
            theme: "outline",
            size: "large",
            text: "continue_with",
            shape: "rectangular",
            logo_alignment: "left",
            width
          });
        }
        setGisReady(true);
      })
      .catch(() => {
        if (active) setGisReady(false);
      });

    return () => {
      active = false;
    };
  }, [clientId, mode, handleCredential]);

  const handleFallbackClick = () => {
    setInfoMessage("");
    if (!clientId) {
      setInfoMessage(
        "Google Sign-In requires GOOGLE_CLIENT_ID and VITE_GOOGLE_CLIENT_ID to be configured from Google Cloud Console."
      );
      return;
    }
    if (window.google?.accounts?.id) {
      window.google.accounts.id.prompt((notification) => {
        if (notification?.isNotDisplayed?.() || notification?.isSkippedMoment?.()) {
          setInfoMessage(
            "Popup or One Tap was dismissed by the browser. Click the Google button or allow popups for this origin."
          );
        }
      });
    } else {
      setInfoMessage("Google Identity Services could not be initialized. Please check network access.");
    }
  };

  return (
    <div className="si-google-auth-wrap">
      <div className={`si-google-btn-stack ${gisReady ? "has-gis" : ""}`}>
        <button
          type="button"
          className="si-google-btn"
          onClick={handleFallbackClick}
          disabled={disabled || loading || (!configChecked && !envClientId)}
          aria-busy={loading}
        >
          {loading ? <Loader2 size={18} className="si-spin" /> : <GoogleGLogo />}
          <span>{loading ? "Connecting with Google..." : "Continue with Google"}</span>
        </button>

        {clientId && (
          <div
            ref={gisHostRef}
            className="si-gis-overlay"
            aria-label="Google Identity Sign-In overlay"
          />
        )}
      </div>

      {infoMessage && (
        <p className="si-google-notice" role="status">
          {infoMessage}
        </p>
      )}
    </div>
  );
}
