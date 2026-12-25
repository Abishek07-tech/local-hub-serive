"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { FormEvent, useEffect, useState } from "react";
import { DashboardShell } from "@/components/shared/DashboardShell";
import { Card } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { CUSTOMER_NAV } from "@/data/customerNav";
import {
  DEFAULT_VISITS,
  MOCK_HOMES,
  formatINR,
  getRecentlyViewedIds,
  getShortlistedIds,
} from "@/data/mockHomes";

const RECENT_ACTIVITY = [
  {
    id: 1,
    title: "Visit Request Confirmed",
    detail: "Karthik Subramanian confirmed your physical tour for RS Puram 2BHK on 26 Dec, 10:00 AM.",
    time: "2 hours ago",
    badge: "success" as const,
    label: "Visit",
  },
  {
    id: 2,
    title: "Owner Replied to Enquiry",
    detail: "Meera Narayanan replied about parking availability for Modern 3BHK Corner Flat.",
    time: "Yesterday",
    badge: "primary" as const,
    label: "Enquiry",
  },
  {
    id: 3,
    title: "Service Booking Updated",
    detail: "Deep Cleaning estimate is ready for review before move-in.",
    time: "2 days ago",
    badge: "warning" as const,
    label: "Service",
  },
];

const MOVING_SERVICES = [
  {
    title: "Packers & Movers",
    desc: "Compare local shifting quotes & book safely.",
    href: "/services",
    tag: "Moving",
  },
  {
    title: "Deep Cleaning",
    desc: "Move-in sanitization for kitchen & bathrooms.",
    href: "/services",
    tag: "Cleaning",
  },
  {
    title: "Plumbing / Electrical Check",
    desc: "Pre-move inspection by verified technicians.",
    href: "/services",
    tag: "Inspection",
  },
  {
    title: "Rental Agreement Assistance",
    desc: "Clear e-stamped agreement templates & help.",
    href: "/services",
    tag: "Legal",
  },
];

