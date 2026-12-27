import { Suspense, lazy, useState } from "react";
import { useLocation } from "react-router-dom";
import { ChatbotLauncher } from "./ChatbotLauncher";
import "../styles/chatbot.css";
import { useAuth } from "../../../hooks";
const LazyChatWindow = lazy(() =>
  import("./ChatWindow").then((m) => ({ default: m.ChatWindow }))
);

export function SportifyChatbot() {
  const { pathname } = useLocation();
  const { user } = useAuth();
  const [isOpen, setIsOpen] = useState(false);
  const [hasLoadedOnce, setHasLoadedOnce] = useState(false);
  const [hasUnread, setHasUnread] = useState(false);

  const inStudio = pathname.startsWith("/customize");

  const handleToggle = () => {
    setIsOpen((prev) => {
      const next = !prev;
      if (next) {
        setHasLoadedOnce(true);
        setHasUnread(false);
      }
      return next;
    });
  };

  const handleClose = () => {
    setIsOpen(false);
  };
  if (user?.role === "admin") {
    return null;
  }
  return (
    <>
      {hasLoadedOnce && isOpen && (
        <Suspense
          fallback={
            <div
              className={`dk-window dk-loading-shell ${inStudio ? "in-studio" : ""}`}
              aria-live="polite"
            >
              <div className="dk-loading-body">Loading DISEK AI...</div>
            </div>
          }
        >
          <LazyChatWindow
            key={user?.id || "guest"}
            isOpen={isOpen}
            inStudio={inStudio}
            onMinimize={handleClose}
            onClose={handleClose}
            onNewReplyUnread={() => setHasUnread(true)}
          />
        </Suspense>
      )}

      <ChatbotLauncher
        isOpen={isOpen}
        hasUnread={hasUnread}
        inStudio={inStudio}
        onToggle={handleToggle}
      />
    </>
  );
}
