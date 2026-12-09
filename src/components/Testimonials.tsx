"use client";

import { GOOGLE_REVIEWS, GOOGLE_PROFILE_LINK } from "../data/content";
import { Star, ExternalLink, CheckCircle2 } from "lucide-react";

export default function Testimonials() {
  return (
    <section className="py-16 md:py-20 bg-white border-t border-stone-200 text-stone-900">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header with Google Rating Summary */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-10">
          <div>
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-amber-50 border border-amber-200 text-amber-700 text-xs font-bold uppercase tracking-wider mb-3">
              <Star className="w-3.5 h-3.5 fill-amber-500 text-amber-500" />{" "}
              Verified Google Reviews
            </div>
            <h2 className="text-3xl sm:text-4xl font-extrabold text-stone-900 tracking-tight">
              Trusted by Families &amp; Organizations
            </h2>
            <div className="flex items-center gap-2 mt-2.5">
              <span className="text-lg font-black text-stone-900">4.9</span>
              <div className="flex items-center text-amber-500">
                {[...Array(5)].map((_, i) => (
                  <Star
                    key={i}
                    className="w-4 h-4 fill-amber-500 text-amber-500"
                  />
                ))}
              </div>
              <span className="text-xs sm:text-sm text-stone-500 font-medium">
                based on Google Business Profile
              </span>
            </div>
          </div>

          <a
            href={GOOGLE_PROFILE_LINK}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center justify-center gap-2 bg-stone-950 hover:bg-stone-800 text-white text-xs sm:text-sm font-bold px-5 py-3 rounded-full transition-all shadow-md self-start md:self-auto"
          >
            <span>Write a Review on Google</span>
            <ExternalLink className="w-4 h-4 text-amber-400" />
          </a>
        </div>

        {/* Mobile Swipe Hint */}
        <div className="flex md:hidden items-center justify-center gap-1.5 text-xs font-bold text-amber-600 mb-4 animate-pulse">
          <span>Swipe left/right to read reviews</span>
          <span>← →</span>
        </div>

        {/* Reviews Track: Horizontal Scroll on Mobile, 3-Column Grid on Desktop */}
        <div className="flex md:grid md:grid-cols-3 gap-6 overflow-x-auto md:overflow-visible pb-4 md:pb-0 px-1 snap-x snap-mandatory scrollbar-thin scrollbar-thumb-amber-500">
          {GOOGLE_REVIEWS.map((review) => (
            <div
              key={review.id}
              className="min-w-72.5 sm:min-w-82.5 md:min-w-0 snap-center bg-stone-50 rounded-2xl border border-stone-200 p-6 shadow-xs flex flex-col justify-between"
            >
              <div>
                {/* Top Row: Stars & Google Badge */}
                <div className="flex items-center justify-between mb-3">
                  <div className="flex items-center gap-0.5 text-amber-500">
                    {[...Array(review.rating)].map((_, i) => (
                      <Star
                        key={i}
                        className="w-4 h-4 fill-amber-500 text-amber-500"
                      />
                    ))}
                  </div>
                  <span className="text-[11px] font-bold text-stone-400">
                    Google
                  </span>
                </div>

                {/* Review Text */}
                <p className="text-xs sm:text-sm text-stone-700 leading-relaxed italic">
                  &ldquo;{review.text}&rdquo;
                </p>
              </div>

              {/* Author Info */}
              <div className="mt-6 pt-4 border-t border-stone-200/80 flex items-center justify-between">
                <div>
                  <p className="text-sm font-extrabold text-stone-900 flex items-center gap-1.5">
                    {review.author}
                    <CheckCircle2 className="w-3.5 h-3.5 text-blue-600" />
                  </p>
                  <p className="text-[11px] text-stone-500">{review.timeAgo}</p>
                </div>
                {review.eventType && (
                  <span className="text-[10px] font-bold uppercase px-2.5 py-1 rounded-full bg-amber-100 text-amber-800">
                    {review.eventType}
                  </span>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
