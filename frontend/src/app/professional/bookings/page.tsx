"use client";

import Link from "next/link";
import { FormEvent, useEffect, useState } from "react";
import { DashboardShell } from "@/components/shared/DashboardShell";
import { Card } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { PROFESSIONAL_NAV } from "@/config/professionalNav";
import { formatINR, proStore } from "@/data/professionalMock";
import { BookingRequest, ItemizedQuote } from "@/types/professional";

export default function ProfessionalBookingsPage() {
  const [bookings, setBookings] = useState<BookingRequest[]>([]);
  const [activeQuoteBooking, setActiveQuoteBooking] = useState<BookingRequest | null>(null);
  const [inspectionCharge, setInspectionCharge] = useState("199");
  const [labourCharge, setLabourCharge] = useState("500");
  const [materialCharge, setMaterialCharge] = useState("0");
  const [workDescription, setWorkDescription] = useState("");
  const [notice, setNotice] = useState<string | null>(null);

  const loadData = () => {
    setBookings(proStore.getBookings());
    setInspectionCharge(String(proStore.getProfile().inspectionFee));
  };

  useEffect(() => {
    loadData();
    window.addEventListener("llh-pro-store-updated", loadData);
    return () => window.removeEventListener("llh-pro-store-updated", loadData);
  }, []);

  const updateBookingStatus = (id: number, status: BookingRequest["status"]) => {
    const next = bookings.map((b) => (b.id === id ? { ...b, status } : b));
    proStore.saveBookings(next);
    setBookings(next);
    setNotice(`Booking #${id} marked as ${status}.`);
  };

  const handleSubmitQuote = (e: FormEvent) => {
    e.preventDefault();
    if (!activeQuoteBooking || !workDescription.trim()) return;

    const insp = Math.max(0, Number(inspectionCharge) || 0);
    const lab = Math.max(0, Number(labourCharge) || 0);
    const mat = Math.max(0, Number(materialCharge) || 0);
    const total = insp + lab + mat;

    const newQuote: ItemizedQuote = {
      id: Date.now(),
      bookingId: activeQuoteBooking.id,
      customerName: activeQuoteBooking.customerName,
      serviceName: activeQuoteBooking.serviceName,
      locality: activeQuoteBooking.locality,
      inspectionCharge: insp,
      labourCharge: lab,
      materialCharge: mat,
      totalAmount: total,
      workDescription: workDescription.trim(),
      status: "PENDING",
      createdAt: "Just now",
    };

    proStore.saveQuotes([newQuote, ...proStore.getQuotes()]);
    updateBookingStatus(activeQuoteBooking.id, "QUOTED");
    setActiveQuoteBooking(null);
    setWorkDescription("");
    setMaterialCharge("0");
    setNotice(`Itemized quote (${formatINR(total)}) sent to ${newQuote.customerName}!`);
  };

  return (
    <DashboardShell
      title="Booking Requests"
      requiredRole="PROFESSIONAL"
      navItems={PROFESSIONAL_NAV}
    >
      {notice && (
        <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-800">
          <span>{notice}</span>
          <Link href="/professional/quotes" className="font-semibold underline">
            View My Quotes →
          </Link>
        </div>
      )}

      <div className="space-y-4">
        {bookings.length === 0 ? (
          <Card>
            <p className="text-sm text-muted">
              No booking requests right now. New customer requests from /services will appear here automatically.
            </p>
          </Card>
        ) : (
          bookings.map((b) => (
          <Card key={b.id}>
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <h2 className="text-lg font-semibold text-foreground">{b.serviceName}</h2>
                  <Badge
                    variant={
                      b.status === "ACCEPTED" || b.status === "QUOTED"
                        ? "success"
                        : b.status === "DECLINED"
                        ? "danger"
                        : "warning"
                    }
                  >
                    {b.status}
                  </Badge>
                </div>
                <p className="mt-1 text-xs text-muted">
                  {b.customerName} • {b.locality} • Requested {b.createdAt}
                </p>
                <p className="mt-1 text-xs text-muted">
                  Preferred: <strong>{b.preferredDate}</strong> at <strong>{b.preferredSlot}</strong> • 📍 {b.address}
                </p>
              </div>
            </div>

            <p className="mt-3 rounded-lg bg-slate-50 p-3 text-sm text-foreground">
              {b.problemDescription}
            </p>

            {b.photoLabels.length > 0 && (
              <div className="mt-3 flex flex-wrap gap-2">
                {b.photoLabels.map((label) => (
                  <span
                    key={label}
                    className="rounded-lg border border-border bg-white px-2.5 py-1 text-xs font-medium text-muted"
                  >
                    📷 {label}
                  </span>
                ))}
              </div>
            )}

            <div className="mt-4 flex flex-wrap gap-2">
              {b.status === "NEW" && (
                <>
                  <Button size="sm" onClick={() => updateBookingStatus(b.id, "ACCEPTED")}>
                    Accept Request
                  </Button>
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => updateBookingStatus(b.id, "DECLINED")}
                  >
                    Decline
                  </Button>
                </>
              )}
              {(b.status === "ACCEPTED" || b.status === "NEW") && (
                <Button
                  size="sm"
                  variant={b.status === "ACCEPTED" ? "primary" : "outline"}
                  onClick={() => setActiveQuoteBooking(b)}
                >
                  Send Itemized Quote
                </Button>
              )}
              {b.status === "QUOTED" && (
                <Link href="/professional/quotes">
                  <Button size="sm" variant="outline">
                    Track Quote →
                  </Button>
                </Link>
              )}
            </div>
          </Card>
        ))
        )}
      </div>

      {/* Itemized Quote Modal */}
      {activeQuoteBooking && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4">
          <div className="w-full max-w-lg rounded-2xl border border-border bg-surface p-6 shadow-2xl">
            <div className="flex items-center justify-between border-b border-border pb-3">
              <div>
                <h3 className="text-lg font-bold text-foreground">Send Itemized Quote</h3>
                <p className="text-xs text-muted">
                  {activeQuoteBooking.serviceName} for {activeQuoteBooking.customerName}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setActiveQuoteBooking(null)}
                className="cursor-pointer text-sm text-muted hover:text-foreground"
              >
                Close
              </button>
            </div>

            <form onSubmit={handleSubmitQuote} className="mt-4 space-y-4">
              <div className="grid gap-3 sm:grid-cols-3">
                <div>
                  <label className="mb-1 block text-xs font-medium text-muted">
                    Inspection (₹)
                  </label>
                  <Input
                    type="number"
                    min={0}
                    value={inspectionCharge}
                    onChange={(e) => setInspectionCharge(e.target.value)}
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-medium text-muted">Labour (₹)</label>
                  <Input
                    type="number"
                    min={0}
                    value={labourCharge}
                    onChange={(e) => setLabourCharge(e.target.value)}
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-medium text-muted">
                    Materials (₹)
                  </label>
                  <Input
                    type="number"
                    min={0}
                    value={materialCharge}
                    onChange={(e) => setMaterialCharge(e.target.value)}
                  />
                </div>
              </div>

              <div>
                <label className="mb-1 block text-xs font-medium text-muted">
                  Scope of Work / Breakdown
                </label>
                <textarea
                  rows={3}
                  required
                  value={workDescription}
                  onChange={(e) => setWorkDescription(e.target.value)}
                  placeholder="Describe the repair, parts included, and estimated duration..."
                  className="w-full rounded-lg border border-border bg-surface px-3 py-2 text-sm"
                />
              </div>

              <div className="flex items-center justify-between rounded-xl bg-primary/5 px-4 py-3 text-sm font-bold">
                <span>Total Quote Estimate</span>
                <span className="text-primary">
                  {formatINR(
                    (Number(inspectionCharge) || 0) +
                      (Number(labourCharge) || 0) +
                      (Number(materialCharge) || 0)
                  )}
                </span>
              </div>

              <div className="flex justify-end gap-2">
                <Button
                  type="button"
                  variant="ghost"
                  onClick={() => setActiveQuoteBooking(null)}
                >
                  Cancel
                </Button>
                <Button type="submit">Send Quote</Button>
              </div>
            </form>
          </div>
        </div>
      )}
    </DashboardShell>
  );
}

