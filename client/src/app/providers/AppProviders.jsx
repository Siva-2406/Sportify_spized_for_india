import { BrowserRouter } from "react-router-dom";
import { GoogleOAuthProvider } from "@react-oauth/google";
import { ToastProvider } from "../../context/ToastContext";
import { AuthProvider } from "../../context/AuthContext";
import { CartProvider } from "../../context/CartContext";
import { UserLibraryProvider } from "../../context/UserLibraryContext";
import { ThemeProvider } from "../../context/ThemeContext";
import { CatalogueProvider } from "../../context/CatalogueContext";

const GOOGLE_CLIENT_ID = (
  (typeof import.meta !== "undefined" && import.meta.env?.VITE_GOOGLE_CLIENT_ID) ||
  ""
).trim();

export function AppProviders({ children }) {
  const tree = (
    <BrowserRouter>
      <ThemeProvider>
        <ToastProvider>
          <AuthProvider>
            <CatalogueProvider>
              <CartProvider>
                <UserLibraryProvider>
                  {children}
                </UserLibraryProvider>
              </CartProvider>
            </CatalogueProvider>
          </AuthProvider>
        </ToastProvider>
      </ThemeProvider>
    </BrowserRouter>
  );

  // If VITE_GOOGLE_CLIENT_ID is missing, render without crashing or breaking the app
  if (!GOOGLE_CLIENT_ID) {
    return tree;
  }

  return (
    <GoogleOAuthProvider clientId={GOOGLE_CLIENT_ID}>
      {tree}
    </GoogleOAuthProvider>
  );
}
