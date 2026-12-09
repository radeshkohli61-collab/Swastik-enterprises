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
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);

    try {
      const res = await fetch("/api/quotes", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          full_name: formData.name,
          phone: formData.phone,
          event_type: formData.eventType,
          event_date: formData.eventDate || null,
          location: formData.venue,
          guest_count: "Not specified",
          details: formData.notes,
        }),
      });

      if (!res.ok) {
        const err = await res.json().catch(() => ({}));
        console.error("Error saving quote:", err.error || res.statusText);
      }
    } catch (err) {
      console.error("Network error saving quote:", err);
    }

    setIsSubmitting(false);

    // Open WhatsApp with prefilled message
    const message = `*New Event Enquiry - ${SITE_CONFIG.name}*
*Name:* ${formData.name}
*Phone:* ${formData.phone}
*Event Type:* ${formData.eventType}
*Date:* ${formData.eventDate || "Not decided"}
*Venue/City:* ${formData.venue || "Not decided"}
*Requirements:* ${formData.notes || "N/A"}`;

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
            Share your occasion details and get a customized concept & quote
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
              placeholder="+91 XXXXX XXXXX"
              value={formData.phone}
              onChange={(e) =>
                setFormData({ ...formData, phone: e.target.value })
              }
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
              <option>Wedding & Mandap Decor</option>
              <option>Tent House, Lighting & Sound</option>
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

          <div className="md:col-span-2">
            <label className="block text-sm font-medium text-stone-300 mb-2">
              Venue / Location & Requirements
            </label>
            <textarea
              rows={3}
              placeholder="Tell us about your venue, approximate guest count, or specific tent/decor requirements..."
              value={formData.notes}
              onChange={(e) =>
                setFormData({ ...formData, notes: e.target.value })
              }
              className="w-full rounded-xl bg-stone-900 border border-stone-700 px-4 py-3 text-white focus:outline-none focus:border-amber-500"
            />
          </div>

          <div className="md:col-span-2">
            <button
              type="submit"
              disabled={isSubmitting}
              className="w-full bg-amber-600 hover:bg-amber-500 text-white font-semibold py-3.5 px-6 rounded-xl flex items-center justify-center gap-2 transition-colors disabled:opacity-50"
            >
              <Send className="w-4 h-4" />{" "}
              {isSubmitting
                ? "Saving & Opening..."
                : "Send Enquiry via WhatsApp"}
            </button>
          </div>
        </form>
      </div>
    </section>
  );
}
