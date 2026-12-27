import { useEffect, useRef, useState } from "react";
import { GoogleLogin } from "@react-oauth/google";
import { Loader2 } from "lucide-react";

const GOOGLE_CLIENT_ID = (
  (typeof import.meta !== "undefined" && import.meta.env?.VITE_GOOGLE_CLIENT_ID) ||
  ""
).trim();

export const isGoogleAuthEnabled = Boolean(GOOGLE_CLIENT_ID);

export function GoogleSignInButton({ mode = "login", onCredential, disabled = false }) {
  const [loading, setLoading] = useState(false);
  const [notice, setNotice] = useState("");
  const hostRef = useRef(null);
  const [btnWidth, setBtnWidth] = useState(280);

  useEffect(() => {
    const el = hostRef.current;
    if (!el) return undefined;
    const measure = () => {
      const next = Math.max(200, Math.min(320, Math.floor(el.clientWidth || 280)));
      setBtnWidth(next);
    };
    measure();
    if (typeof ResizeObserver !== "undefined") {
      const ro = new ResizeObserver(measure);
      ro.observe(el);
      return () => ro.disconnect();
    }
    window.addEventListener("resize", measure);
    return () => window.removeEventListener("resize", measure);
  }, []);

  // Hide cleanly when VITE_GOOGLE_CLIENT_ID is not configured
  if (!GOOGLE_CLIENT_ID) {
    return null;
  }

  const handleSuccess = async (credentialResponse) => {
    const credential = credentialResponse?.credential;
    if (!credential) {
      setNotice("Google did not return an ID token. Please try again.");
      return;
    }

    setNotice("");
    setLoading(true);
    try {
      await onCredential?.(credential);
    } catch (err) {
      const msg = String(err?.message || "");
      if (msg.toLowerCase().includes("network")) {
        setNotice("Network error. Please check your connection and try again.");
      } else {
        setNotice(msg || "Google authentication was rejected. Please try again.");
      }
    } finally {
      setLoading(false);
    }
  };

  const handleError = () => {
    setLoading(false);
    setNotice(
      "Google sign-in popup was closed or cancelled. Please try again."
    );
  };

  const isBusy = disabled || loading;

  return (
    <div className="si-google-auth-wrap" aria-busy={loading}>
      <div ref={hostRef} className={`si-google-oauth-host ${isBusy ? "is-busy" : ""}`}>
        <GoogleLogin
          onSuccess={handleSuccess}
          onError={handleError}
          useOneTap={false}
          text="continue_with"
          context={mode === "register" ? "signup" : "signin"}
          shape="rectangular"
          size="large"
          theme="outline"
          logo_alignment="left"
          width={String(btnWidth)}
        />
        {loading && (
          <div className="si-google-loading-mask" role="status">
            <Loader2 size={16} className="si-spin" />
            <span>Connecting with Google...</span>
          </div>
        )}
      </div>

      {notice && (
        <p className="si-google-notice" role="alert">
          {notice}
        </p>
      )}
    </div>
  );
}
