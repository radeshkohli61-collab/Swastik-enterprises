"use client";

import { useState, FormEvent } from "react";
import { SITE_CONFIG } from "../data/content";
import { Send } from "lucide-react";

export default function QuoteForm() {
  const [formData, setFormData] = useState({
    name: "",
    phone: "",
    eventType: "Wedding & Mandap Decor",
    eventDate: "",
    venue: "",
    notes: "",
  });

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();

    const cleanPhone = formData.phone.replace(/\D/g, "");
    const cleanVenueAndNotes = formData.notes.trim();

    if (!/^[0-9]{10}$/.test(cleanPhone)) {
      alert("Please enter a valid 10-digit mobile number.");
      return;
    }

    if (!cleanVenueAndNotes) {
      alert("Please enter the Venue / Location & Requirements.");
      return;
    }

    try {
      await fetch("/api/quote", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: formData.name.trim(),
          phone: cleanPhone,
          eventType: formData.eventType,
          eventDate: formData.eventDate,
          venue: cleanVenueAndNotes,
          notes: cleanVenueAndNotes,
        }),
      });
    } catch {
      // Continue to WhatsApp even if network fails
    }

    const message = `*New Event Enquiry - ${SITE_CONFIG.name}*
*Name:* ${formData.name.trim()}
*Phone:* ${cleanPhone}
*Event Type:* ${formData.eventType}
*Date:* ${formData.eventDate || "Not decided"}
*Venue / Location & Requirements:* ${cleanVenueAndNotes}`;

    const whatsappUrl = `https://wa.me/${SITE_CONFIG.whatsappNumber}?text=${encodeURIComponent(
      message,
    )}`;
    window.open(whatsappUrl, "_blank");
  };

  return (
    <section id="quote" className="py-20 bg-stone-900 text-white">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-10">
          <h2 className="text-3xl md:text-4xl font-bold">
            Let&apos;s Plan Your Event
          </h2>
          <p className="text-stone-300 mt-2">
            Share your occasion details and get a customized concept &amp; quote
            directly on WhatsApp.
          </p>
        </div>

        <form
          onSubmit={handleSubmit}
          className="bg-stone-800/80 border border-stone-700 rounded-2xl p-6 md:p-8 grid grid-cols-1 md:grid-cols-2 gap-6"
        >
          <div>
            <label className="block text-sm font-medium text-stone-300 mb-2">
              Your Name *
            </label>
            <input
              type="text"
              required
              placeholder="Enter your full name"
              value={formData.name}
              onChange={(e) =>
                setFormData({ ...formData, name: e.target.value })
              }
              className="w-full rounded-xl bg-stone-900 border border-stone-700 px-4 py-3 text-white focus:outline-none focus:border-amber-500"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-stone-300 mb-2">
              Phone Number *
            </label>
            <input
              type="tel"
              required
              inputMode="numeric"
              pattern="[0-9]{10}"
              maxLength={10}
              title="Please enter a valid 10-digit mobile number"
              placeholder="9876543210"
              value={formData.phone}
              onChange={(e) => {
                const digitsOnly = e.target.value
                  .replace(/\D/g, "")
                  .slice(0, 10);
                setFormData({ ...formData, phone: digitsOnly });
              }}
              className="w-full rounded-xl bg-stone-900 border border-stone-700 px-4 py-3 text-white focus:outline-none focus:border-amber-500"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-stone-300 mb-2">
              Event Type
            </label>
            <select
              value={formData.eventType}
              onChange={(e) =>
                setFormData({ ...formData, eventType: e.target.value })
              }
              className="w-full rounded-xl bg-stone-900 border border-stone-700 px-4 py-3 text-white focus:outline-none focus:border-amber-500"
            >
              <option>Wedding &amp; Mandap Decor</option>
              <option>Tent House, Lighting &amp; Sound</option>
              <option>Haldi / Mehendi / Sangeet</option>
              <option>Birthday / Family Celebration</option>
              <option>Corporate / Institutional Event</option>
              <option>Other</option>
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-stone-300 mb-2">
              Event Date
            </label>
            <input
              type="date"
              value={formData.eventDate}
              onChange={(e) =>
                setFormData({ ...formData, eventDate: e.target.value })
              }
              className="w-full rounded-xl bg-stone-900 border border-stone-700 px-4 py-3 text-white focus:outline-none focus:border-amber-500"
            />
          </div>

          <div className="sm:col-span-2 md:col-span-2">
            <label className="block text-sm font-medium text-stone-300 mb-2">
              Venue / Location & Requirements *
            </label>
            <textarea
              required
              rows={3}
              placeholder="Enter your event venue/city and requirements..."
              value={formData.notes}
              onChange={(e) =>
                setFormData({ ...formData, notes: e.target.value })
              }
              className="w-full rounded-xl bg-[#181412] border border-stone-700/80 px-4 py-3 text-white placeholder:text-stone-500 focus:outline-none focus:border-amber-500 transition-colors resize-none"
            />
          </div>

          <div className="md:col-span-2">
            <button
              type="submit"
              className="w-full bg-amber-600 hover:bg-amber-500 text-white font-semibold py-3.5 px-6 rounded-xl flex items-center justify-center gap-2 transition-colors"
            >
              <Send className="w-4 h-4" /> Send Enquiry via WhatsApp
            </button>
          </div>
        </form>
      </div>
    </section>
  );
}
