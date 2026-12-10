import { Suspense, lazy, useState } from "react";
import { useLocation } from "react-router-dom";
import { ChatbotLauncher } from "./ChatbotLauncher";
import "../styles/chatbot.css";

const LazyChatWindow = lazy(() =>
  import("./ChatWindow").then((m) => ({ default: m.ChatWindow }))
);

export function SportifyChatbot() {
  const { pathname } = useLocation();
  const [isOpen, setIsOpen] = useState(false);
  const [hasLoadedOnce, setHasLoadedOnce] = useState(false);
  const [hasUnread, setHasUnread] = useState(false);

  if (pathname.startsWith("/admin")) {
    return null;
  }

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

  return (
    <>
      {hasLoadedOnce && isOpen && (
        <Suspense
          fallback={
            <div
              className={`dk-window dk-loading-shell ${inStudio ? "in-studio" : ""}`}
              aria-live="polite"
            >
              <div className="dk-loading-body">Loading Ask Disek...</div>
            </div>
          }
        >
          <LazyChatWindow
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
