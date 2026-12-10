/* eslint-disable @next/next/no-img-element */
"use client";

import { useState, useEffect, useRef } from "react";
import {
  GALLERY_CATEGORIES,
  GALLERY_ITEMS,
  GalleryItem,
  SITE_CONFIG,
} from "../data/content";
import {
  X,
  ZoomIn,
  ShieldCheck,
  Play,
  Pause,
  RotateCcw,
  ChevronDown,
  ChevronUp,
} from "lucide-react";

export interface MediaItem extends GalleryItem {
  type?: "image" | "video";
  videoUrl?: string;
}

// Rearrange video items in the exact order you want them to appear
const VIDEO_GALLERY_ITEMS: MediaItem[] = [
  {
    id: "vid-1",
    title: "Golden Elegance-Grand Wedding",
    category: "Weddings",
    location: "Sunderbani",
    imageUrl: "",
    type: "video",
    videoUrl: "/videos/event1.mp4",
  },
  {
    id: "vid-2",
    title: "Pink & White Elegance-Décor",
    category: "Weddings",
    location: "Sunderbani",
    imageUrl: "",
    type: "video",
    videoUrl: "/videos/event2.mp4",
  },
  {
    id: "vid-3",
    title: "Royal Gold & Champagne Décor",
    category: "Lighting",
    location: "Sunderbani",
    imageUrl: "",
    type: "video",
    videoUrl: "/videos/event3.mp4",
  },
  {
    id: "vid-4",
    title: "Maroon & Antique Gold-Décor",
    category: "Lighting",
    location: "Sunderbani",
    imageUrl: "",
    type: "video",
    videoUrl: "/videos/event4.mp4",
  },
  {
    id: "vid-9",
    title: "LED Counter Display",
    category: "Lighting",
    location: "Sunderbani",
    imageUrl: "",
    type: "video",
    videoUrl: "/videos/led-counter.mp4",
  },
  {
    id: "vid-5",
    title: "Burgundy & Blush Pink-Décor",
    category: "Weddings",
    location: "Sunderbani",
    imageUrl: "",
    type: "video",
    videoUrl: "/videos/event5.mp4",
  },
  {
    id: "vid-6",
    title: "Royal Maroon Floral Gateway",
    category: "Lighting",
    location: "Sunderbani",
    imageUrl: "",
    type: "video",
    videoUrl: "/videos/event6.mp4",
  },
  {
    id: "vid-7",
    title: "Pink & Gold Floral-Decor",
    category: "Lighting",
    location: "Sunderbani",
    imageUrl: "",
    type: "video",
    videoUrl: "/videos/event7.mp4",
  },
  {
    id: "vid-8",
    title: "Corporate Conference-PCI",
    category: "Corporate",
    location: "Svs College",
    imageUrl: "",
    type: "video",
    videoUrl: "/videos/govt-tender2.mp4",
  },
];

const blockMediaAction = (e: React.SyntheticEvent) => {
  e.preventDefault();
};

