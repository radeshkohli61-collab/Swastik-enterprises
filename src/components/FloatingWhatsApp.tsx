"use client";

import { SITE_CONFIG } from "../data/content";
import { MessageCircle } from "lucide-react";

export default function FloatingWhatsApp() {
  const whatsappUrl = `https://wa.me/${SITE_CONFIG.whatsappNumber}?text=${encodeURIComponent(
    `Hi ${SITE_CONFIG.name}, I'm visiting your website and would like to enquire about your event services.`,
  )}`;

  return (
    <a
      href={whatsappUrl}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Chat on WhatsApp"
      className="fixed bottom-24 md:bottom-6 right-4 md:right-6 z-40 bg-emerald-600 hover:bg-emerald-500 text-white p-3.5 md:p-4 rounded-full shadow-2xl flex items-center justify-center transition-transform hover:scale-110 active:scale-95 group"
    >
      <MessageCircle className="w-6 h-6 md:w-7 md:h-7" />
      <span className="max-w-0 overflow-hidden whitespace-nowrap group-hover:max-w-xs transition-all duration-300 ease-in-out text-sm font-semibold pl-0 group-hover:pl-2">
        Chat with Us
      </span>
    </a>
  );
}
