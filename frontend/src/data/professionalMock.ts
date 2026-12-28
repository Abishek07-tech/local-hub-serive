import {
  BookingRequest,
  ItemizedQuote,
  Payout,
  ProfessionalJob,
  ProfessionalProfile,
  ProfessionalReview,
} from "@/types/professional";

export const COIMBATORE_LOCALITIES = [
  "RS Puram",
  "Peelamedu",
  "Gandhipuram",
  "Saibaba Colony",
  "Saravanampatti",
  "Race Course",
  "Vadavalli",
  "Singanallur",
];

export const SKILL_OPTIONS = [
  "Electrical Repair",
  "Plumbing & Pipe Leak",
  "AC Service & Gas Refill",
  "RO Water Purifier",
  "Carpentry & Locks",
  "Painting & Touch-up",
  "Appliance Installation",
  "Deep Cleaning",
];

export const PLATFORM_FEE_RATE = 0.08; // 8% pro-fair Coimbatore fee

export const DEFAULT_PROFILE: ProfessionalProfile = {
  fullName: "Arjun Krishnan",
  title: "Senior Electrician & Home Technician",
  bio: "8+ years handling residential electrical, inverter setup, plumbing checks, and AC maintenance across Coimbatore.",
  phone: "+91 98422 71045",
  skills: ["Electrical Repair", "Plumbing & Pipe Leak", "AC Service & Gas Refill"],
  localities: ["RS Puram", "Peelamedu", "Gandhipuram", "Saibaba Colony"],
  inspectionFee: 199,
  availability: "AVAILABLE",
  verificationStatus: "VERIFIED",
  idDocumentName: "aadhaar_verified_arjun.pdf",
  schedule: [
    { day: "Monday", enabled: true, startTime: "09:00", endTime: "19:00" },
    { day: "Tuesday", enabled: true, startTime: "09:00", endTime: "19:00" },
    { day: "Wednesday", enabled: true, startTime: "09:00", endTime: "19:00" },
    { day: "Thursday", enabled: true, startTime: "09:00", endTime: "19:00" },
    { day: "Friday", enabled: true, startTime: "09:00", endTime: "19:00" },
    { day: "Saturday", enabled: true, startTime: "10:00", endTime: "17:00" },
    { day: "Sunday", enabled: false, startTime: "10:00", endTime: "14:00" },
  ],
};

export const DEFAULT_BOOKINGS: BookingRequest[] = [
  {
    id: 301,
    customerName: "Karthik Subramanian",
    serviceName: "Electrical Repair",
    locality: "RS Puram",
    address: "42, West Bashyakarlu Road, RS Puram",
    problemDescription: "MCB trips repeatedly when kitchen geyser and microwave run together.",
    preferredDate: "2026-12-29",
    preferredSlot: "10:00 AM",
    photoLabels: ["DB Box Photo", "Geyser Switch"],
    status: "NEW",
    createdAt: "2 hours ago",
  },
  {
    id: 302,
    customerName: "Meera Narayanan",
    serviceName: "AC Service & Gas Refill",
    locality: "Peelamedu",
    address: "18, Avinashi Road Cross, Peelamedu",
    problemDescription: "1.5 Ton split AC cooling dropped in master bedroom before new tenants move in.",
    preferredDate: "2026-12-29",
    preferredSlot: "02:30 PM",
    photoLabels: ["Outdoor Unit", "Indoor Filter"],
    status: "NEW",
    createdAt: "5 hours ago",
  },
  {
    id: 303,
    customerName: "Senthil Kumar",
    serviceName: "Plumbing & Pipe Leak",
    locality: "Gandhipuram",
    address: "9, Cross Cut Road 3rd Street, Gandhipuram",
    problemDescription: "Slow leakage under kitchen sink trap needing replacement.",
    preferredDate: "2026-12-30",
    preferredSlot: "11:00 AM",
    photoLabels: ["Under-Sink Pipe"],
    status: "ACCEPTED",
    createdAt: "Yesterday",
  },
];

export const DEFAULT_QUOTES: ItemizedQuote[] = [
  {
    id: 401,
    bookingId: 303,
    customerName: "Senthil Kumar",
    serviceName: "Plumbing & Pipe Leak",
    locality: "Gandhipuram",
    inspectionCharge: 199,
    labourCharge: 450,
    materialCharge: 350,
    totalAmount: 999,
    workDescription: "Replace PVC bottle trap, seal joint with Teflon & pressure test.",
    status: "PENDING",
    createdAt: "Today, 09:15 AM",
  },
  {
    id: 402,
    bookingId: 299,
    customerName: "Divya Prakash",
    serviceName: "Electrical Repair",
    locality: "Saibaba Colony",
    inspectionCharge: 199,
    labourCharge: 700,
    materialCharge: 450,
    totalAmount: 1349,
    workDescription: "Install 3 ceiling fans and replace 2 faulty modular regulators.",
    status: "ACCEPTED",
    createdAt: "Yesterday",
  },
];

