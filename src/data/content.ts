export const SITE_CONFIG = {
  name: "Swastik Enterprises",
  tagline: "PLAN · DECOR · CELEBRATE",
  phone: "+91 8825005251", // Replace with your actual number
  whatsappNumber: "918825005251", // Country code + number without '+'
  email: "swastikenterprises5251@gmail.com",
  address: "Sunderbani, Distt. Rajouri, J&amp;K", // Update as needed
};

export const HERO_CONTENT = {
  badge: "Premier Event Planning, Tent & Decor Experts",
  headline: "Grand Celebrations, Flawlessly Planned & Executed.",
  subheadline:
    "From royal wedding mandaps and luxury tenting to corporate conferences and vibrant family milestones—Swastik Enterprises turns your vision into an unforgettable reality.",
  primaryCta: "Get a Free Quote",
  secondaryCta: "Chat on WhatsApp",
  highlights: [
    "Bespoke Theme Concepts",
    "End-to-End Event Management",
    "In-House Tent, Lighting & Sound",
    "On-Time Execution",
  ],
};

export interface ServiceCategory {
  id: string;
  title: string;
  description: string;
  items: {
    name: string;
    detail: string;
    tag?: string;
  }[];
}

export const SERVICE_CATEGORIES: ServiceCategory[] = [
  {
    id: "govt-bulk",
    title: "Government Tenders, Rallies & Bulk Inventory",
    description:
      "Large-scale public event management, political rallies, government functions, and heavy-duty inventory rental.",
    items: [
      {
        name: "Govt. Tenders & Public Events",
        detail:
          "Experienced official contractor for government functions, official inaugurations, and district public gatherings.",
        tag: "Govt. Approved",
      },
      {
        name: "Political Jalsas & Rallies",
        detail:
          "Massive public gathering setups including barricades, massive pandals, PA systems, and crowd management logistics.",
        tag: "High Capacity",
      },
      {
        name: "3,000+ Plastic Chairs Supply",
        detail:
          "Heavy-duty, premium quality plastic chairs available in bulk with prompt on-time delivery and setup.",
        tag: "Mass Inventory",
      },
      {
        name: "15+ LED Counters & Displays",
        detail:
          "High-brightness LED counters, reception desks, and display setups for exhibitions and registration gates.",
        tag: "In-House",
      },
    ],
  },
  {
    id: "weddings",
    title: "Weddings & Pre-Wedding",
    description:
      "Complete wedding decor and coordination from the first ring ceremony to the grand reception.",
    items: [
      {
        name: "Royal Mandap & Stage Decor",
        detail:
          "Floral mandaps, luxury drapes, varmala stages, and traditional setups.",
        tag: "Most Popular",
      },
      {
        name: "Haldi & Mehendi Setups",
        detail:
          "Vibrant marigold themes, floral swings, seating, and photo booths.",
      },
      {
        name: "Sangeet & Cocktail Nights",
        detail:
          "Concert-grade truss lighting, LED dance floors, and stage production.",
      },
      {
        name: "Reception & Couple Entry",
        detail:
          "Grand entrance tunnels, cold pyros, table centerpieces, and lounge seating.",
      },
    ],
  },
  {
    id: "tent-production",
    title: "Tent House, Lighting & AV",
    description:
      "Large-scale waterproof structures, architectural lighting, and crystal-clear sound systems.",
    items: [
      {
        name: "German Hanger & Waterproof Tents",
        detail: "All-weather luxury pandals, AC domes, and carpeted flooring.",
        tag: "In-House",
      },
      {
        name: "Facade & Architectural Lighting",
        detail:
          "LED wash lights, fairy light canopies, chandeliers, and pathway illumination.",
      },
      {
        name: "DJ, Sound & LED Walls",
        detail:
          "Line-array sound systems, live mixers, and high-resolution P3 LED backdrops.",
      },
      {
        name: "Power Backup & Logistics",
        detail:
          "Silent DG sets, barricade setups, and full on-ground technical crew.",
      },
    ],
  },
  {
    id: "celebrations",
    title: "Birthdays & Family Functions",
    description:
      "Memorable setups for intimate home gatherings, banquet halls, and milestone parties.",
    items: [
      {
        name: "Birthday & Kids' Theme Decor",
        detail: "Custom balloon arches, 3D character cutouts, and cake tables.",
      },
      {
        name: "Baby Shower & Naming Ceremonies",
        detail:
          "Pastel floral backdrops, welcome boards, and cozy family seating.",
      },
      {
        name: "Anniversaries & Housewarmings",
        detail:
          "Griha Pravesh floral torans, pooja setups, and terrace party lighting.",
      },
      {
        name: "Festival & Religious Events",
        detail:
          "Mata Ki Chowki, Jagran pandals, and festive community decorations.",
      },
    ],
  },
  {
    id: "corporate",
    title: "Corporate & Institutional Events",
    description:
      "Professional staging, branding, and event logistics for businesses and institutions.",
    items: [
      {
        name: "Conferences & Seminars",
        detail:
          "Podium setups, stage backdrops, delegate seating, and AV support.",
      },
      {
        name: "Product Launches & Exhibitions",
        detail: "Custom exhibition stalls, brand standees, and launch reveals.",
      },
      {
        name: "Annual Days & Award Nights",
        detail:
          "Red carpet entries, stage lighting, and full show flow management.",
      },
      {
        name: "Add-On Vendor Coordination",
        detail:
          "Catering, photography/videography, and hospitality management.",
      },
    ],
  },
];