export default function CustomerDashboardPage() {
  const router = useRouter();
  const [shortlistedCount, setShortlistedCount] = useState(0);
  const [recentIds, setRecentIds] = useState<number[]>([]);
  const [location, setLocation] = useState("");
  const [budget, setBudget] = useState("");
  const [bhk, setBhk] = useState("");
  const [tenantType, setTenantType] = useState("");

  useEffect(() => {
    setShortlistedCount(getShortlistedIds().length);
    setRecentIds(getRecentlyViewedIds());
  }, []);

  const recentHomes =
    recentIds.length > 0
      ? recentIds
          .map((id) => MOCK_HOMES.find((h) => h.id === id))
          .filter((h): h is (typeof MOCK_HOMES)[number] => Boolean(h))
      : MOCK_HOMES.slice(0, 3);

  const handleQuickSearch = (e: FormEvent) => {
    e.preventDefault();
    const params = new URLSearchParams();
    if (location) params.set("locality", location);
    if (budget) params.set("budget", budget);
    if (bhk) params.set("bhk", bhk);
    if (tenantType) params.set("tenantType", tenantType);
    const qs = params.toString();
    router.push(qs ? `/properties?${qs}` : "/properties");
  };

  return (
    <DashboardShell title="Customer Dashboard" requiredRole="CUSTOMER" navItems={CUSTOMER_NAV}>
      {/* Welcome Banner */}
      <Card className="bg-gradient-to-r from-primary/5 to-blue-50">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h2 className="text-lg font-bold text-foreground">
              Explore Available Places &amp; Homes
            </h2>
            <p className="mt-1 text-sm text-muted">
              Zero brokerage, verified direct owners, clear pricing breakdowns, and room walkthroughs.
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <Link href="/properties">
              <Button>Browse Homes</Button>
            </Link>
            <Link href="/customer/shortlisted">
              <Button variant="outline">Compare Shortlisted</Button>
            </Link>
          </div>
        </div>
      </Card>

      {/* Quick Search & Saved Preferences Bar */}
      <Card>
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h3 className="text-sm font-bold text-foreground">Quick Search &amp; Saved Preferences</h3>
          <Link href="/customer/profile" className="text-xs font-medium text-primary hover:underline">
            Edit Tenant Preferences →
          </Link>
        </div>
        <form onSubmit={handleQuickSearch} className="mt-3 grid gap-3 sm:grid-cols-5">
          <select
            value={location}
            onChange={(e) => setLocation(e.target.value)}
            className="rounded-lg border border-border bg-surface px-3 py-2 text-sm"
          >
            <option value="">All Locations</option>
            <option value="RS Puram">RS Puram</option>
            <option value="Peelamedu">Peelamedu</option>
            <option value="Saibaba Colony">Saibaba Colony</option>
            <option value="Saravanampatti">Saravanampatti</option>
          </select>
          <select
            value={budget}
            onChange={(e) => setBudget(e.target.value)}
            className="rounded-lg border border-border bg-surface px-3 py-2 text-sm"
          >
            <option value="">Any Budget</option>
            <option value="15000">Up to ₹15,000</option>
            <option value="25000">Up to ₹25,000</option>
            <option value="40000">Up to ₹40,000</option>
          </select>
          <select
            value={bhk}
            onChange={(e) => setBhk(e.target.value)}
            className="rounded-lg border border-border bg-surface px-3 py-2 text-sm"
          >
            <option value="">Any BHK</option>
            <option value="1">1 BHK</option>
            <option value="2">2 BHK</option>
            <option value="3">3 BHK</option>
          </select>
          <select
            value={tenantType}
            onChange={(e) => setTenantType(e.target.value)}
            className="rounded-lg border border-border bg-surface px-3 py-2 text-sm"
          >
            <option value="">Tenant Type</option>
            <option value="Family">Family</option>
            <option value="Bachelors">Bachelors</option>
            <option value="Students">Students</option>
          </select>
          <Button type="submit" className="w-full">
            Find Homes
          </Button>
        </form>
      </Card>

      {/* 4 Stat Cards */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Link href="/customer/shortlisted">
          <Card className="transition hover:border-primary/50">
            <p className="text-xs font-medium text-muted">Shortlisted Homes</p>
            <p className="mt-1 text-2xl font-bold text-primary">{shortlistedCount}</p>
            <p className="mt-1 text-xs text-primary">Save &amp; compare →</p>
          </Card>
        </Link>
        <Link href="/customer/visits">
          <Card className="transition hover:border-primary/50">
            <p className="text-xs font-medium text-muted">Scheduled Visits &amp; Tours</p>
            <p className="mt-1 text-2xl font-bold text-emerald-700">{DEFAULT_VISITS.length}</p>
            <p className="mt-1 text-xs text-muted">Physical &amp; video tours →</p>
          </Card>
        </Link>
        <Link href="/customer/enquiries">
          <Card className="transition hover:border-primary/50">
            <p className="text-xs font-medium text-muted">Active Enquiries</p>
            <p className="mt-1 text-2xl font-bold text-foreground">2</p>
            <p className="mt-1 text-xs text-muted">View owner replies →</p>
          </Card>
        </Link>
        <Link href="/customer/bookings">
          <Card className="transition hover:border-primary/50">
            <p className="text-xs font-medium text-muted">Service Bookings</p>
            <p className="mt-1 text-2xl font-bold text-foreground">1</p>
            <p className="mt-1 text-xs text-muted">Quotes &amp; active jobs →</p>
          </Card>
        </Link>
      </div>

      {/* Upcoming Visits & Recent Activity */}
      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <div className="flex items-center justify-between">
            <h3 className="text-base font-bold text-foreground">
              Upcoming Scheduled Visits
            </h3>
            <Link href="/customer/visits" className="text-xs font-medium text-primary hover:underline">
              View All
            </Link>
          </div>
          <div className="mt-4 space-y-3">
            {DEFAULT_VISITS.map((v) => (
              <div
                key={v.id}
                className="rounded-xl border border-border bg-slate-50 p-3.5 text-sm"
              >
                <div className="flex items-center justify-between gap-2">
                  <p className="font-semibold text-foreground">{v.homeTitle}</p>
                  <Badge variant={v.status === "Confirmed" ? "success" : "warning"}>
                    {v.status}
                  </Badge>
                </div>
                <p className="mt-1 text-xs text-muted">
                  {v.date} • {v.slot} • {v.type === "PHYSICAL" ? "Physical Tour" : "Video Tour"}
                </p>
                <p className="mt-1 text-xs text-muted">📍 {v.address}</p>
              </div>
            ))}
          </div>
        </Card>

        <Card>
          <h3 className="text-base font-bold text-foreground">Recent Activity &amp; Status Feed</h3>
          <div className="mt-4 space-y-3">
            {RECENT_ACTIVITY.map((a) => (
              <div key={a.id} className="rounded-xl border border-border bg-slate-50 p-3.5">
                <div className="flex items-center justify-between gap-2">
                  <p className="text-sm font-semibold text-foreground">{a.title}</p>
                  <Badge variant={a.badge}>{a.label}</Badge>
                </div>
                <p className="mt-1 text-xs text-muted">{a.detail}</p>
                <p className="mt-1 text-[11px] text-muted">{a.time}</p>
              </div>
            ))}
          </div>
        </Card>
      </div>

      {/* Recently Viewed Homes */}
      <div>
        <div className="mb-3 flex items-center justify-between">
          <h3 className="text-base font-bold text-foreground">Recently Viewed Homes</h3>
          <Link href="/properties" className="text-xs font-medium text-primary hover:underline">
            Explore More →
          </Link>
        </div>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {recentHomes.map((h) => (
            <Link key={h.id} href={`/properties/${h.id}`}>
              <Card className="h-full overflow-hidden p-0 transition hover:border-primary/50">
                <div
                  className="flex h-28 flex-col justify-between p-3 text-white"
                  style={{
                    background: `linear-gradient(135deg, ${h.photos[0].colorFrom}, ${h.photos[0].colorTo})`,
                  }}
                >
                  <Badge variant="success">Zero Brokerage</Badge>
                  <p className="text-sm font-bold">
                    {formatINR(h.monthlyRent)}
                    {h.listingPurpose === "RENT" ? "/mo" : ""}
                  </p>
                </div>
                <div className="p-4">
                  <p className="font-semibold text-foreground">{h.title}</p>
                  <p className="mt-0.5 text-xs text-muted">
                    {h.locality} • {h.bedrooms} BHK • {h.furnishing}
                  </p>
                </div>
              </Card>
            </Link>
          ))}
        </div>
      </div>

      {/* Local Moving & Setup Services Shortcuts */}
      <div>
        <h3 className="mb-3 text-base font-bold text-foreground">
          Local Moving &amp; Setup Services
        </h3>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {MOVING_SERVICES.map((s) => (
            <Link key={s.title} href={s.href}>
              <Card className="h-full transition hover:border-primary/50">
                <Badge variant="primary">{s.tag}</Badge>
                <h4 className="mt-2 text-sm font-bold text-foreground">{s.title}</h4>
                <p className="mt-1 text-xs text-muted">{s.desc}</p>
              </Card>
            </Link>
          ))}
        </div>
      </div>
    </DashboardShell>
  );
}