export default function PhotoGallery() {
  const [selectedCategory, setSelectedCategory] = useState<string>("All");
  const [lightboxItem, setLightboxItem] = useState<MediaItem | null>(null);
  const [showAll, setShowAll] = useState<boolean>(false);

  // Tracks the currently active playing video ID to ensure only one plays at a time
  const [activeVideoId, setActiveVideoId] = useState<string | null>(null);

  const allMedia: MediaItem[] = [
    ...GALLERY_ITEMS.map((item) => ({ ...item, type: "image" as const })),
    ...VIDEO_GALLERY_ITEMS,
  ];

  const filteredItems =
    selectedCategory === "All"
      ? allMedia
      : allMedia.filter((item) => item.category === selectedCategory);

  // Show only first 6 items unless "Show More" is clicked
  const displayedItems = showAll ? filteredItems : filteredItems.slice(0, 6);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "s") {
        e.preventDefault();
      }
      if (e.key === "Escape") {
        setLightboxItem(null);
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, []);

  return (
    <section
      id="gallery"
      className="py-20 bg-white select-none"
      onContextMenu={blockMediaAction}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="text-center max-w-2xl mx-auto mb-10">
          <span className="text-amber-600 font-semibold tracking-wider uppercase text-sm">
            Our Portfolio
          </span>
          <h2 className="text-3xl md:text-4xl font-bold text-stone-900 mt-2">
            Recent Events, Videos &amp; Setups
          </h2>
          <p className="text-stone-600 mt-3">
            Explore our custom mandaps, waterproof tent installations, lighting
            designs, and live event walkthrough videos.
          </p>
        </div>

        {/* Category Filter Buttons
        <div className="flex flex-wrap justify-center gap-2.5 mb-12">
          {GALLERY_CATEGORIES.map((category) => (
            <button
              key={category}
              onClick={() => {
                setSelectedCategory(category);
                setShowAll(false);
              }}
              className={`px-5 py-2 rounded-full text-sm font-medium transition-all ${
                selectedCategory === category
                  ? "bg-stone-900 text-white shadow-sm"
                  : "bg-stone-100 text-stone-700 hover:bg-stone-200"
              }`}
            >
              {category}
            </button>
          ))}
        </div> */}

        {/* Gallery Grid (Vertical Instagram Ratio: aspect-[9/16]) */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {displayedItems.map((item) =>
            item.type === "video" ? (
              <VideoCard
                key={item.id}
                item={item}
                activeVideoId={activeVideoId}
                setActiveVideoId={setActiveVideoId}
                onOpenLightbox={() => setLightboxItem(item)}
              />
            ) : (
              <div
                key={item.id}
                onClick={() => setLightboxItem(item)}
                onContextMenu={blockMediaAction}
                className="group relative aspect-9/16 rounded-2xl overflow-hidden bg-stone-200 cursor-pointer border border-stone-200 shadow-sm"
              >
                <img
                  src={item.imageUrl}
                  alt={item.title}
                  draggable={false}
                  onDragStart={blockMediaAction}
                  onContextMenu={blockMediaAction}
                  className="w-full h-full object-cover pointer-events-none transition-transform duration-500 group-hover:scale-105"
                  onError={(e) => {
                    (e.target as HTMLElement).style.display = "none";
                  }}
                />

                <div className="absolute top-3 right-3 px-2.5 py-1 rounded bg-black/40 backdrop-blur-xs text-[10px] font-semibold tracking-widest text-white/80 pointer-events-none">
                  {SITE_CONFIG.name.toUpperCase()}
                </div>

                <div
                  onContextMenu={blockMediaAction}
                  className="absolute inset-0 bg-linear-to-t from-black/80 via-black/20 to-transparent opacity-90 sm:opacity-0 sm:group-hover:opacity-100 transition-opacity duration-300 flex flex-col justify-end p-5"
                >
                  <div className="flex items-end justify-between gap-2">
                    <div>
                      <span className="text-xs font-semibold text-amber-400 uppercase tracking-wider">
                        {item.category} · {item.location}
                      </span>
                      <h3 className="text-white font-bold text-lg leading-snug mt-0.5">
                        {item.title}
                      </h3>
                    </div>
                    <span className="p-2 rounded-full bg-white/15 text-white backdrop-blur-xs shrink-0">
                      <ZoomIn className="w-4 h-4" />
                    </span>
                  </div>
                </div>
              </div>
            ),
          )}
        </div>

        {/* Show More / Show Less Button */}
        {filteredItems.length > 6 && (
          <div className="text-center mt-12">
            <button
              onClick={() => setShowAll(!showAll)}
              className="inline-flex items-center gap-2 bg-stone-900 hover:bg-stone-800 text-white font-bold px-8 py-3.5 rounded-full text-sm transition-all shadow-md"
            >
              {showAll ? (
                <>
                  Show Less <ChevronUp className="w-4 h-4" />
                </>
              ) : (
                <>
                  View More Portfolio ({filteredItems.length - 6} more){" "}
                  <ChevronDown className="w-4 h-4" />
                </>
              )}
            </button>
          </div>
        )}
      </div>

      {/* Lightbox Modal */}
      {lightboxItem && (
        <div
          onClick={() => setLightboxItem(null)}
          onContextMenu={blockMediaAction}
          className="fixed inset-0 z-50 bg-black/90 backdrop-blur-sm flex items-center justify-center p-4"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            onContextMenu={blockMediaAction}
            onDoubleClick={blockMediaAction}
            className="relative max-w-md w-full bg-stone-900 rounded-2xl overflow-hidden border border-stone-800 shadow-2xl"
          >
            <button
              onClick={() => setLightboxItem(null)}
              aria-label="Close preview"
              className="absolute top-4 right-4 z-25 p-2 rounded-full bg-black/60 text-white hover:bg-black transition-colors"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="relative aspect-9/16 w-full bg-black flex items-center justify-center overflow-hidden">
              {lightboxItem.type === "video" ? (
                <video
                  src={lightboxItem.videoUrl}
                  controls
                  controlsList="nodownload"
                  disablePictureInPicture
                  autoPlay
                  playsInline
                  onContextMenu={blockMediaAction}
                  onDoubleClick={blockMediaAction}
                  className="max-h-full max-w-full object-contain"
                />
              ) : (
                <img
                  src={lightboxItem.imageUrl}
                  alt={lightboxItem.title}
                  draggable={false}
                  onDragStart={blockMediaAction}
                  onContextMenu={blockMediaAction}
                  className="max-h-full max-w-full object-contain pointer-events-none"
                />
              )}

              <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                <span className="text-white/10 text-xl font-black tracking-[0.2em] uppercase -rotate-12">
                  {SITE_CONFIG.name}
                </span>
              </div>
            </div>

            <div className="p-4 sm:px-6 flex flex-wrap items-center justify-between gap-4 bg-stone-950 text-white">
              <div>
                <p className="text-xs text-amber-400 font-semibold uppercase tracking-wider">
                  {lightboxItem.category} · {lightboxItem.location}
                </p>
                <h4 className="font-bold text-base sm:text-lg">
                  {lightboxItem.title}
                </h4>
              </div>
              <div className="flex items-center gap-1.5 text-xs text-stone-400">
                <ShieldCheck className="w-4 h-4 text-amber-500" />
                <span>Protected Media</span>
              </div>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}

function VideoCard({
  item,
  activeVideoId,
  setActiveVideoId,
  onOpenLightbox,
}: {
  item: MediaItem;
  activeVideoId: string | null;
  setActiveVideoId: (id: string | null) => void;
  onOpenLightbox: () => void;
}) {
  const cardRef = useRef<HTMLDivElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const [thumbnailUrl, setThumbnailUrl] = useState<string>("");

  const isPlaying = activeVideoId === item.id;

  useEffect(() => {
    if (!item.videoUrl) return;
    const video = document.createElement("video");
    video.src = item.videoUrl;
    video.crossOrigin = "anonymous";
    video.currentTime = 0.5;

    video.onloadeddata = () => {
      const canvas = document.createElement("canvas");
      canvas.width = video.videoWidth || 360;
      canvas.height = video.videoHeight || 640;
      const ctx = canvas.getContext("2d");
      if (ctx) {
        ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
        setThumbnailUrl(canvas.toDataURL("image/jpeg"));
      }
    };
  }, [item.videoUrl]);

  useEffect(() => {
    if (!videoRef.current) return;
    if (isPlaying) {
      videoRef.current.play().catch(() => {});
    } else {
      videoRef.current.pause();
    }
  }, [isPlaying]);

  useEffect(() => {
    const el = cardRef.current;
    if (!el) return;

    const observer = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        if (!entry.isIntersecting && activeVideoId === item.id) {
          videoRef.current?.pause();
          setActiveVideoId(null);
        }
      },
      { threshold: 0.25 },
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, [activeVideoId, item.id, setActiveVideoId]);

  const togglePlay = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (!videoRef.current) return;

    if (isPlaying) {
      setActiveVideoId(null);
    } else {
      setActiveVideoId(item.id);
    }
  };

  return (
    <div
      ref={cardRef}
      onClick={onOpenLightbox}
      onContextMenu={blockMediaAction}
      onDoubleClick={blockMediaAction}
      className="group relative aspect-9/16 rounded-2xl overflow-hidden bg-stone-900 cursor-pointer border border-stone-200 shadow-sm flex flex-col justify-between"
    >
      <video
        ref={videoRef}
        src={item.videoUrl}
        poster={thumbnailUrl}
        preload="metadata"
        playsInline
        controlsList="nodownload"
        disablePictureInPicture
        onContextMenu={blockMediaAction}
        onDoubleClick={blockMediaAction}
        onEnded={() => setActiveVideoId(null)}
        className="absolute inset-0 w-full h-full object-cover"
      />

      <div className="absolute top-3 right-3 z-10 flex items-center gap-1.5">
        {!isPlaying && (
          <button
            onClick={togglePlay}
            className="px-2.5 py-1 rounded-full bg-black/70 hover:bg-black text-amber-400 backdrop-blur-xs text-[10px] font-bold tracking-wider inline-flex items-center gap-1 border border-amber-500/30 transition-all shadow-md"
          >
            <RotateCcw className="w-3 h-3" /> Restart
          </button>
        )}
        <div className="px-2.5 py-1 rounded bg-black/50 backdrop-blur-xs text-[10px] font-semibold tracking-widest text-white/90">
          VIDEO
        </div>
      </div>

      <div className="absolute inset-0 flex items-center justify-center z-10 pointer-events-none">
        <button
          onClick={togglePlay}
          className="pointer-events-auto w-12 h-12 rounded-full bg-black/60 hover:bg-amber-600 border border-amber-500/60 text-white flex items-center justify-center shadow-lg transition-all transform hover:scale-110"
        >
          {isPlaying ? (
            <Pause className="w-5 h-5" />
          ) : (
            <Play className="w-5 h-5 ml-0.5" />
          )}
        </button>
      </div>

      <div className="absolute inset-x-0 bottom-0 bg-linear-to-t from-black/90 via-black/40 to-transparent p-5 z-10 flex flex-col justify-end">
        <span className="text-xs font-semibold text-amber-400 uppercase tracking-wider">
          {item.category} · {item.location}
        </span>
        <h3 className="text-white font-bold text-lg leading-snug mt-0.5">
          {item.title}
        </h3>
      </div>
    </div>
  );
}