export const PROCESS_STEPS = [
  {
    step: "01",
    title: "Share Your Event Details",
    description:
      "Tell us your occasion, date, venue, and estimated guest count via WhatsApp or our quote form.",
  },
  {
    step: "02",
    title: "Custom Concept & Quote",
    description:
      "We design a tailored layout and theme around your budget with transparent pricing.",
  },
  {
    step: "03",
    title: "Planning & Setup Prep",
    description:
      "Our team handles all tenting, decor fabrication, lighting, and vendor logistics.",
  },
  {
    step: "04",
    title: "Flawless Event Day",
    description:
      "On-site supervisors ensure timely setup and smooth execution while you enjoy your event.",
  },
];

export const FAQS = [
  {
    q: "Can we book only tent and lighting setups without full event planning?",
    a: "Yes. You can book standalone tenting, lighting, or decor packages, or opt for complete end-to-end event management.",
  },
  {
    q: "Do you handle outdoor and large-gathering events?",
    a: "Yes, we specialize in large-scale outdoor setups including waterproof German hangers, flooring, generators, and complete stage production.",
  },
  {
    q: "How early should we book for wedding season dates?",
    a: "We recommend booking 2 to 4 months in advance for peak wedding dates, though we also accommodate short-notice events based on availability.",
  },
  {
    q: "Can we customize themes and color palettes?",
    a: "Absolutely. Share any reference photos or color preferences, and we will customize the floral, fabric, and lighting design to match.",
  },
];

export const GALLERY_CATEGORIES = [
  "All",
  "Tent House",
  "Weddings",
  "Tent & Lighting",
  "Lighting",
  "Celebrations",
  "Corporate",
  "Government Tenders",
] as const;

export interface GalleryItem {
  id: string;
  title: string;
  category:
    | "Weddings"
    | "Tent & Lighting"
    | "Celebrations"
    | "Corporate"
    | "Tent House"
    | "Lighting"
    | "Government Tenders";
  location: string;
  imageUrl: string;
}

