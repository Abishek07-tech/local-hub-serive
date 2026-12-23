import { ListingItem } from "@/types/property";

export type RoomCategory =
  | "Living Room"
  | "Kitchen"
  | "Bedrooms"
  | "Bathrooms"
  | "Balcony"
  | "Building Exterior";

export interface RoomPhoto {
  id: string;
  category: RoomCategory;
  caption: string;
  colorFrom: string;
  colorTo: string;
}

export interface NearbyEssential {
  category: "Bus Stop" | "Railway / Metro" | "Grocery" | "School" | "Hospital";
  name: string;
  distance: string;
  time: string;
}

export interface HomeDetail extends ListingItem {
  listingPurpose: "RENT" | "SALE";
  depositRefundable: boolean;
  waterCharges: string;
  electricityBilling: string;
  zeroBrokerage: boolean;
  directOwnerVerified: boolean;
  verifiedChecks: string[];
  ownerPhone: string;
  ownerWhatsapp: string;
  bathrooms: number;
  balconies: number;
  furnishing: "Unfurnished" | "Semi-furnished" | "Fully furnished";
  furnishingNote: string;
  carpetAreaSqFt: number;
  builtUpAreaSqFt: number;
  floorNumber: string;
  totalFloors: number;
  hasLift: boolean;
  parkingTwoWheeler: string;
  parkingFourWheeler: string;
  waterSupply: string;
  availabilityDate: string;
  preferredTenants: string[];
  lifestylePolicies: string[];
  noticePeriod: string;
  lockInPeriod: string;
  coordinates: { lat: number; lng: number };
  videoWalkthroughDuration: string;
  videoWalkthroughSummary: string;
  photos: RoomPhoto[];
  nearbyEssentials: NearbyEssential[];
}

export const ROOM_CATEGORIES: RoomCategory[] = [
  "Living Room",
  "Kitchen",
  "Bedrooms",
  "Bathrooms",
  "Balcony",
  "Building Exterior",
];

const DEFAULT_PHOTOS = (seed: number): RoomPhoto[] => [
  {
    id: `${seed}-living`,
    category: "Living Room",
    caption: "Spacious living room with cross ventilation & natural daylight",
    colorFrom: "#1e3a8a",
    colorTo: "#3b82f6",
  },
  {
    id: `${seed}-kitchen`,
    category: "Kitchen",
    caption: "Modular kitchen with granite countertop & chimney provision",
    colorFrom: "#0f766e",
    colorTo: "#14b8a6",
  },
  {
    id: `${seed}-bedroom`,
    category: "Bedrooms",
    caption: "Master bedroom with built-in wardrobes & ceiling fans",
    colorFrom: "#312e81",
    colorTo: "#6366f1",
  },
  {
    id: `${seed}-bath`,
    category: "Bathrooms",
    caption: "Modern attached bathroom with geyser & anti-skid tiles",
    colorFrom: "#155e75",
    colorTo: "#06b6d4",
  },
  {
    id: `${seed}-balcony`,
    category: "Balcony",
    caption: "Covered balcony overlooking quiet residential street",
    colorFrom: "#14532d",
    colorTo: "#22c55e",
  },
  {
    id: `${seed}-exterior`,
    category: "Building Exterior",
    caption: "Gated residential apartment with CCTV & covered parking",
    colorFrom: "#334155",
    colorTo: "#64748b",
  },
];

