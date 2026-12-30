/* eslint-disable @next/next/no-img-element -- Original Figma artwork is displayed at measured dimensions. */
"use client";

import { useEffect, useState } from "react";
import gsap from "gsap";
import { ScrollToPlugin } from "gsap/ScrollToPlugin";
import RaceCalendar from "@/components/race-calendar/RaceCalendar";
import Achievements from "@/components/achievements/Achievements";
import WheelGarage from "@/components/wheel-garage/WheelGarage";
import PreviousSponsors from "@/components/sponsors/PreviousSponsors";
import SponsorContact from "@/components/sponsors/SponsorContact";
import SiteFooter from "@/components/footer/SiteFooter";
import SiteNav from "@/components/site-nav/SiteNav";

const asset = (name: string) => `/assets/${name}`;
const LANDING_VIDEO_URL = "https://landingvideocdn.elanprabhu009.workers.dev/landing.mp4";
const NEXT_SECTION_SCROLL_DURATION = 1; // seconds

type Box = { x: number; y: number; w: number; h: number; opacity?: number; radius?: number; fit?: "cover" | "contain" };

function Layer({ src, box, alt = "", className = "" }: { src: string; box: Box; alt?: string; className?: string }) {
  return <img src={asset(src)} alt={alt} className={`absolute ${className}`} style={{ left: box.x, top: box.y, width: box.w, height: box.h, opacity: box.opacity, borderRadius: box.radius, objectFit: box.fit ?? "cover" }} />;
}

function LandingVideo() {
  const [failed, setFailed] = useState(false);
  const configured = !LANDING_VIDEO_URL.includes("YOUR-ACTUAL-CLOUDFLARE-PROJECT");

  return <div className="landing-video" aria-hidden="true">
    {configured && !failed && <video
      src={process.env.NODE_ENV === "development" ? "/landing-faststart.mp4" : LANDING_VIDEO_URL}
      autoPlay muted loop playsInline preload="auto"
      onError={() => setFailed(true)}
    />}
  </div>;
}

function navigateToSection(id: string, mobile = false) {
  const target = document.getElementById(mobile ? `mobile-${id}` : id);
  if (!target) return;
  const y = target.getBoundingClientRect().top + window.scrollY;
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
    window.scrollTo(0, y);
  } else {
    gsap.registerPlugin(ScrollToPlugin);
    gsap.to(window, { scrollTo: { y, autoKill: true }, duration: 0.9, ease: "power2.inOut", overwrite: "auto" });
  }
  window.history.replaceState(null, "", `#${id}`);
}

function DesktopPage() {
  const [viewport, setViewport] = useState({ width: 1440, height: 859 });
  useEffect(() => {
    const update = () => setViewport({ width: window.innerWidth, height: window.innerHeight });
    update();
    window.addEventListener("resize", update);
    return () => window.removeEventListener("resize", update);
  }, []);
  const heroScale = Math.max(viewport.width / 1440, viewport.height / 859);

  return <div className="desktop-page">
    <div className="desktop-hero">
      <section id="home" className="hero-art" style={{ transform: `scale(${heroScale})` }} aria-label="Team Unwired" data-landing-hero>
        <Layer src="team-wordmark-clean.png" box={{ x: -18, y: 231, w: 783, h: 193 }} className="hero-wordmark" alt="TEAM" />
        <Layer src="gemini-generated-image-bogtqzbogtqzbogt1.png" box={{ x: 438, y: 378, w: 922, h: 226 }} className="hero-wordmark" alt="UNWIRED" />
      </section>
      <div className="hero-header">
        <img src={asset("logo1.png")} alt="Team Unwired logo" className="hero-logo" />
        <SiteNav onSectionNavigate={(id) => navigateToSection(id)} />
      </div>
    </div>
    <main>
      <RaceCalendar id="gallery" />
      <Achievements id="about" />
      <WheelGarage id="projects" />
      <PreviousSponsors id="sponsors" />
      <SponsorContact id="sponsor-contact" />
    </main>
    <SiteFooter id="contacts" />
  </div>;
}

function MobilePage() {
  return <div className="mobile-page">
    <header id="mobile-home" className="mobile-hero" data-landing-hero>
      <div className="mobile-header">
        <img src={asset("logo1.png")} alt="Team Unwired logo" className="mobile-logo" />
        <SiteNav onSectionNavigate={(id) => navigateToSection(id, true)} />
      </div>
      <div className="absolute inset-x-0 top-1/2 z-10 -translate-y-1/2">
        <img src={asset("team-wordmark-clean.png")} alt="TEAM" className="hero-wordmark w-[72%]" />
        <img src={asset("gemini-generated-image-bogtqzbogtqzbogt1.png")} alt="UNWIRED" className="hero-wordmark ml-[18%] w-[81%]" />
      </div>
    </header>
    <main>
      <RaceCalendar id="mobile-gallery" />
      <Achievements id="mobile-about" />
      <WheelGarage id="mobile-projects" />
      <PreviousSponsors id="mobile-sponsors" />
      <SponsorContact id="mobile-sponsor-contact" />
    </main>
    <SiteFooter id="mobile-contacts" />
  </div>;
}

export default function Home() {
  useEffect(() => {
    const id = window.location.hash.slice(1);
    if (id && window.matchMedia("(max-width: 699px)").matches) {
      document.getElementById(`mobile-${id}`)?.scrollIntoView();
    }
  }, []);

  useEffect(() => {
    let snapping = false;
    const onWheel = (event: WheelEvent) => {
      if (snapping) {
        event.preventDefault();
        return;
      }
      if (event.deltaY <= 0) return;
      const mobile = window.matchMedia("(max-width: 699px)").matches;
      const next = document.getElementById(mobile ? "mobile-gallery" : "gallery");
      if (!next || window.scrollY >= window.innerHeight - 8) return;
      event.preventDefault();
      snapping = true;
      const y = next.getBoundingClientRect().top + window.scrollY;
      if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
        window.scrollTo(0, y);
        snapping = false;
      } else {
        gsap.registerPlugin(ScrollToPlugin);
        gsap.to(window, { scrollTo: { y, autoKill: false }, duration: NEXT_SECTION_SCROLL_DURATION, ease: "power2.inOut", overwrite: "auto", onComplete: () => { snapping = false; }, onInterrupt: () => { snapping = false; } });
      }
    };
    window.addEventListener("wheel", onWheel, { passive: false });
    return () => window.removeEventListener("wheel", onWheel);
  }, []);
  return <div className="landing-page"><LandingVideo /><DesktopPage /><MobilePage /></div>;
}