export const GALLERY_ITEMS: GalleryItem[] = [
  {
    id: "gal-1",
    title: "Royal Floral Mandap Setup",
    category: "Weddings",
    location: "Sunderbani",
    imageUrl: "/gallery/wedding-mandap.jpg",
  },
  {
    id: "gal-2",
    title: "Waterproof German Hanger & Chandelier Canopy",
    category: "Tent & Lighting",
    location: "Rajouri",
    imageUrl: "/gallery/german-hanger.jpg",
  },
  {
    id: "gal-3",
    title: "Vibrant Marigold Haldi Courtyard",
    category: "Weddings",
    location: "Jammu",
    imageUrl: "/gallery/haldi-setup.jpg",
  },
  {
    id: "gal-4",
    title: "LED Truss & Sangeet Dance Floor",
    category: "Tent & Lighting",
    location: "Sunderbani",
    imageUrl: "/gallery/sangeet-lighting.jpg",
  },
  {
    id: "gal-5",
    title: "Pastel Balloon & Floral Milestone Stage",
    category: "Celebrations",
    location: "Nowshera",
    imageUrl: "/gallery/birthday-decor.jpg",
  },
  {
    id: "gal-6",
    title: "Institutional Annual Day Stage & AV",
    category: "Corporate",
    location: "Jammu",
    imageUrl: "/gallery/corporate-stage.jpg",
  },
];

export interface PartnerLead {
  id: string;
  partnerName: string;
  partnerPhone: string;
  partnerUpi: string;
  customerName: string;
  customerPhone: string;
  eventDetails: string;
  status: "Pending" | "Verified & Paid" | "Rejected";
  rewardAmount: number;
  dateSubmitted: string;
}

export interface GoogleReview {
  id: string;
  author: string;
  rating: number;
  timeAgo: string;
  text: string;
  eventType?: string;
}

export const GOOGLE_PROFILE_LINK = "https://maps.app.goo.gl/jy9rCS5GN4xahMhw6"; // Replace with your Google Business Profile share link

export const GOOGLE_REVIEWS: GoogleReview[] = [
  {
    id: "rev-1",
    author: "Mr. Haneek Khan",
    rating: 5,
    timeAgo: "2 weeks ago",
    text: "I am very satisfied with the services provided by the Tent House. The arrangements were well-organized, clean, and beautifully set up. The staff was polite, cooperative, and punctual, which made the entire event smooth and stress-free. The quality of tents, decoration, lighting, and furniture was excellent. Overall, it was a great experience, and I would definitely recommend this Tent House to others for any kind of function or event",
    eventType: "Wedding Setup",
  },
  {
    id: "rev-2",
    author: "Mr. Parshiv Sharma",
    rating: 5,
    timeAgo: "1 month ago",
    text: "To give 5 tar rating is not easy. But for me giving 5 star to swastik tent and light house is easy. As the have Verities of tent house and a great collection of lights. Which makes any function more and more beautiful. I am glad that I have been given a chance to rate for swastik tent and light house.",
    eventType: "House Decoration",
  },
  {
    id: "rev-3",
    author: "Neha Gupta",
    rating: 5,
    timeAgo: "2 months ago",
    text: "Best tent and decor service in Sunderbani. Their lighting and floral decoration made our family function memorable.",
    eventType: "Family Celebration",
  },
];

export const INITIAL_LEADS: PartnerLead[] = [
  {
    id: "LEAD-101",
    partnerName: "Rahul Sharma",
    partnerPhone: "9876543210",
    partnerUpi: "rahul@oksbi",
    customerName: "Vikram Malhotra",
    customerPhone: "9123456789",
    eventDetails: "Wedding Mandap & Decor in Sunderbani",
    status: "Pending",
    rewardAmount: 1000,
    dateSubmitted: "2026-06-05",
  },
  {
    id: "LEAD-102",
    partnerName: "Amit Verma",
    partnerPhone: "9988776655",
    partnerUpi: "amit@paytm",
    customerName: "Sunita Devi",
    customerPhone: "9811223344",
    eventDetails: "German Hanger Tent for Function",
    status: "Verified & Paid",
    rewardAmount: 1000,
    dateSubmitted: "2026-06-01",
  },
];