export const MOCK_HOMES: HomeDetail[] = [
  {
    id: 101,
    propertyId: 101,
    title: "Sunlit 2BHK Apartment in RS Puram",
    propertyType: "Apartment",
    bedrooms: 2,
    addressLine: "42, West Bashyakarlu Road, RS Puram",
    description:
      "Well-maintained east-facing 2BHK family home close to DB Road markets, schools, and bus routes. Bright rooms, zero seepage, and peaceful residential block.",
    locationId: 1,
    locality: "RS Puram",
    city: "Coimbatore",
    ownerName: "Karthik Subramanian",
    status: "AVAILABLE",
    listingPurpose: "RENT",
    monthlyRent: 18500,
    maintenance: 1500,
    deposit: 100000,
    depositRefundable: true,
    brokerage: 0,
    estimatedMonthlyCost: 20000,
    initialPayment: 120000,
    lastConfirmedAt: "2026-12-20T10:00:00Z",
    publishedAt: "2026-12-18T10:00:00Z",
    waterCharges: "Included in maintenance",
    electricityBilling: "Government TNEB meter (actual bill)",
    zeroBrokerage: true,
    directOwnerVerified: true,
    verifiedChecks: ["Phone Verified", "Ownership Deed Checked"],
    ownerPhone: "+91 98422 45120",
    ownerWhatsapp: "919842245120",
    bathrooms: 2,
    balconies: 2,
    furnishing: "Semi-furnished",
    furnishingNote: "Wardrobes, fans, LED lights, kitchen cabinets",
    carpetAreaSqFt: 980,
    builtUpAreaSqFt: 1180,
    floorNumber: "2nd Floor",
    totalFloors: 4,
    hasLift: true,
    parkingTwoWheeler: "1 Covered Slot",
    parkingFourWheeler: "1 Covered Slot",
    waterSupply: "24/7 Borewell + Municipal (Siruvani)",
    availabilityDate: "Available Immediately",
    preferredTenants: ["Family", "Working Bachelors (Women)"],
    lifestylePolicies: ["Non-veg allowed", "No smoking indoors", "Pet-friendly (small pets)"],
    noticePeriod: "1 Month",
    lockInPeriod: "6 Months",
    coordinates: { lat: 11.0108, lng: 76.9498 },
    videoWalkthroughDuration: "0:48",
    videoWalkthroughSummary: "Unedited phone walkthrough from main door → living room → balcony → kitchen → both bedrooms.",
    photos: DEFAULT_PHOTOS(101),
    nearbyEssentials: [
      { category: "Bus Stop", name: "DB Road Bus Stop", distance: "0.4 km", time: "5 min walk" },
      { category: "Railway / Metro", name: "Coimbatore Junction", distance: "3.2 km", time: "10 min drive" },
      { category: "Grocery", name: "Nilgiris Supermarket", distance: "0.3 km", time: "4 min walk" },
      { category: "School", name: "Kikani Vidhya Mandir", distance: "0.9 km", time: "4 min drive" },
      { category: "Hospital", name: "Ganga Hospital", distance: "2.1 km", time: "8 min drive" },
    ],
  },
  {
    id: 102,
    propertyId: 102,
    title: "Modern 3BHK Corner Flat near Peelamedu",
    propertyType: "Apartment",
    bedrooms: 3,
    addressLine: "18, Avinashi Road Cross, Peelamedu",
    description:
      "Spacious 3BHK near TIDEL Park and PSG Tech. Ideal for families or IT professionals looking for quick airport and office access.",
    locationId: 2,
    locality: "Peelamedu",
    city: "Coimbatore",
    ownerName: "Meera Narayanan",
    status: "AVAILABLE",
    listingPurpose: "RENT",
    monthlyRent: 26000,
    maintenance: 2500,
    deposit: 150000,
    depositRefundable: true,
    brokerage: 0,
    estimatedMonthlyCost: 28500,
    initialPayment: 178500,
    lastConfirmedAt: "2026-12-21T09:00:00Z",
    publishedAt: "2026-12-19T09:00:00Z",
    waterCharges: "₹300 / month (metered)",
    electricityBilling: "Government TNEB meter (actual bill)",
    zeroBrokerage: true,
    directOwnerVerified: true,
    verifiedChecks: ["Phone Verified", "Ownership Deed Checked", "ID Verified"],
    ownerPhone: "+91 94430 88219",
    ownerWhatsapp: "919443088219",
    bathrooms: 3,
    balconies: 2,
    furnishing: "Fully furnished",
    furnishingNote: "Beds, sofa, dining table, AC in 2 rooms, fridge, washing machine",
    carpetAreaSqFt: 1350,
    builtUpAreaSqFt: 1620,
    floorNumber: "4th Floor",
    totalFloors: 6,
    hasLift: true,
    parkingTwoWheeler: "2 Covered Slots",
    parkingFourWheeler: "1 Covered Slot",
    waterSupply: "24/7 Borewell + Municipal Water",
    availabilityDate: "01 Jan 2027",
    preferredTenants: ["Family", "Bachelors (Men/Women)"],
    lifestylePolicies: ["Pet-friendly", "Non-veg allowed"],
    noticePeriod: "2 Months",
    lockInPeriod: "11 Months",
    coordinates: { lat: 11.0283, lng: 77.0273 },
    videoWalkthroughDuration: "0:55",
    videoWalkthroughSummary: "Complete flow covering foyer, furnished living area, modular kitchen, and all 3 bedrooms.",
    photos: DEFAULT_PHOTOS(102),
    nearbyEssentials: [
      { category: "Bus Stop", name: "Peelamedu Bus Stop", distance: "0.5 km", time: "6 min walk" },
      { category: "Railway / Metro", name: "Peelamedu Railway Station", distance: "1.4 km", time: "5 min drive" },
      { category: "Grocery", name: "Reliance Fresh", distance: "0.4 km", time: "5 min walk" },
      { category: "School", name: "PSG Public Schools", distance: "1.1 km", time: "5 min drive" },
      { category: "Hospital", name: "PSG Hospitals", distance: "1.3 km", time: "6 min drive" },
    ],
  },
  {
    id: 103,
    propertyId: 103,
    title: "Cozy 1BHK Studio in Saibaba Colony",
    propertyType: "Independent Floor",
    bedrooms: 1,
    addressLine: "7, NSR Road 2nd Street, Saibaba Colony",
    description:
      "Quiet, secure 1BHK with separate entrance, ideal for students or single working professionals. Walkable to cafes, gyms, and bus stops.",
    locationId: 3,
    locality: "Saibaba Colony",
    city: "Coimbatore",
    ownerName: "Senthil Kumar",
    status: "AVAILABLE",
    listingPurpose: "RENT",
    monthlyRent: 10500,
    maintenance: 500,
    deposit: 40000,
    depositRefundable: true,
    brokerage: 0,
    estimatedMonthlyCost: 11000,
    initialPayment: 51000,
    lastConfirmedAt: "2026-12-22T08:00:00Z",
    publishedAt: "2026-12-20T08:00:00Z",
    waterCharges: "Included in maintenance",
    electricityBilling: "Government TNEB sub-meter",
    zeroBrokerage: true,
    directOwnerVerified: true,
    verifiedChecks: ["Phone Verified"],
    ownerPhone: "+91 98940 33104",
    ownerWhatsapp: "919894033104",
    bathrooms: 1,
    balconies: 1,
    furnishing: "Unfurnished",
    furnishingNote: "Lights, ceiling fans, and geyser fitted",
    carpetAreaSqFt: 520,
    builtUpAreaSqFt: 610,
    floorNumber: "1st Floor",
    totalFloors: 2,
    hasLift: false,
    parkingTwoWheeler: "1 Covered Slot",
    parkingFourWheeler: "Street Parking Only",
    waterSupply: "Municipal Water (daily) + Borewell",
    availabilityDate: "Available Immediately",
    preferredTenants: ["Students", "Bachelors (Men/Women)"],
    lifestylePolicies: ["Vegetarian-only"],
    noticePeriod: "1 Month",
    lockInPeriod: "3 Months",
    coordinates: { lat: 11.0246, lng: 76.9447 },
    videoWalkthroughDuration: "0:32",
    videoWalkthroughSummary: "Quick walkthrough of living space, kitchenette, bedroom, and attached balcony.",
    photos: DEFAULT_PHOTOS(103),
    nearbyEssentials: [
      { category: "Bus Stop", name: "NSR Road Bus Stop", distance: "0.2 km", time: "3 min walk" },
      { category: "Railway / Metro", name: "Coimbatore North", distance: "2.4 km", time: "8 min drive" },
      { category: "Grocery", name: "Kannan Departmental Store", distance: "0.3 km", time: "4 min walk" },
      { category: "School", name: "Bharathi Matriculation", distance: "0.8 km", time: "4 min drive" },
      { category: "Hospital", name: "GKNM Hospital", distance: "3.8 km", time: "12 min drive" },
    ],
  },
  {
    id: 104,
    propertyId: 104,
    title: "Independent 3BHK Villa for Sale in Saravanampatti",
    propertyType: "Villa",
    bedrooms: 3,
    addressLine: "12, Green Enclave, Saravanampatti",
    description:
      "Gated community duplex villa with private terrace, rainwater harvesting, and solar water heater. Clear patta and bank loan approved.",
    locationId: 4,
    locality: "Saravanampatti",
    city: "Coimbatore",
    ownerName: "Priya Balasubramanian",
    status: "AVAILABLE",
    listingPurpose: "SALE",
    monthlyRent: 7800000,
    maintenance: 2000,
    deposit: 200000,
    depositRefundable: true,
    brokerage: 0,
    estimatedMonthlyCost: 2000,
    initialPayment: 200000,
    lastConfirmedAt: "2026-12-22T12:00:00Z",
    publishedAt: "2026-12-15T12:00:00Z",
    waterCharges: "Included in society maintenance",
    electricityBilling: "Government TNEB 3-phase meter",
    zeroBrokerage: true,
    directOwnerVerified: true,
    verifiedChecks: ["Phone Verified", "Ownership Deed Checked", "EC Verified"],
    ownerPhone: "+91 97890 66211",
    ownerWhatsapp: "919789066211",
    bathrooms: 3,
    balconies: 2,
    furnishing: "Semi-furnished",
    furnishingNote: "Modular kitchen, wardrobes in all rooms, solar heater",
    carpetAreaSqFt: 1680,
    builtUpAreaSqFt: 2050,
    floorNumber: "Ground + 1",
    totalFloors: 2,
    hasLift: false,
    parkingTwoWheeler: "2 Covered Slots",
    parkingFourWheeler: "1 Covered Slot",
    waterSupply: "24/7 Borewell + Municipal Water",
    availabilityDate: "Ready to Move",
    preferredTenants: ["Family"],
    lifestylePolicies: ["Pet-friendly", "Non-veg allowed"],
    noticePeriod: "N/A (Sale)",
    lockInPeriod: "N/A (Sale)",
    coordinates: { lat: 11.0797, lng: 76.9997 },
    videoWalkthroughDuration: "0:59",
    videoWalkthroughSummary: "Exterior gate, car porch, ground-floor living/kitchen, and upper bedrooms with terrace view.",
    photos: DEFAULT_PHOTOS(104),
    nearbyEssentials: [
      { category: "Bus Stop", name: "Saravanampatti Checkpost", distance: "0.8 km", time: "3 min drive" },
      { category: "Railway / Metro", name: "Coimbatore Junction", distance: "9.5 km", time: "25 min drive" },
      { category: "Grocery", name: "More Supermarket", distance: "0.6 km", time: "2 min drive" },
      { category: "School", name: "CS Academy", distance: "1.9 km", time: "7 min drive" },
      { category: "Hospital", name: "KG Hospital", distance: "5.2 km", time: "14 min drive" },
    ],
  },
];

