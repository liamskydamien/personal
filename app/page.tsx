import type { Viewport } from "next";
import { HomeSidebar } from "@/components/home/HomeSidebar";
import { HomeFooter, HomeMain } from "@/components/home/HomeMain";

/** Match the mobile browser chrome to the page background. */
export const viewport: Viewport = {
  themeColor: "#070707",
};

export default function Home() {
  return (
    <div className="lp" id="home">
      <div className="lp-shell">
        <HomeSidebar />
        <div className="lp-content">
          <HomeMain />
          <HomeFooter />
        </div>
      </div>
    </div>
  );
}
