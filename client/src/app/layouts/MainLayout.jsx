import { useEffect } from "react";
import { Outlet, useLocation } from "react-router-dom";
import { Header } from "../../features/Header";
import { Footer } from "../../features/Footer";

export function MainLayout() {
  const { pathname } = useLocation();

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);

  return (
    <>
      <a href="#main-content" className="si-skip-link">
        Skip to main content
      </a>
      <Header />
      <main id="main-content" style={{ flex: 1 }} tabIndex={-1}>
        <Outlet />
      </main>
      <Footer />
    </>
  );
}