export function enrichListing(item: ListingItem): HomeDetail {
  const existing = MOCK_HOMES.find((h) => h.id === item.id);
  if (existing) return existing;

  return {
    ...item,
    listingPurpose: "RENT",
    depositRefundable: true,
    waterCharges: "Included in maintenance",
    electricityBilling: "Government TNEB meter (actual bill)",
    zeroBrokerage: item.brokerage === 0,
    directOwnerVerified: true,
    verifiedChecks: ["Phone Verified"],
    ownerPhone: "+91 98422 00000",
    ownerWhatsapp: "919842200000",
    bathrooms: Math.max(1, item.bedrooms),
    balconies: 1,
    furnishing: "Semi-furnished",
    furnishingNote: "Wardrobes, fans, and basic light fixtures",
    carpetAreaSqFt: item.bedrooms * 450,
    builtUpAreaSqFt: item.bedrooms * 540,
    floorNumber: "1st Floor",
    totalFloors: 3,
    hasLift: true,
    parkingTwoWheeler: "1 Covered Slot",
    parkingFourWheeler: "1 Open Slot",
    waterSupply: "24/7 Borewell + Municipal Water",
    availabilityDate: "Available Immediately",
    preferredTenants: ["Family", "Working Bachelors"],
    lifestylePolicies: ["Non-veg allowed"],
    noticePeriod: "1 Month",
    lockInPeriod: "6 Months",
    coordinates: { lat: 11.0168, lng: 76.9558 },
    videoWalkthroughDuration: "0:45",
    videoWalkthroughSummary: "Walkthrough of the living area, kitchen, bedrooms, and balcony.",
    photos: DEFAULT_PHOTOS(item.id),
    nearbyEssentials: [
      { category: "Bus Stop", name: `${item.locality} Bus Stop`, distance: "0.5 km", time: "6 min walk" },
      { category: "Railway / Metro", name: "Coimbatore Junction", distance: "4.0 km", time: "12 min drive" },
      { category: "Grocery", name: "Local Supermarket", distance: "0.4 km", time: "5 min walk" },
      { category: "School", name: "Nearest Public School", distance: "1.2 km", time: "5 min drive" },
      { category: "Hospital", name: "City Care Hospital", distance: "2.5 km", time: "9 min drive" },
    ],
  };
}

