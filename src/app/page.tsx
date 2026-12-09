"use client";

import { useState } from "react";
import { HERO_CONTENT, SITE_CONFIG } from "../data/content";
import Navbar, { ViewTab } from "../components/Navbar";
import ServicesGrid from "../components/ServicesGrid";
import PhotoGallery from "../components/PhotoGallery";
import PartnerRewards from "../components/PartnerRewards";
import QuoteForm from "../components/QuoteForm";
import Testimonials from "../components/Testimonials";
import Footer from "../components/Footer";
import FloatingWhatsApp from "../components/FloatingWhatsApp";
import { MessageCircle, ArrowRight } from "lucide-react";

export default function SwastikDynamicApp() {
  const [activeView, setActiveView] = useState<ViewTab>("home");

  const switchView = (view: ViewTab) => {
    setActiveView(view);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  return (
    <div className="min-h-screen flex flex-col bg-stone-50 text-stone-900 pb-20 md:pb-0">
      {/* Clean Separated Navigation Bar */}
      <Navbar activeView={activeView} onSwitchView={switchView} />

      {/* Main Viewport */}
      <main className="flex-1 view-transition overflow-x-hidden">
        {activeView === "home" && (
          <div>
            {/* HERO SECTION WITH LUXURY DECOR BACKGROUND IMAGE */}
            <div className="relative bg-stone-950 text-white py-6 sm:py-16 md:py-24 overflow-hidden">
              {/* Background Event Decor Image with Dark Gradient Overlay */}
              <div
                className="absolute inset-0 bg-cover bg-center opacity-30 mix-blend-overlay"
                style={{
                  backgroundImage: `url('https://images.unsplash.com/photo-1519225421980-715cb0215aed?q=80&w=1600&auto=format&fit=crop')`,
                }}
              />
              <div className="absolute inset-0 bg-linear-to-t from-stone-950 via-stone-950/80 to-stone-950/40" />

              <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center sm:text-left">
                <div className="max-w-3xl">
                  <span className="inline-block px-3 py-1 rounded-full bg-amber-500/15 border border-amber-500/40 text-amber-400 text-[11px] sm:text-xs font-bold uppercase tracking-widest mb-3">
                    {HERO_CONTENT.badge}
                  </span>

                  <h1 className="text-2xl sm:text-5xl md:text-6xl font-extrabold tracking-tight leading-[1.12]">
                    Grand Celebrations, <br className="hidden sm:inline" />
                    <span className="text-amber-500">
                      Flawlessly Planned &amp; Executed.
                    </span>
                  </h1>

                  {/* Shayari Line */}
                  <p className="text-xs sm:text-xl text-amber-100/90 font-medium italic mt-3 sm:mt-5 tracking-wide">
                    &ldquo;Har khwahish ko rang de, har jashn ko misaal bana de
                    — Swastik Enterprises aapke har sapne ko haqeeqat saja
                    de.&rdquo;
                  </p>

                  {/* Compact Side-by-Side Action Buttons */}
                  <div className="grid grid-cols-2 sm:flex sm:flex-wrap items-center justify-center sm:justify-start gap-2 sm:gap-4 mt-6">
                    <button
                      onClick={() => switchView("quote")}
                      className="col-span-2 bg-amber-600 hover:bg-amber-500 active:scale-95 text-white font-bold px-5 py-3 rounded-full inline-flex items-center justify-center gap-2 text-xs sm:text-sm transition-all shadow-lg shadow-amber-600/30"
                    >
                      {HERO_CONTENT.primaryCta}{" "}
                      <ArrowRight className="w-4 h-4" />
                    </button>
                    <button
                      onClick={() => switchView("gallery")}
                      className="bg-stone-900/90 hover:bg-stone-800 border border-stone-700 text-white font-semibold px-4 py-3 rounded-full text-xs sm:text-sm transition-all text-center"
                    >
                      Portfolio
                    </button>
                    <a
                      href={`https://wa.me/${SITE_CONFIG.whatsappNumber}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="bg-emerald-600 hover:bg-emerald-500 text-white font-semibold px-4 py-3 rounded-full inline-flex items-center justify-center gap-1.5 text-xs sm:text-sm transition-all shadow-md"
                    >
                      <MessageCircle className="w-4 h-4" /> WhatsApp
                    </a>
                  </div>
                </div>
              </div>
            </div>
            <Testimonials />
          </div>
        )}

        {activeView === "services" && <ServicesGrid />}
        {activeView === "gallery" && <PhotoGallery />}
        {activeView === "partners" && <PartnerRewards />}
        {activeView === "quote" && <QuoteForm />}
      </main>

      {/* Single Global Footer & Floating WhatsApp */}
      <Footer onNavigate={switchView} />
      <FloatingWhatsApp />
    </div>
  );
}
