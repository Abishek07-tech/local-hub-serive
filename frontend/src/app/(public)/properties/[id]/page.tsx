"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { Suspense, useEffect, useState } from "react";
import { Card } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { CustomerAwareShell } from "@/components/shared/CustomerAwareShell";
import { propertyService } from "@/services/propertyService";
import { rentalService } from "@/services/rentalService";
import {
  HomeDetail,
  MOCK_HOMES,
  ROOM_CATEGORIES,
  RoomCategory,
  addRecentlyViewedId,
  enrichListing,
  formatINR,
  getShortlistedIds,
  getTenantPreferences,
  toggleShortlistId,
} from "@/data/mockHomes";

const VISIT_SLOTS = ["10:00 AM", "12:00 PM", "3:00 PM", "5:30 PM"];

function FloorPlanSketch({ home }: { home: HomeDetail }) {
  return (
    <div className="rounded-xl border border-border bg-slate-50 p-4">
      <svg
        viewBox="0 0 420 220"
        className="h-auto w-full rounded-lg border border-slate-200 bg-white"
        role="img"
        aria-label={`2D Floor plan sketch for ${home.title}`}
      >
        {/* Outer walls */}
        <rect x="16" y="16" width="388" height="188" fill="#f8fafc" stroke="#1e293b" strokeWidth="3" />
        {/* Living Room */}
        <rect x="16" y="16" width="180" height="110" fill="#eff6ff" stroke="#334155" strokeWidth="2" />
        <text x="106" y="66" textAnchor="middle" fontSize="13" fontWeight="600" fill="#1e3a8a">
          Living Room
        </text>
        <text x="106" y="84" textAnchor="middle" fontSize="10" fill="#475569">
          16&apos; x 12&apos;
        </text>
        {/* Balcony */}
        <rect x="16" y="126" width="180" height="78" fill="#f0fdf4" stroke="#334155" strokeWidth="2" />
        <text x="106" y="162" textAnchor="middle" fontSize="12" fontWeight="600" fill="#166534">
          Balcony ({home.balconies})
        </text>
        <text x="106" y="178" textAnchor="middle" fontSize="10" fill="#475569">
          16&apos; x 5&apos;
        </text>
        {/* Kitchen */}
        <rect x="196" y="16" width="104" height="90" fill="#f0fdfa" stroke="#334155" strokeWidth="2" />
        <text x="248" y="58" textAnchor="middle" fontSize="12" fontWeight="600" fill="#115e59">
          Kitchen
        </text>
        <text x="248" y="74" textAnchor="middle" fontSize="10" fill="#475569">
          10&apos; x 8&apos;
        </text>
        {/* Bedroom 1 */}
        <rect x="300" y="16" width="104" height="94" fill="#eef2ff" stroke="#334155" strokeWidth="2" />
        <text x="352" y="58" textAnchor="middle" fontSize="12" fontWeight="600" fill="#312e81">
          Master Bed
        </text>
        <text x="352" y="74" textAnchor="middle" fontSize="10" fill="#475569">
          12&apos; x 11&apos;
        </text>
        {/* Bedroom 2 / Study */}
        <rect x="196" y="106" width="130" height="98" fill="#eef2ff" stroke="#334155" strokeWidth="2" />
        <text x="261" y="152" textAnchor="middle" fontSize="12" fontWeight="600" fill="#312e81">
          {home.bedrooms > 1 ? `Bedrooms (${home.bedrooms})` : "Dining / Study"}
        </text>
        <text x="261" y="168" textAnchor="middle" fontSize="10" fill="#475569">
          11&apos; x 10&apos;
        </text>
        {/* Bathrooms */}
        <rect x="326" y="110" width="78" height="94" fill="#ecfeff" stroke="#334155" strokeWidth="2" />
        <text x="365" y="154" textAnchor="middle" fontSize="11" fontWeight="600" fill="#155e75">
          Bath ({home.bathrooms})
        </text>
        <text x="365" y="170" textAnchor="middle" fontSize="10" fill="#475569">
          6&apos; x 7&apos;
        </text>
      </svg>
      <p className="mt-2 text-center text-xs text-muted">
        Indicative 2D layout sketch — Carpet Area: {home.carpetAreaSqFt} sq.ft. | Built-up Area:{" "}
        {home.builtUpAreaSqFt} sq.ft.
      </p>
    </div>
  );
}

