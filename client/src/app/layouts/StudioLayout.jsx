import { useEffect } from "react";
import { Outlet, useLocation } from "react-router-dom";
import { Header } from "../../features/Header";

export function StudioLayout() {
  const { pathname } = useLocation();

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);

  return (
    <>
      <Header />
      <main style={{ flex: 1 }}>
        <Outlet />
      </main>
    </>
  );
}