export const DEFAULT_JOBS: ProfessionalJob[] = [
  {
    id: 501,
    quoteId: 402,
    customerName: "Divya Prakash",
    serviceName: "Electrical Repair",
    locality: "Saibaba Colony",
    address: "14, NSR Road, Saibaba Colony",
    scheduledDate: "2026-12-28",
    scheduledSlot: "04:00 PM",
    agreedAmount: 1349,
    status: "SCHEDULED",
    completionPin: "4821",
  },
  {
    id: 502,
    quoteId: 398,
    customerName: "Ramesh Babu",
    serviceName: "AC Service & Gas Refill",
    locality: "Peelamedu",
    address: "27, Hopes College Road, Peelamedu",
    scheduledDate: "2026-12-24",
    scheduledSlot: "10:30 AM",
    agreedAmount: 1850,
    status: "COMPLETED",
    completionPin: "7310",
    completionNotes: "Jet-washed indoor/outdoor coils, checked pressure, cooling restored.",
    completedAt: "2026-12-24",
  },
];

export const DEFAULT_PAYOUTS: Payout[] = [
  {
    id: 601,
    jobId: 502,
    customerName: "Ramesh Babu",
    serviceName: "AC Service & Gas Refill",
    grossAmount: 1850,
    platformFeeRate: PLATFORM_FEE_RATE,
    platformFee: 148,
    netPayout: 1702,
    status: "PAID",
    paidDate: "2026-12-24",
  },
  {
    id: 602,
    jobId: 499,
    customerName: "Anitha Raj",
    serviceName: "Plumbing & Pipe Leak",
    grossAmount: 1200,
    platformFeeRate: PLATFORM_FEE_RATE,
    platformFee: 96,
    netPayout: 1104,
    status: "PAID",
    paidDate: "2026-12-20",
  },
];

export const DEFAULT_REVIEWS: ProfessionalReview[] = [
  {
    id: 701,
    customerName: "Ramesh Babu",
    serviceName: "AC Service & Gas Refill",
    locality: "Peelamedu",
    rating: 5,
    comment: "Arrived on time, explained the issue clearly, and left the room spotless.",
    tags: ["On time", "Fair pricing", "Clean work"],
    createdAt: "2026-12-24",
  },
  {
    id: 702,
    customerName: "Anitha Raj",
    serviceName: "Plumbing & Pipe Leak",
    locality: "RS Puram",
    rating: 5,
    comment: "Fixed our sink leak quickly with a clear itemized bill before starting.",
    tags: ["Transparent quote", "Skilled"],
    createdAt: "2026-12-20",
  },
  {
    id: 703,
    customerName: "Vikram S",
    serviceName: "Electrical Repair",
    locality: "Gandhipuram",
    rating: 4,
    comment: "Good diagnostic work on inverter wiring and reasonable labour charges.",
    tags: ["Polite", "Reliable"],
    createdAt: "2026-12-16",
  },
];

const KEYS = {
  profile: "llh_pro_profile",
  bookings: "llh_pro_bookings",
  quotes: "llh_pro_quotes",
  jobs: "llh_pro_jobs",
  payouts: "llh_pro_payouts",
  reviews: "llh_pro_reviews",
};

function readStore<T>(key: string, fallback: T): T {
  if (typeof window === "undefined") return fallback;
  try {
    const raw = window.localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

function writeStore<T>(key: string, value: T): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
    window.dispatchEvent(new Event("llh-pro-store-updated"));
  } catch {
    // ignore storage errors
  }
}

export const proStore = {
  getProfile: () => readStore<ProfessionalProfile>(KEYS.profile, DEFAULT_PROFILE),
  saveProfile: (profile: ProfessionalProfile) => writeStore(KEYS.profile, profile),

  getBookings: () => readStore<BookingRequest[]>(KEYS.bookings, DEFAULT_BOOKINGS),
  saveBookings: (bookings: BookingRequest[]) => writeStore(KEYS.bookings, bookings),

  getQuotes: () => readStore<ItemizedQuote[]>(KEYS.quotes, DEFAULT_QUOTES),
  saveQuotes: (quotes: ItemizedQuote[]) => writeStore(KEYS.quotes, quotes),

  getJobs: () => readStore<ProfessionalJob[]>(KEYS.jobs, DEFAULT_JOBS),
  saveJobs: (jobs: ProfessionalJob[]) => writeStore(KEYS.jobs, jobs),

  getPayouts: () => readStore<Payout[]>(KEYS.payouts, DEFAULT_PAYOUTS),
  savePayouts: (payouts: Payout[]) => writeStore(KEYS.payouts, payouts),

  getReviews: () => readStore<ProfessionalReview[]>(KEYS.reviews, DEFAULT_REVIEWS),

  resetDemoState: () => {
    if (typeof window === "undefined") return;
    Object.values(KEYS).forEach((key) => window.localStorage.removeItem(key));
    window.dispatchEvent(new Event("llh-pro-store-updated"));
  },
};

export function formatINR(amount: number): string {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(amount);
}