export function formatINR(amount: number): string {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(amount);
}

const SHORTLIST_KEY = "llh_shortlisted_homes";

export function getShortlistedIds(): number[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = window.localStorage.getItem(SHORTLIST_KEY);
    return raw ? (JSON.parse(raw) as number[]) : [];
  } catch {
    return [];
  }
}

export function toggleShortlistId(id: number): number[] {
  const current = getShortlistedIds();
  const next = current.includes(id)
    ? current.filter((item) => item !== id)
    : [...current, id];
  try {
    window.localStorage.setItem(SHORTLIST_KEY, JSON.stringify(next));
  } catch {
    // Ignore storage errors
  }
  return next;
}

const RECENT_KEY = "llh_recent_homes";

export function getRecentlyViewedIds(): number[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = window.localStorage.getItem(RECENT_KEY);
    return raw ? (JSON.parse(raw) as number[]) : [];
  } catch {
    return [];
  }
}

export function addRecentlyViewedId(id: number): void {
  if (typeof window === "undefined") return;
  try {
    const current = getRecentlyViewedIds().filter((item) => item !== id);
    const next = [id, ...current].slice(0, 4);
    window.localStorage.setItem(RECENT_KEY, JSON.stringify(next));
  } catch {
    // Ignore storage errors
  }
}

