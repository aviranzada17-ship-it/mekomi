import { Outlet } from "react-router-dom";
import { Header } from "./Header";
import { BottomNav } from "./BottomNav";
import { ScrollToTop } from "./ScrollToTop";
import { ShabbatBanner } from "./ShabbatBanner";

export function Layout() {
  return (
    <div className="min-h-screen bg-bg">
      <ScrollToTop />
      <ShabbatBanner />
      <Header />
      <main>
        <Outlet />
      </main>
      <BottomNav />
    </div>
  );
}
