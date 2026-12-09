import { BrowserRouter } from "react-router-dom";
import { ToastProvider } from "../../context/ToastContext";
import { AuthProvider } from "../../context/AuthContext";
import { CartProvider } from "../../context/CartContext";
import { UserLibraryProvider } from "../../context/UserLibraryContext";

export function AppProviders({ children }) {
  return (
    <BrowserRouter>
      <ToastProvider>
        <AuthProvider>
          <CartProvider>
            <UserLibraryProvider>{children}</UserLibraryProvider>
          </CartProvider>
        </AuthProvider>
      </ToastProvider>
    </BrowserRouter>
  );
}
