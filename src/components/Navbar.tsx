"use client";

import {
  Home,
  Sparkles,
  Image as ImageIcon,
  Award,
  CalendarCheck,
  PhoneCall,
} from "lucide-react";
import { SITE_CONFIG } from "../data/content";

export type ViewTab = "home" | "services" | "gallery" | "partners" | "quote";

interface NavbarProps {
  activeView: ViewTab;
  onSwitchView: (view: ViewTab) => void;
}

const NAV_TABS: { id: ViewTab; label: string; icon: React.ElementType }[] = [
  { id: "home", label: "Home", icon: Home },
  { id: "services", label: "Services", icon: Sparkles },
  { id: "gallery", label: "Gallery", icon: ImageIcon },
  { id: "partners", label: "Partners", icon: Award },
  { id: "quote", label: "Book Now", icon: CalendarCheck },
];

export default function Navbar({ activeView, onSwitchView }: NavbarProps) {
  return (
    <>
      {/* TOP HEADER BAR (Desktop & Mobile) */}
      {/* TOP HEADER BAR */}
      <header className="sticky top-0 z-40 bg-stone-950/95 backdrop-blur-md text-white border-b border-stone-800">
        <div className="max-w-7xl mx-auto px-3.5 sm:px-6 lg:px-8 h-14 sm:h-20 flex items-center justify-between gap-2">
          <button
            onClick={() => onSwitchView("home")}
            className="text-left group focus:outline-none min-w-0"
          >
            <span className="text-base sm:text-xl font-extrabold tracking-tight block truncate group-hover:text-amber-400 transition-colors">
              SWASTIK <span className="text-amber-500">ENTERPRISES</span>
            </span>
            <span className="text-[8px] sm:text-[10px] tracking-[0.18em] sm:tracking-[0.22em] text-stone-400 font-semibold block truncate">
              {SITE_CONFIG.tagline}
            </span>
          </button>

          {/* Desktop Navigation Tabs */}
          <nav className="hidden md:flex items-center gap-2 bg-stone-900/90 p-1.5 rounded-full border border-stone-800">
            {NAV_TABS.map((tab) => {
              const Icon = tab.icon;
              const isActive = activeView === tab.id;
              return (
                <button
                  key={tab.id}
                  onClick={() => onSwitchView(tab.id)}
                  className={`flex items-center gap-2 px-4 py-2 rounded-full text-sm font-semibold transition-all duration-200 ${
                    isActive
                      ? "bg-amber-600 text-white shadow-lg shadow-amber-600/25 scale-105"
                      : "text-stone-300 hover:text-white hover:bg-stone-800"
                  }`}
                >
                  <Icon className="w-4 h-4" />
                  <span>{tab.label}</span>
                </button>
              );
            })}
          </nav>

          <a
            href={`tel:${SITE_CONFIG.phone}`}
            className="shrink-0 inline-flex items-center gap-1.5 bg-amber-600/15 hover:bg-amber-600 text-amber-400 hover:text-white border border-amber-500/30 px-3 py-1.5 sm:px-3.5 sm:py-2 rounded-full text-xs md:text-sm font-semibold transition-all duration-200"
          >
            <PhoneCall className="w-3.5 h-3.5 md:w-4 md:h-4" />
            <span className="hidden sm:inline">{SITE_CONFIG.phone}</span>
            <span className="sm:hidden">Call</span>
          </a>
        </div>
      </header>

      {/* MOBILE BOTTOM NAVIGATION DOCK */}
      <nav
        aria-label="Mobile Navigation"
        className="md:hidden fixed bottom-0 inset-x-0 z-50 bg-stone-950/95 backdrop-blur-lg border-t border-stone-800 px-1.5 pt-1.5 pb-[max(0.5rem,env(safe-area-inset-bottom))]"
      >
        <div className="grid grid-cols-5 gap-1">
          {NAV_TABS.map((tab) => {
            const Icon = tab.icon;
            const isActive = activeView === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => onSwitchView(tab.id)}
                className={`flex flex-col items-center justify-center py-1.5 rounded-xl transition-all ${
                  isActive
                    ? "bg-amber-600 text-white shadow-md"
                    : "text-stone-400 hover:text-white active:scale-95"
                }`}
              >
                <Icon className="w-4 h-4" />
                <span className="text-[10px] font-semibold mt-0.5 leading-tight">
                  {tab.label}
                </span>
              </button>
            );
          })}
        </div>
      </nav>
    </>
  );
}
