"use client";

import { useEffect, useState } from "react";
import { DashboardShell } from "@/components/shared/DashboardShell";
import { Card } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { propertyService } from "@/services/propertyService";
import { rentalService } from "@/services/rentalService";

const OWNER_NAV = [
  { label: "Overview", href: "/owner/dashboard" },
  { label: "Properties", href: "/owner/properties" },
  { label: "Home Passport", href: "/owner/passport" },
  { label: "Notes & Media", href: "/owner/notes" },
  { label: "Rent & Payments", href: "/owner/payments" },
  { label: "Lease Tracker", href: "/owner/leases" },
];

interface PhotoItem {
  id: string;
  label: string;
  isCover: boolean;
}

interface TenantPayment {
  id: number;
  tenantName: string;
  email: string;
  phone: string;
  propertyTitle: string;
  moveInDate: string;
  leaseDaysLeft: number;
  monthlyAmount: number;
  depositAmount: number;
  paidThisMonth: boolean;
}

export default function OwnerDashboardPage() {
  const [propertyCount, setPropertyCount] = useState(0);
  const [activeListingCount, setActiveListingCount] = useState(0);
  const [pendingEnquiryCount, setPendingEnquiryCount] = useState(0);
  const [profileViewsCount, setProfileViewsCount] = useState(0);

  const [photos, setPhotos] = useState<PhotoItem[]>([
    { id: "front", label: "Front View", isCover: true },
    { id: "living", label: "Living Room", isCover: false },
    { id: "bedroom", label: "Bedroom", isCover: false },
    { id: "kitchen", label: "Kitchen", isCover: false },
  ]);

  const [tenantPayments, setTenantPayments] = useState<TenantPayment[]>([
    {
      id: 1,
      tenantName: "Karthik R",
      email: "karthik.r@example.com",
      phone: "+91 98765 43210",
      propertyTitle: "2BHK Flat in Peelamedu",
      moveInDate: "2026-08-01",
      leaseDaysLeft: 220,
      monthlyAmount: 14000,
      depositAmount: 50000,
      paidThisMonth: true,
    },
    {
      id: 2,
      tenantName: "Priya S",
      email: "priya.s@example.com",
      phone: "+91 98422 11223",
      propertyTitle: "1BHK Studio in Saravanampatti",
      moveInDate: "2026-10-15",
      leaseDaysLeft: 42,
      monthlyAmount: 9500,
      depositAmount: 30000,
      paidThisMonth: false,
    },
  ]);
  const [selectedTenant, setSelectedTenant] = useState<TenantPayment | null>(null);
  const [ownerNotes] = useState<
    { id: number; title: string; content: string; mediaName?: string; createdAt: string }[]
  >(() => {
    if (typeof window === "undefined") return [];
    try {
      const saved = localStorage.getItem("localhub_owner_notes");
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  useEffect(() => {
    let active = true;
    void (async () => {
      try {
        const [props, listings, enquiries] = await Promise.all([
          propertyService.getMyProperties(),
          propertyService.getMyListings(),
          rentalService.getOwnerEnquiries(),
        ]);
        if (!active) return;
        setPropertyCount(props.length);
        setActiveListingCount(listings.filter((l) => l.status === "AVAILABLE").length);
        setPendingEnquiryCount(enquiries.filter((e) => e.status === "PENDING").length);
        setProfileViewsCount(enquiries.length * 4 + listings.length * 12);
      } catch {
        // Handled gracefully
      }
    })();
    const collectedAmount = tenantPayments
    .filter((t) => t.paidThisMonth)
    .reduce((sum, t) => sum + t.monthlyAmount, 0);
  const pendingAmount = tenantPayments
    .filter((t) => !t.paidThisMonth)
    .reduce((sum, t) => sum + t.monthlyAmount, 0);

  return () => {
      active = false;
    };
  }, []);

  const setAsCover = (id: string) => {
    setPhotos((prev) => prev.map((p) => ({ ...p, isCover: p.id === id })));
  };

  const movePhoto = (index: number, direction: -1 | 1) => {
    const target = index + direction;
    if (target < 0 || target >= photos.length) return;
    setPhotos((prev) => {
      const next = [...prev];
      const [item] = next.splice(index, 1);
      next.splice(target, 0, item);
      return next;
    });
  };

  const togglePayment = (id: number) => {
    setTenantPayments((prev) =>
      prev.map((t) => (t.id === id ? { ...t, paidThisMonth: !t.paidThisMonth } : t))
    );
  };

  const collectedAmount = tenantPayments
    .filter((t) => t.paidThisMonth)
    .reduce((sum, t) => sum + t.monthlyAmount, 0);
  const pendingAmount = tenantPayments
    .filter((t) => !t.paidThisMonth)
    .reduce((sum, t) => sum + t.monthlyAmount, 0);

  return (
    <DashboardShell title="Owner Dashboard" requiredRole="OWNER" navItems={OWNER_NAV}>
      {/* Top Metrics */}
      <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
        <Card className="p-5">
          <p className="text-xs font-semibold uppercase tracking-wider text-muted">
            Total Properties
          </p>
          <p className="mt-2 text-2xl font-bold tracking-tight text-foreground">
            {propertyCount}
          </p>
        </Card>
        <Card className="p-5">
          <p className="text-xs font-semibold uppercase tracking-wider text-muted">
            Active Listings
          </p>
          <p className="mt-2 text-2xl font-bold tracking-tight text-primary">
            {activeListingCount}
          </p>
        </Card>
        <Card className="p-5">
          <p className="text-xs font-semibold uppercase tracking-wider text-muted">
            Pending Enquiries
          </p>
          <p className="mt-2 text-2xl font-bold tracking-tight text-warning">
            {pendingEnquiryCount}
          </p>
        </Card>
        <Card className="p-5">
          <p className="text-xs font-semibold uppercase tracking-wider text-muted">
            Members Viewed Home
          </p>
          <p className="mt-2 text-2xl font-bold tracking-tight text-success">
            {profileViewsCount}
          </p>
        </Card>
      </div>

      {/* Photo Order & Cover Picker */}
      <Card className="p-6">
        <h2 className="text-base font-semibold tracking-tight text-foreground">
          Photo Order &amp; Cover Picker
        </h2>
        <p className="mt-1 text-xs text-muted">
          Reorder photos using arrows or set the best photo as your Cover image.
        </p>
        <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {photos.map((photo, idx) => (
            <div
              key={photo.id}
              className={`flex flex-col justify-between rounded-xl border p-4 ${
                photo.isCover ? "border-primary bg-primary/5" : "border-border bg-surface"
              }`}
            >
              <div className="flex items-center justify-between">
                <span className="text-sm font-semibold text-foreground">{photo.label}</span>
                {photo.isCover && <Badge variant="primary">Cover</Badge>}
              </div>
              <div className="mt-4 flex items-center justify-between gap-2">
                <div className="flex gap-1">
                  <Button
                    type="button"
                    size="sm"
                    variant="outline"
                    disabled={idx === 0}
                    onClick={() => movePhoto(idx, -1)}
                  >
                    ←
                  </Button>
                  <Button
                    type="button"
                    size="sm"
                    variant="outline"
                    disabled={idx === photos.length - 1}
                    onClick={() => movePhoto(idx, 1)}
                  >
                    →
                  </Button>
                </div>
                {!photo.isCover && (
                  <Button
                    type="button"
                    size="sm"
                    variant="ghost"
                    onClick={() => setAsCover(photo.id)}
                  >
                    Set as Cover
                  </Button>
                )}
              </div>
            </div>
          ))}
        </div>
      </Card>

      {/* Owner Notes & Uploaded Media */}
      <Card className="p-6">
        <h2 className="text-base font-semibold tracking-tight text-foreground">
          Owner Notes &amp; Uploaded Videos
        </h2>
        <p className="mt-1 text-xs text-muted">
          Notes and media added from the Notes &amp; Media section.
        </p>
        {ownerNotes.length === 0 ? (
          <p className="mt-4 text-sm text-muted">No notes or videos uploaded yet.</p>
        ) : (
          <div className="mt-4 space-y-3">
            {ownerNotes.map((n) => (
              <div key={n.id} className="rounded-xl border border-border p-4">
                <div className="flex items-center justify-between">
                  <p className="text-sm font-semibold text-foreground">{n.title}</p>
                  <Badge variant="default">{n.createdAt}</Badge>
                </div>
                {n.content && <p className="mt-1.5 text-sm text-muted">{n.content}</p>}
                {n.mediaName && (
                  <p className="mt-2 text-xs font-medium text-primary">
                    Attached: {n.mediaName}
                  </p>
                )}
              </div>
            ))}
          </div>
        )}
      </Card>

      {/* Rental Persons & Monthly Payment Status */}
      <Card className="p-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-base font-semibold tracking-tight text-foreground">
              Rental Persons &amp; Monthly Payments
            </h2>
            <p className="mt-1 text-xs text-muted">
              Click any tenant name to view full details, or toggle this month&apos;s payment status.
            </p>
          </div>
          <div className="flex items-center gap-3 text-xs font-semibold">
            <span className="rounded-lg bg-emerald-50 px-3 py-1.5 text-success">
              Collected: ₹{collectedAmount}
            </span>
            <span className="rounded-lg bg-amber-50 px-3 py-1.5 text-warning">
              Pending: ₹{pendingAmount}
            </span>
          </div>
        </div>
        <div className="mt-4 space-y-3">
          {tenantPayments.map((t) => {
            const cleanPhone = t.phone.replace(/\D/g, "");
            const waText = encodeURIComponent(
              `Hi ${t.tenantName}, friendly reminder for your ₹${t.monthlyAmount} monthly rent for ${t.propertyTitle}.`
            );
            return (
              <div
                key={t.id}
                className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-border p-4"
              >
                <button
                  type="button"
                  onClick={() => setSelectedTenant(t)}
                  className="cursor-pointer text-left hover:underline"
                >
                  <p className="text-sm font-semibold text-primary">{t.tenantName}</p>
                  <p className="text-xs text-muted">{t.propertyTitle}</p>
                </button>
                <div className="flex flex-wrap items-center gap-2.5">
                  <Badge variant={t.leaseDaysLeft <= 45 ? "warning" : "default"}>
                    {t.leaseDaysLeft} days left
                  </Badge>
                  <span className="text-sm font-bold text-foreground">₹{t.monthlyAmount}/mo</span>
                  <Badge variant={t.paidThisMonth ? "success" : "warning"}>
                    {t.paidThisMonth ? "Paid" : "Pending"}
                  </Badge>
                  {!t.paidThisMonth && (
                    <a
                      href={`https://wa.me/${cleanPhone}?text=${waText}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="rounded-lg border border-border px-2.5 py-1 text-xs font-medium text-primary hover:bg-primary/5"
                    >
                      Remind (WhatsApp)
                    </a>
                  )}
                  <Button
                    type="button"
                    size="sm"
                    variant="outline"
                    onClick={() => togglePayment(t.id)}
                  >
                    {t.paidThisMonth ? "Mark Pending" : "Mark Paid"}
                  </Button>
                </div>
              </div>
            );
          })}
        </div>
      </Card>

      {/* Owner Notes & Uploaded Media */}
      <Card className="p-6">
        <h2 className="text-base font-semibold tracking-tight text-foreground">
          Owner Notes &amp; Uploaded Videos
        </h2>
        <p className="mt-1 text-xs text-muted">
          Notes and media added from the Notes &amp; Media section.
        </p>
        {ownerNotes.length === 0 ? (
          <p className="mt-4 text-sm text-muted">No notes or videos uploaded yet.</p>
        ) : (
          <div className="mt-4 space-y-3">
            {ownerNotes.map((n) => (
              <div key={n.id} className="rounded-xl border border-border p-4">
                <div className="flex items-center justify-between">
                  <p className="text-sm font-semibold text-foreground">{n.title}</p>
                  <Badge variant="default">{n.createdAt}</Badge>
                </div>
                {n.content && <p className="mt-1.5 text-sm text-muted">{n.content}</p>}
                {n.mediaName && (
                  <p className="mt-2 text-xs font-medium text-primary">
                    Attached: {n.mediaName}
                  </p>
                )}
              </div>
            ))}
          </div>
        )}
      </Card>
      {/* Client / Tenant Profile Detail Modal */}
      {selectedTenant && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 px-4">
          <div className="w-full max-w-md rounded-2xl border border-border bg-surface p-6 shadow-xl">
            <div className="flex items-center justify-between">
              <h2 className="text-xl font-bold text-foreground">{selectedTenant.tenantName}</h2>
              <Badge variant={selectedTenant.paidThisMonth ? "success" : "warning"}>
                {selectedTenant.paidThisMonth ? "Paid" : "Pending"}
              </Badge>
            </div>
            <p className="mt-1 text-xs text-muted">{selectedTenant.propertyTitle}</p>

            <dl className="mt-5 space-y-2.5 text-sm">
              <div className="flex justify-between">
                <dt className="text-muted">Email</dt>
                <dd className="font-medium text-foreground">{selectedTenant.email}</dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-muted">Phone / WhatsApp</dt>
                <dd className="font-medium text-foreground">{selectedTenant.phone}</dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-muted">Move-in Date</dt>
                <dd className="font-medium text-foreground">{selectedTenant.moveInDate}</dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-muted">Monthly Rent</dt>
                <dd className="font-medium text-foreground">₹{selectedTenant.monthlyAmount}</dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-muted">Security Deposit</dt>
                <dd className="font-medium text-foreground">₹{selectedTenant.depositAmount}</dd>
              </div>
            </dl>

            <Button
              type="button"
              variant="outline"
              className="mt-6 w-full"
              onClick={() => setSelectedTenant(null)}
            >
              Close
            </Button>
          </div>
        </div>
      )}
    </DashboardShell>
  );
}