export interface ScheduledVisit {
  id: number;
  homeId: number;
  homeTitle: string;
  locality: string;
  address: string;
  date: string;
  slot: string;
  type: "PHYSICAL" | "VIDEO";
  status: "Confirmed" | "Pending";
}

export const DEFAULT_VISITS: ScheduledVisit[] = [
  {
    id: 1,
    homeId: 101,
    homeTitle: "Sunlit 2BHK Apartment in RS Puram",
    locality: "RS Puram",
    address: "42, West Bashyakarlu Road, RS Puram",
    date: "2026-12-26",
    slot: "10:00 AM",
    type: "PHYSICAL",
    status: "Confirmed",
  },
  {
    id: 2,
    homeId: 102,
    homeTitle: "Modern 3BHK Corner Flat near Peelamedu",
    locality: "Peelamedu",
    address: "18, Avinashi Road Cross, Peelamedu",
    date: "2026-12-28",
    slot: "3:00 PM",
    type: "VIDEO",
    status: "Pending",
  },
];

export interface TenantPreferences {
  fullName: string;
  phone: string;
  tenantType: "Family" | "Bachelors (Men)" | "Bachelors (Women)" | "Students";
  moveInDate: string;
  budgetMax: string;
  preferredLocality: string;
  preferredBhk: string;
  petFriendly: boolean;
  vegOnly: boolean;
}

const PREFS_KEY = "llh_tenant_preferences";

export const DEFAULT_PREFS: TenantPreferences = {
  fullName: "",
  phone: "",
  tenantType: "Family",
  moveInDate: "2027-01-01",
  budgetMax: "25000",
  preferredLocality: "RS Puram",
  preferredBhk: "2",
  petFriendly: false,
  vegOnly: false,
};

export function getTenantPreferences(): TenantPreferences {
  if (typeof window === "undefined") return DEFAULT_PREFS;
  try {
    const raw = window.localStorage.getItem(PREFS_KEY);
    return raw ? { ...DEFAULT_PREFS, ...(JSON.parse(raw) as Partial<TenantPreferences>) } : DEFAULT_PREFS;
  } catch {
    return DEFAULT_PREFS;
  }
}

export function saveTenantPreferences(prefs: TenantPreferences): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(PREFS_KEY, JSON.stringify(prefs));
  } catch {
    // Ignore storage errors
  }
}