function PropertyDetailContent() {
  const params = useParams<{ id: string }>();
  const [home, setHome] = useState<HomeDetail | null>(null);
  const [activeCategory, setActiveCategory] = useState<RoomCategory>("Living Room");
  const [isShortlisted, setIsShortlisted] = useState(false);
  const [phoneRevealed, setPhoneRevealed] = useState(false);
  const [showChatBox, setShowChatBox] = useState(false);
  const [chatText, setChatText] = useState("");
  const [chatStatus, setChatStatus] = useState<string | null>(null);
  const [visitDate, setVisitDate] = useState("2026-12-26");
  const [visitSlot, setVisitSlot] = useState(VISIT_SLOTS[0]);
  const [visitType, setVisitType] = useState<"PHYSICAL" | "VIDEO">("PHYSICAL");
  const [visitStatus, setVisitStatus] = useState<string | null>(null);
  const [showVideoModal, setShowVideoModal] = useState(false);
  const [includeMovers, setIncludeMovers] = useState(false);
  const [reportSubmitted, setReportSubmitted] = useState(false);

  useEffect(() => {
    const numericId = Number(params?.id);
    if (!numericId) return;

    setIsShortlisted(getShortlistedIds().includes(numericId));
    addRecentlyViewedId(numericId);
    const mockMatch = MOCK_HOMES.find((h) => h.id === numericId);
    if (mockMatch) {
      setHome(mockMatch);
      return;
    }

    void (async () => {
      try {
        const data = await propertyService.getPublicListingById(numericId);
        setHome(enrichListing(data));
      } catch {
        setHome(MOCK_HOMES[0]);
      }
    })();
  }, [params?.id]);

  if (!home) {
    return (
      <main className="mx-auto max-w-6xl px-4 py-12 text-sm text-muted">
        Loading home details...
      </main>
    );
  }

  const activePhoto =
    home.photos.find((p) => p.category === activeCategory) ?? home.photos[0];

  const handleToggleShortlist = () => {
    const next = toggleShortlistId(home.id);
    setIsShortlisted(next.includes(home.id));
  };

  const handleSendChat = async () => {
    if (!chatText.trim()) return;
    try {
      await rentalService.submitEnquiry(home.id, chatText);
      setChatText("");
      setChatStatus("Message sent directly to the owner!");
    } catch {
      setChatStatus("Your enquiry message has been queued. Log in as Customer to track replies.");
      setChatText("");
    }
  };

  const handleScheduleVisit = () => {
    setVisitStatus(
      `${visitType === "PHYSICAL" ? "Physical" : "Video"} tour requested for ${visitDate} at ${visitSlot}. Owner will confirm shortly.`
    );
  };

  return (
    <CustomerAwareShell title={home.title}>
      <div className="space-y-6 pb-20 lg:pb-0">
      {/* Top Breadcrumb & Save */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Link href="/properties" className="text-sm font-medium text-primary hover:underline">
          ← Back to Available Places &amp; Homes
        </Link>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={handleToggleShortlist}
            className={`cursor-pointer rounded-lg border px-3.5 py-1.5 text-sm font-medium transition ${
              isShortlisted
                ? "border-red-300 bg-red-50 text-red-600"
                : "border-border bg-surface text-foreground hover:bg-slate-50"
            }`}
          >
            {isShortlisted ? "♥ Shortlisted" : "♡ Save to Shortlist"}
          </button>
          <a
            href={`https://wa.me/?text=${encodeURIComponent(
              `Check out this zero-brokerage home in ${home.locality}, ${home.city}: "${home.title}" — ${formatINR(home.monthlyRent)}${home.listingPurpose === "RENT" ? "/mo" : ""}, Deposit ${formatINR(home.deposit)}.`
            )}`}
            target="_blank"
            rel="noreferrer"
            className="inline-flex cursor-pointer items-center justify-center rounded-lg border border-emerald-600 px-3 py-1.5 text-sm font-medium text-emerald-700 transition hover:bg-emerald-50"
          >
            Share on WhatsApp
          </a>
          <Link href="/properties">
            <Button variant="outline" size="sm">
              Compare Homes
            </Button>
          </Link>
        </div>
      </div>

      {/* Title Header */}
      <div className="mt-4 flex flex-wrap items-start justify-between gap-4">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <Badge variant="success">{home.status}</Badge>
            <Badge variant={home.listingPurpose === "RENT" ? "primary" : "warning"}>
              {home.listingPurpose === "RENT" ? "Monthly Rent" : "Total Sale Price"}
            </Badge>
            {home.zeroBrokerage && (
              <Badge variant="success">Zero Brokerage / Direct Owner</Badge>
            )}
            {home.directOwnerVerified && (
              <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2.5 py-0.5 text-xs font-semibold text-emerald-700">
                ✓ Verified Owner
              </span>
            )}
          </div>
          <h1 className="mt-2 text-2xl font-bold text-foreground sm:text-3xl">{home.title}</h1>
          <p className="mt-1 text-sm text-muted">
            {home.addressLine}, {home.locality}, {home.city}
          </p>
        </div>
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-3">
        {/* Left Main Column */}
        <div className="space-y-6 lg:col-span-2">
          {/* 1. Clear Pricing & Financial Breakdown */}
          <Card>
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="text-lg font-bold text-foreground">
                1. Clear Pricing &amp; Financial Breakdown
              </h2>
              {home.zeroBrokerage && (
                <Badge variant="success">Zero Brokerage / Direct Owner</Badge>
              )}
            </div>
            <div className="mt-4 grid gap-3 sm:grid-cols-2">
              <div className="rounded-xl bg-primary/5 p-4">
                <p className="text-xs font-medium text-muted">
                  {home.listingPurpose === "RENT" ? "Monthly Rent" : "Total Purchase Price"}
                </p>
                <p className="mt-1 text-2xl font-bold text-primary">
                  {formatINR(home.monthlyRent)}
                  {home.listingPurpose === "RENT" && (
                    <span className="text-sm font-normal text-muted"> / month</span>
                  )}
                </p>
              </div>
              <div className="rounded-xl bg-slate-50 p-4">
                <p className="text-xs font-medium text-muted">Security Deposit</p>
                <p className="mt-1 text-2xl font-bold text-foreground">
                  {formatINR(home.deposit)}
                </p>
                <p className="text-xs text-emerald-700">
                  {home.depositRefundable ? "100% Refundable on move-out" : "Non-refundable"}
                </p>
              </div>
            </div>
            <dl className="mt-4 divide-y divide-border text-sm">
              <div className="flex justify-between py-2.5">
                <dt className="text-muted">Monthly Maintenance</dt>
                <dd className="font-medium text-foreground">{formatINR(home.maintenance)} / month</dd>
              </div>
              <div className="flex justify-between py-2.5">
                <dt className="text-muted">Water Charges</dt>
                <dd className="font-medium text-foreground">{home.waterCharges}</dd>
              </div>
              <div className="flex justify-between py-2.5">
                <dt className="text-muted">Electricity Billing Type</dt>
                <dd className="font-medium text-foreground">{home.electricityBilling}</dd>
              </div>
              <div className="flex justify-between py-2.5">
                <dt className="text-muted">Brokerage Status</dt>
                <dd className="font-semibold text-emerald-700">
                  {home.zeroBrokerage ? "₹0 — Zero Brokerage (Direct Owner)" : formatINR(home.brokerage)}
                </dd>
              </div>
              {home.listingPurpose === "RENT" && (
                <div className="flex justify-between pt-3 font-bold text-foreground">
                  <dt>Estimated Total Monthly Cost</dt>
                  <dd className="text-primary">{formatINR(home.estimatedMonthlyCost)} / month</dd>
                </div>
              )}
            </dl>
          </Card>

          {/* 2. High-Quality Visuals & Layout */}
          <Card>
            <h2 className="text-lg font-bold text-foreground">
              2. High-Quality Visuals &amp; Layout
            </h2>
            {/* Room Category Tabs */}
            <div className="mt-4 flex flex-wrap gap-2">
              {ROOM_CATEGORIES.map((category) => (
                <button
                  key={category}
                  type="button"
                  onClick={() => setActiveCategory(category)}
                  className={`cursor-pointer rounded-full border px-3 py-1 text-xs font-medium transition ${
                    activeCategory === category
                      ? "border-primary bg-primary text-white"
                      : "border-border bg-surface text-muted hover:text-foreground"
                  }`}
                >
                  {category}
                </button>
              ))}
            </div>

            {/* Active Photo Panel */}
            <div
              className="mt-4 flex h-64 flex-col justify-between rounded-xl p-6 text-white shadow-inner"
              style={{
                background: `linear-gradient(135deg, ${activePhoto.colorFrom}, ${activePhoto.colorTo})`,
              }}
            >
              <span className="inline-flex w-fit rounded-full bg-black/30 px-3 py-1 text-xs font-medium">
                {activePhoto.category}
              </span>
              <div>
                <p className="text-lg font-semibold">{activePhoto.category} View</p>
                <p className="mt-1 text-sm text-white/90">{activePhoto.caption}</p>
              </div>
            </div>

            {/* Video Walkthrough */}
            <div className="mt-5 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-border bg-slate-50 p-4">
              <div>
                <p className="text-sm font-semibold text-foreground">
                  Video Walkthrough ({home.videoWalkthroughDuration})
                </p>
                <p className="text-xs text-muted">{home.videoWalkthroughSummary}</p>
              </div>
              <Button size="sm" onClick={() => setShowVideoModal(true)}>
                ▶ Play Walkthrough
              </Button>
            </div>

            {/* Floor Plan & Dimensions */}
            <div className="mt-5">
              <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                <h3 className="text-sm font-semibold text-foreground">Floor Plan &amp; Dimensions</h3>
                <div className="flex gap-4 text-xs">
                  <span className="font-medium text-foreground">
                    Carpet Area: <span className="text-primary">{home.carpetAreaSqFt} sq.ft.</span>
                  </span>
                  <span className="font-medium text-foreground">
                    Built-up Area: <span className="text-primary">{home.builtUpAreaSqFt} sq.ft.</span>
                  </span>
                </div>
              </div>
              <FloorPlanSketch home={home} />
            </div>
          </Card>

          {/* 3. Essential Property & Building Specs */}
          <Card>
            <h2 className="text-lg font-bold text-foreground">
              3. Essential Property &amp; Building Specs
            </h2>
            <div className="mt-4 grid gap-3 sm:grid-cols-2">
              <div className="rounded-xl border border-border bg-slate-50 p-4">
                <p className="text-xs text-muted">Configuration &amp; Furnishing</p>
                <p className="mt-1 text-sm font-semibold text-foreground">
                  {home.bedrooms} BHK • {home.bathrooms} Bathrooms • {home.balconies} Balconies
                </p>
                <p className="mt-0.5 text-xs text-muted">
                  {home.furnishing} ({home.furnishingNote})
                </p>
              </div>
              <div className="rounded-xl border border-border bg-slate-50 p-4">
                <p className="text-xs text-muted">Floor &amp; Elevator Info</p>
                <p className="mt-1 text-sm font-semibold text-foreground">
                  {home.floorNumber} of {home.totalFloors} Floors
                </p>
                <p className="mt-0.5 text-xs text-muted">
                  Lift Availability: {home.hasLift ? "Yes, Elevator Available" : "No Lift"}
                </p>
              </div>
              <div className="rounded-xl border border-border bg-slate-50 p-4">
                <p className="text-xs text-muted">Parking &amp; Water Supply</p>
                <p className="mt-1 text-sm font-semibold text-foreground">
                  2W: {home.parkingTwoWheeler} • 4W: {home.parkingFourWheeler}
                </p>
                <p className="mt-0.5 text-xs text-muted">Water: {home.waterSupply}</p>
              </div>
              <div className="rounded-xl border border-border bg-slate-50 p-4">
                <p className="text-xs text-muted">Availability Date</p>
                <p className="mt-1 text-sm font-semibold text-emerald-700">
                  {home.availabilityDate}
                </p>
                <p className="mt-0.5 text-xs text-muted">Property Type: {home.propertyType}</p>
              </div>
            </div>
          </Card>

          {/* 4. Owner Rules & Tenant Preferences */}
          <Card>
            <h2 className="text-lg font-bold text-foreground">
              4. Owner Rules &amp; Tenant Preferences
            </h2>
            <div className="mt-4 space-y-4">
              <div>
                <p className="text-xs font-medium text-muted">Preferred Tenants</p>
                <div className="mt-2 flex flex-wrap gap-2">
                  {home.preferredTenants.map((t) => (
                    <Badge key={t} variant="primary">{t}</Badge>
                  ))}
                </div>
              </div>
              <div>
                <p className="text-xs font-medium text-muted">Lifestyle Policies</p>
                <div className="mt-2 flex flex-wrap gap-2">
                  {home.lifestylePolicies.map((p) => (
                    <Badge key={p} variant="success">{p}</Badge>
                  ))}
                </div>
              </div>
              <div className="grid gap-3 sm:grid-cols-2">
                <div className="rounded-lg bg-slate-50 p-3 text-sm">
                  <span className="text-muted">Notice Period: </span>
                  <span className="font-semibold text-foreground">{home.noticePeriod}</span>
                </div>
                <div className="rounded-lg bg-slate-50 p-3 text-sm">
                  <span className="text-muted">Lock-in Period: </span>
                  <span className="font-semibold text-foreground">{home.lockInPeriod}</span>
                </div>
              </div>
            </div>
          </Card>

          {/* 5. Neighborhood & Map Context */}
          <Card>
            <h2 className="text-lg font-bold text-foreground">
              5. Neighborhood &amp; Map Context
            </h2>
            <div className="mt-4 overflow-hidden rounded-xl border border-border">
              <div className="flex flex-wrap items-center justify-between gap-2 bg-slate-50 px-4 py-3 text-sm">
                <div>
                  <p className="font-semibold text-foreground">📍 {home.addressLine}</p>
                  <p className="text-xs text-muted">
                    {home.locality}, {home.city} • Pin: {home.coordinates.lat.toFixed(4)},{" "}
                    {home.coordinates.lng.toFixed(4)}
                  </p>
                </div>
                <a
                  href={`https://www.openstreetmap.org/?mlat=${home.coordinates.lat}&mlon=${home.coordinates.lng}#map=16/${home.coordinates.lat}/${home.coordinates.lng}`}
                  target="_blank"
                  rel="noreferrer"
                  className="text-xs font-semibold text-primary hover:underline"
                >
                  Open Interactive Map ↗
                </a>
              </div>
              <iframe
                title={`Map for ${home.title}`}
                className="h-56 w-full border-0"
                loading="lazy"
                src={`https://www.openstreetmap.org/export/embed.html?bbox=${home.coordinates.lng - 0.01}%2C${home.coordinates.lat - 0.008}%2C${home.coordinates.lng + 0.01}%2C${home.coordinates.lat + 0.008}&layer=mapnik&marker=${home.coordinates.lat}%2C${home.coordinates.lng}`}
              />
            </div>

            <h3 className="mt-5 text-sm font-semibold text-foreground">Nearby Essentials</h3>
            <div className="mt-3 divide-y divide-border rounded-xl border border-border">
              {home.nearbyEssentials.map((item) => (
                <div
                  key={`${item.category}-${item.name}`}
                  className="flex flex-wrap items-center justify-between gap-2 px-4 py-2.5 text-sm"
                >
                  <div>
                    <span className="font-medium text-foreground">{item.name}</span>
                    <span className="ml-2 text-xs text-muted">({item.category})</span>
                  </div>
                  <span className="text-xs font-semibold text-primary">
                    {item.distance} • {item.time}
                  </span>
                </div>
              ))}
            </div>
          </Card>
        </div>

        {/* Right Sticky Column — 6. Trust & Direct Action Tools */}
        <div className="space-y-6 lg:sticky lg:top-20 lg:self-start">
          <Card>
            <h2 className="text-lg font-bold text-foreground">
              6. Trust &amp; Direct Action Tools
            </h2>

            {/* Verified Owner Badge */}
            <div className="mt-4 rounded-xl border border-emerald-200 bg-emerald-50 p-4">
              <p className="text-sm font-bold text-emerald-800">
                ✓ Verified Direct Owner
              </p>
              <p className="mt-0.5 text-sm font-medium text-foreground">{home.ownerName}</p>
              <div className="mt-2 flex flex-wrap gap-1.5">
                {home.verifiedChecks.map((check) => (
                  <span
                    key={check}
                    className="rounded-full bg-white px-2 py-0.5 text-[11px] font-medium text-emerald-700"
                  >
                    ✓ {check}
                  </span>
                ))}
              </div>
            </div>

            {/* Direct Contact / Chat */}
            <div className="mt-4 space-y-2.5">
              <Button
                className="w-full"
                onClick={() => setPhoneRevealed(true)}
              >
                {phoneRevealed ? `📞 ${home.ownerPhone}` : "Reveal Owner Phone Number"}
              </Button>
              <a
                href={`https://wa.me/${home.ownerWhatsapp}?text=${encodeURIComponent(
                  `Hi ${home.ownerName}, I'm interested in "${home.title}" in ${home.locality}.`
                )}`}
                target="_blank"
                rel="noreferrer"
                className="flex w-full items-center justify-center rounded-lg border border-emerald-600 bg-emerald-600 px-4 py-2 text-sm font-medium text-white transition hover:bg-emerald-700"
              >
                Message on WhatsApp
              </a>
              <Button
                variant="outline"
                className="w-full"
                onClick={() => setShowChatBox((prev) => !prev)}
              >
                Start In-App Chat
              </Button>
            </div>

            {showChatBox && (
              <div className="mt-3 space-y-2 rounded-xl border border-border bg-slate-50 p-3">
                <button
                  type="button"
                  onClick={() => {
                    const p = getTenantPreferences();
                    setChatText(
                      `Hi ${home.ownerName}, I'm ${p.fullName || "interested"} (${p.tenantType}). Looking to move in around ${p.moveInDate}. Is "${home.title}" still available?`
                    );
                  }}
                  className="cursor-pointer text-xs font-medium text-primary hover:underline"
                >
                  ⚡ Auto-fill from My Profile / Preferences
                </button>
                <textarea
                  rows={3}
                  value={chatText}
                  onChange={(e) => setChatText(e.target.value)}
                  placeholder="Write a message to the owner..."
                  className="w-full rounded-lg border border-border bg-white p-2 text-sm"
                />
                <Button size="sm" className="w-full" onClick={() => void handleSendChat()}>
                  Send Message
                </Button>
                {chatStatus && <p className="text-xs text-primary">{chatStatus}</p>}
              </div>
            )}

            {/* Move-In Cost Calculator */}
            {home.listingPurpose === "RENT" && (
              <div className="mt-6 border-t border-border pt-5">
                <h3 className="text-sm font-bold text-foreground">Move-In Cost Calculator</h3>
                <dl className="mt-2 space-y-1 text-xs">
                  <div className="flex justify-between">
                    <dt className="text-muted">First Month Rent</dt>
                    <dd className="font-medium">{formatINR(home.monthlyRent)}</dd>
                  </div>
                  <div className="flex justify-between">
                    <dt className="text-muted">Security Deposit</dt>
                    <dd className="font-medium">{formatINR(home.deposit)}</dd>
                  </div>
                  <div className="flex justify-between">
                    <dt className="text-muted">Maintenance</dt>
                    <dd className="font-medium">{formatINR(home.maintenance)}</dd>
                  </div>
                  <label className="flex cursor-pointer items-center justify-between pt-1">
                    <span className="flex items-center gap-1.5 text-muted">
                      <input
                        type="checkbox"
                        checked={includeMovers}
                        onChange={(e) => setIncludeMovers(e.target.checked)}
                      />
                      Add Packers &amp; Movers (est.)
                    </span>
                    <span className="font-medium">{includeMovers ? formatINR(5000) : "₹0"}</span>
                  </label>
                  <div className="flex justify-between border-t border-border pt-2 text-sm font-bold text-primary">
                    <dt>Total Move-In Estimate</dt>
                    <dd>
                      {formatINR(
                        home.monthlyRent + home.deposit + home.maintenance + (includeMovers ? 5000 : 0)
                      )}
                    </dd>
                  </div>
                </dl>
              </div>
            )}

            {/* Report Listing */}
            <div className="mt-5 border-t border-border pt-4 text-center">
              {reportSubmitted ? (
                <p className="text-xs font-medium text-emerald-700">
                  ✓ Thanks! Our team will verify this listing.
                </p>
              ) : (
                <button
                  type="button"
                  onClick={() => setReportSubmitted(true)}
                  className="cursor-pointer text-xs text-muted hover:text-danger hover:underline"
                >
                  ⚑ Report Incorrect Info or Safety Issue
                </button>
              )}
            </div>

            {/* Schedule a Visit */}
            <div id="schedule-visit" className="mt-6 border-t border-border pt-5">
              <h3 className="text-sm font-bold text-foreground">Schedule a Visit</h3>
              <div className="mt-3 grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => setVisitType("PHYSICAL")}
                  className={`cursor-pointer rounded-lg border px-3 py-1.5 text-xs font-medium ${
                    visitType === "PHYSICAL"
                      ? "border-primary bg-primary/10 text-primary"
                      : "border-border text-muted"
                  }`}
                >
                  Physical Tour
                </button>
                <button
                  type="button"
                  onClick={() => setVisitType("VIDEO")}
                  className={`cursor-pointer rounded-lg border px-3 py-1.5 text-xs font-medium ${
                    visitType === "VIDEO"
                      ? "border-primary bg-primary/10 text-primary"
                      : "border-border text-muted"
                  }`}
                >
                  Video Tour
                </button>
              </div>
              <input
                type="date"
                value={visitDate}
                onChange={(e) => setVisitDate(e.target.value)}
                className="mt-3 w-full rounded-lg border border-border bg-surface px-3 py-2 text-sm"
              />
              <div className="mt-2 grid grid-cols-2 gap-2">
                {VISIT_SLOTS.map((slot) => (
                  <button
                    key={slot}
                    type="button"
                    onClick={() => setVisitSlot(slot)}
                    className={`cursor-pointer rounded-lg border px-2 py-1.5 text-xs font-medium ${
                      visitSlot === slot
                        ? "border-primary bg-primary text-white"
                        : "border-border text-foreground hover:bg-slate-50"
                    }`}
                  >
                    {slot}
                  </button>
                ))}
              </div>
              <Button className="mt-3 w-full" onClick={handleScheduleVisit}>
                Request {visitType === "PHYSICAL" ? "Physical" : "Video"} Tour
              </Button>
              {visitStatus && (
                <p className="mt-2 rounded-lg bg-emerald-50 p-2 text-xs text-emerald-800">
                  {visitStatus}
                </p>
              )}
            </div>
          </Card>
        </div>
      </div>

      {/* Sticky Mobile Bottom CTA Bar */}
      <div className="fixed inset-x-0 bottom-0 z-40 flex items-center justify-between gap-2 border-t border-border bg-surface/95 px-4 py-3 shadow-lg backdrop-blur lg:hidden">
        <div className="min-w-0">
          <p className="truncate text-sm font-bold text-primary">
            {formatINR(home.monthlyRent)}
            {home.listingPurpose === "RENT" ? (
              <span className="text-xs font-normal text-muted">/mo</span>
            ) : null}
          </p>
          <p className="truncate text-[11px] text-muted">{home.locality}</p>
        </div>
        <div className="flex shrink-0 items-center gap-1.5">
          {phoneRevealed ? (
            <a
              href={`tel:${home.ownerPhone.replace(/\s+/g, "")}`}
              className="rounded-lg border border-border bg-surface px-2.5 py-2 text-xs font-semibold text-foreground"
            >
              Call
            </a>
          ) : (
            <button
              type="button"
              onClick={() => setPhoneRevealed(true)}
              className="cursor-pointer rounded-lg border border-border bg-surface px-2.5 py-2 text-xs font-semibold text-foreground"
            >
              Reveal
            </button>
          )}
          <a
            href={`https://wa.me/${home.ownerWhatsapp}?text=${encodeURIComponent(
              `Hi ${home.ownerName}, I'm interested in "${home.title}" in ${home.locality}.`
            )}`}
            target="_blank"
            rel="noreferrer"
            className="rounded-lg bg-emerald-600 px-2.5 py-2 text-xs font-semibold text-white"
          >
            WhatsApp
          </a>
          <a
            href="#schedule-visit"
            className="rounded-lg bg-primary px-2.5 py-2 text-xs font-semibold text-white"
          >
            Visit
          </a>
        </div>
      </div>

      {/* Video Walkthrough Modal */}
      {showVideoModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 p-4">
          <div className="w-full max-w-lg rounded-2xl border border-border bg-surface p-6 shadow-2xl">
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-bold text-foreground">
                Video Walkthrough ({home.videoWalkthroughDuration})
              </h3>
              <button
                type="button"
                onClick={() => setShowVideoModal(false)}
                className="cursor-pointer rounded-lg px-2 py-1 text-sm text-muted hover:bg-slate-100"
              >
                Close
              </button>
            </div>
            <div className="mt-4 flex h-56 flex-col items-center justify-center rounded-xl bg-slate-900 p-6 text-center text-white">
              <span className="text-3xl">▶</span>
              <p className="mt-2 text-sm font-medium">{home.title}</p>
              <p className="mt-1 text-xs text-slate-300">{home.videoWalkthroughSummary}</p>
            </div>
          </div>
        </div>
      )}
      </div>
    </CustomerAwareShell>
  );
}

export default function PropertyDetailPage() {
  return (
    <Suspense
      fallback={
        <main className="mx-auto max-w-6xl px-4 py-12 text-sm text-muted">
          Loading home details...
        </main>
      }
    >
      <PropertyDetailContent />
    </Suspense>
  );
}
