"use client";

import { useState } from "react";
import { SERVICE_CATEGORIES } from "../data/content";
import { Sparkles, CheckCircle2, ArrowRight } from "lucide-react";

export default function ServicesGrid() {
  const [selectedCategory, setSelectedCategory] = useState<string>("all");

  const allItems = SERVICE_CATEGORIES.flatMap((category) =>
    category.items.map((item) => ({
      ...item,
      categoryTitle: category.title,
      categoryId: category.id,
    })),
  );

  const filteredItems =
    selectedCategory === "all"
      ? allItems
      : allItems.filter((item) => item.categoryId === selectedCategory);

  return (
    <section
      id="services"
      className="py-10 md:py-20 bg-stone-50 text-stone-900"
    >
      {/* Sticky Category Filter Bar */}
      <div className="sticky top-14 sm:top-16 md:top-20 z-30 bg-stone-50/95 backdrop-blur-md border-b border-stone-200 py-3 mb-6 shadow-xs">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center gap-2 overflow-x-auto pb-1 scrollbar-none">
            <button
              onClick={() => setSelectedCategory("all")}
              className={`px-4 py-2 rounded-full text-xs sm:text-sm font-bold whitespace-nowrap transition-all ${
                selectedCategory === "all"
                  ? "bg-stone-950 text-amber-400 shadow-md"
                  : "bg-white text-stone-600 border border-stone-200 hover:border-amber-500/50"
              }`}
            >
              All Services
            </button>
            {SERVICE_CATEGORIES.map((category) => (
              <button
                key={category.id}
                onClick={() => setSelectedCategory(category.id)}
                className={`px-4 py-2 rounded-full text-xs sm:text-sm font-bold whitespace-nowrap transition-all ${
                  selectedCategory === category.id
                    ? "bg-stone-950 text-amber-400 shadow-md"
                    : "bg-white text-stone-600 border border-stone-200 hover:border-amber-500/50"
                }`}
              >
                {category.title}
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Section Heading */}
        <div className="text-center max-w-3xl mx-auto mb-8">
          <span className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-amber-500/10 border border-amber-500/30 text-amber-600 text-xs font-bold uppercase tracking-wider mb-2">
            <Sparkles className="w-3.5 h-3.5" /> Our Services &amp; Bulk
            Inventory
          </span>
          <h2 className="text-2xl sm:text-4xl font-extrabold text-stone-900 tracking-tight">
            Government Tenders, Rallies &amp; Heavy Equipment
          </h2>
          <p className="text-xs sm:text-base text-stone-600 mt-2 leading-relaxed">
            Equipped with 3,000+ chairs, 15+ LED counters, and official
            execution capabilities for massive public events and political
            rallies.
          </p>
        </div>

        {/* Vertical Stacked Grid (Columns on Tablet/Desktop, Single Column Stack on Mobile) */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6">
          {filteredItems.map((item, idx) => (
            <div
              key={idx}
              className="bg-white rounded-2xl border-2 border-stone-200 hover:border-amber-500/60 p-5 sm:p-6 shadow-sm flex flex-col justify-between transition-all relative"
            >
              {item.tag && (
                <span className="absolute -top-3 right-4 bg-stone-950 text-amber-400 border border-amber-500/40 text-[10px] font-extrabold uppercase tracking-wider px-3 py-0.5 rounded-full shadow-xs whitespace-nowrap">
                  {item.tag}
                </span>
              )}

              <div>
                <span className="block text-[11px] font-bold uppercase tracking-wider text-amber-600 mb-1">
                  {item.categoryTitle}
                </span>

                <h3 className="text-base sm:text-lg font-extrabold text-stone-900">
                  {item.name}
                </h3>
                <p className="text-xs sm:text-sm text-stone-600 mt-2 leading-relaxed">
                  {item.detail}
                </p>
              </div>

              <div className="mt-5 pt-3.5 border-t border-stone-100 flex items-center justify-between text-xs font-bold text-amber-600">
                <span className="flex items-center gap-1.5">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />{" "}
                  Available for Bulk Booking
                </span>
                <ArrowRight className="w-4 h-4 shrink-0" />
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
