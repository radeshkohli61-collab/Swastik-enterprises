"use client";

import { ViewTab } from "./Navbar";
import {
  Phone,
  Mail,
  MapPin,
  ShieldCheck,
  Clock,
  ExternalLink,
} from "lucide-react";
import { SITE_CONFIG } from "../data/content";

interface FooterProps {
  onNavigate: (tab: ViewTab) => void;
}

export default function Footer({ onNavigate }: FooterProps) {
  const currentYear = 2026;

  const handleNavClick = (tab: ViewTab, e: React.MouseEvent) => {
    e.preventDefault();
    onNavigate(tab);
  };

  return (
    <footer className="bg-stone-950 text-stone-300 border-t-2 border-amber-600/60 pb-24 md:pb-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-14 pb-10">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-10">
          {/* 1. BRAND & GST REGISTRATION */}
          <div className="space-y-4">
            <div>
              <span className="text-xl font-extrabold tracking-tight text-white">
                SWASTIK <span className="text-amber-500">ENTERPRISES</span>
              </span>
              <p className="text-[11px] uppercase tracking-widest text-stone-400 mt-1">
                Plan • Decor • Celebrate
              </p>
            </div>
            <p className="text-xs sm:text-sm text-stone-400 leading-relaxed">
              Premier wedding planners, tent decorators, and government-approved
              event contractors delivering seamless execution across Jammu &amp;
              Kashmir.
            </p>

            <div className="p-3.5 rounded-xl bg-stone-900 border border-stone-800 space-y-1.5">
              <div className="flex items-center gap-2 text-amber-400 text-xs font-bold">
                <ShieldCheck className="w-4 h-4 shrink-0" />
                <span>GST Registered Contractor</span>
              </div>
              <p className="text-xs font-mono text-stone-300">
                GSTIN:{" "}
                <span className="text-white font-semibold">01XXXXXXXXX1Z5</span>
              </p>
            </div>
          </div>

          {/* 2. QUICK NAVIGATION */}
          <div>
            <h3 className="text-sm font-bold text-white uppercase tracking-wider mb-4">
              Quick Links
            </h3>
            <ul className="space-y-2.5 text-xs sm:text-sm">
              <li>
                <button
                  onClick={(e) => handleNavClick("home", e)}
                  className="hover:text-amber-400 transition-colors text-left"
                >
                  Home
                </button>
              </li>
              <li>
                <button
                  onClick={(e) => handleNavClick("services", e)}
                  className="hover:text-amber-400 transition-colors text-left"
                >
                  Our Services
                </button>
              </li>
              <li>
                <button
                  onClick={(e) => handleNavClick("gallery", e)}
                  className="hover:text-amber-400 transition-colors text-left"
                >
                  Event Gallery
                </button>
              </li>
              <li>
                <button
                  onClick={(e) => handleNavClick("quote", e)}
                  className="hover:text-amber-400 transition-colors text-left"
                >
                  Book Event / Quote
                </button>
              </li>
              <li>
                <button
                  onClick={(e) => handleNavClick("partners", e)}
                  className="text-amber-400 font-semibold hover:text-amber-300 transition-colors text-left"
                >
                  Refer &amp; Earn Program
                </button>
              </li>
            </ul>
          </div>

          {/* 3. CONTACT DETAILS */}
          <div>
            <h3 className="text-sm font-bold text-white uppercase tracking-wider mb-4">
              Contact Us
            </h3>
            <ul className="space-y-3 text-xs sm:text-sm">
              <li className="flex items-start gap-3">
                <MapPin className="w-4 h-4 text-amber-500 shrink-0 mt-0.5" />
                <span className="text-stone-400">
                  Main Bazar, Sunderbani, Distt. Rajouri, J&amp;K - 185153
                </span>
              </li>
              <li className="flex items-center gap-3">
                <Phone className="w-4 h-4 text-amber-500 shrink-0" />
                <a
                  href={`tel:${SITE_CONFIG.phone}`}
                  className="hover:text-white transition-colors font-medium"
                >
                  {SITE_CONFIG.phone}
                </a>
              </li>
              <li className="flex items-center gap-3">
                <Mail className="w-4 h-4 text-amber-500 shrink-0" />
                <a
                  href={`mailto:${SITE_CONFIG.email}`}
                  className="hover:text-white transition-colors break-all"
                >
                  {SITE_CONFIG.email}
                </a>
              </li>
              <li className="flex items-center gap-3">
                <Clock className="w-4 h-4 text-amber-500 shrink-0" />
                <span className="text-stone-400">
                  Mon – Sun: 9:00 AM – 9:00 PM
                </span>
              </li>
            </ul>
          </div>

          {/* 4. GOOGLE MAP LOCATION */}
          <div>
            <div className="flex items-center justify-between mb-3">
              <h3 className="text-sm font-bold text-white uppercase tracking-wider">
                Our Location
              </h3>
              <a
                href="https://maps.google.com/?q=Swastik+Enterprises+Main+Bazar+Sunderbani"
                target="_blank"
                rel="noopener noreferrer"
                className="text-xs text-amber-400 hover:text-amber-300 font-semibold inline-flex items-center gap-1"
              >
                Directions <ExternalLink className="w-3 h-3" />
              </a>
            </div>
            <div className="w-full h-44 rounded-2xl overflow-hidden border border-stone-800 shadow-inner bg-stone-900">
              <iframe
                src="https://www.google.com/maps/embed?pb=!1m14!1m8!1m3!1d3344.3528793634373!2d74.4741039!3d33.0471754!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x391e4582f264b3ab%3A0x34dd6c06065da4ab!2sSwastik%20Tent%20and%20Light%20House!5e0!3m2!1sen!2sin!4v1796645119927!5m2!1sen!2sin"
                width="600"
                height="450"
                style={{ border: 0 }}
                allowFullScreen
                loading="lazy"
                referrerPolicy="strict-origin-when-cross-origin"
              />
            </div>
          </div>
        </div>
      </div>

      <div className="border-t border-stone-900 bg-black/40 py-5 px-4">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-stone-500 text-center sm:text-left">
          <p>
            © {currentYear}{" "}
            <strong className="text-stone-300">Swastik Enterprises</strong>. All
            Rights Reserved.
          </p>
          <p>
            GST Registered Event &amp; Tent Contractor • Sunderbani, J&amp;K
          </p>
        </div>
      </div>
    </footer>
  );
}
