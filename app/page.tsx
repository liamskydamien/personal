import type { Viewport } from "next";
import { HomeSidebar } from "@/components/home/HomeSidebar";
import { HomeFooter, HomeMain } from "@/components/home/HomeMain";
import { HomeScrollMemory } from "@/components/HomeLink";

/** Match the mobile browser chrome to the page background. */
export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#fafafa" },
    { media: "(prefers-color-scheme: dark)", color: "#070707" },
  ],
};

export default function Home() {
  return (
    <div className="lp" id="home">
      <HomeScrollMemory />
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
