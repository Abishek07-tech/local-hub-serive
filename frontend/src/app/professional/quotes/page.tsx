"use client";

import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { DashboardShell } from "@/components/shared/DashboardShell";
import { Card } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { PROFESSIONAL_NAV } from "@/config/professionalNav";
import { formatINR, proStore } from "@/data/professionalMock";
import { transactionApi } from "@/services/transactionApi";
import { ItemizedQuote, ProfessionalJob } from "@/types/professional";

export default function ProfessionalQuotesPage() {
  const [quotes, setQuotes] = useState<ItemizedQuote[]>([]);
  const [usingApi, setUsingApi] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);

  const loadLocal = useCallback(() => {
    setUsingApi(false);
    setQuotes(proStore.getQuotes());
  }, []);

  const loadData = useCallback(async () => {
    try {
      const apiQuotes = await transactionApi.getProfessionalQuotes();
      setUsingApi(true);
      setQuotes(
        apiQuotes.map((q) => ({
          id: q.id,
          bookingId: q.bookingId,
          customerName: q.customerName,
          serviceName: q.serviceName,
          locality: "Coimbatore",
          inspectionCharge: q.inspectionCharge,
          labourCharge: q.labourCharge,
          materialCharge: q.materialsCharge,
          totalAmount: q.totalAmount,
          workDescription: q.workDescription,
          status: q.status,
          createdAt: q.createdAt.split("T")[0],
        }))
      );
    } catch {
      loadLocal();
    }
  }, [loadLocal]);

  useEffect(() => {
    void loadData();
    window.addEventListener("llh-pro-store-updated", loadLocal);
    return () => window.removeEventListener("llh-pro-store-updated", loadLocal);
  }, [loadData, loadLocal]);

  const handleMarkAccepted = (quote: ItemizedQuote) => {
    if (usingApi) return;
    const nextQuotes = quotes.map((q) =>
      q.id === quote.id ? { ...q, status: "ACCEPTED" as const } : q
    );
    proStore.saveQuotes(nextQuotes);

    const existingJobs = proStore.getJobs();
    if (!existingJobs.some((j) => j.quoteId === quote.id)) {
      const booking = proStore.getBookings().find((b) => b.id === quote.bookingId);
      const pin = String(Math.floor(1000 + Math.random() * 9000));
      const newJob: ProfessionalJob = {
        id: Date.now(),
        quoteId: quote.id,
        customerName: quote.customerName,
        serviceName: quote.serviceName,
        locality: quote.locality,
        address: booking?.address ?? `${quote.locality}, Coimbatore`,
        scheduledDate: booking?.preferredDate ?? "2026-12-30",
        scheduledSlot: booking?.preferredSlot ?? "10:00 AM",
        agreedAmount: quote.totalAmount,
        status: "SCHEDULED",
        completionPin: pin,
      };
      proStore.saveJobs([newJob, ...existingJobs]);
    }

    setQuotes(nextQuotes);
    setNotice(
      `Quote accepted! Active job created for ${quote.customerName}.`
    );
  };

  const handleMarkRejected = (id: number) => {
    if (usingApi) return;
    const next = quotes.map((q) =>
      q.id === id ? { ...q, status: "REJECTED" as const } : q
    );
    proStore.saveQuotes(next);
    setQuotes(next);
  };

  return (
    <DashboardShell
      title="My Itemized Quotes"
      requiredRole="PROFESSIONAL"
      navItems={PROFESSIONAL_NAV}
    >
      {notice && (
        <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-800">
          <span>{notice}</span>
          <Link href="/professional/jobs" className="font-semibold underline">
            Go to Active Jobs →
          </Link>
        </div>
      )}

      <div className="space-y-4">
        {quotes.length === 0 ? (
          <Card>
            <p className="text-sm text-muted">
              No itemized quotes sent yet. Send a quote from Booking Requests to track it here.
            </p>
          </Card>
        ) : (
          quotes.map((q) => (
          <Card key={q.id}>
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h2 className="text-lg font-semibold text-foreground">{q.serviceName}</h2>
                <p className="text-xs text-muted">
                  {q.customerName} • {q.locality} • Sent {q.createdAt}
                </p>
              </div>
              <Badge
                variant={
                  q.status === "ACCEPTED"
                    ? "success"
                    : q.status === "REJECTED"
                    ? "danger"
                    : "warning"
                }
              >
                {q.status}
              </Badge>
            </div>

            <p className="mt-3 text-sm text-foreground">{q.workDescription}</p>

            <dl className="mt-4 grid gap-2 rounded-xl bg-slate-50 p-3 text-xs sm:grid-cols-4">
              <div>
                <dt className="text-muted">Inspection</dt>
                <dd className="font-semibold text-foreground">{formatINR(q.inspectionCharge)}</dd>
              </div>
              <div>
                <dt className="text-muted">Labour</dt>
                <dd className="font-semibold text-foreground">{formatINR(q.labourCharge)}</dd>
              </div>
              <div>
                <dt className="text-muted">Materials</dt>
                <dd className="font-semibold text-foreground">{formatINR(q.materialCharge)}</dd>
              </div>
              <div>
                <dt className="text-muted">Total Quote</dt>
                <dd className="font-bold text-primary">{formatINR(q.totalAmount)}</dd>
              </div>
            </dl>

            <div className="mt-4 flex flex-wrap gap-2">
              {q.status === "PENDING" && !usingApi && (
                <>
                  <Button size="sm" onClick={() => handleMarkAccepted(q)}>
                    Mark Accepted → Create Job
                  </Button>
                  <Button size="sm" variant="outline" onClick={() => handleMarkRejected(q.id)}>
                    Mark Rejected
                  </Button>
                </>
              )}
              {q.status === "ACCEPTED" && (
                <Link href="/professional/jobs">
                  <Button size="sm" variant="outline">
                    Open Active Job →
                  </Button>
                </Link>
              )}
            </div>
          </Card>
        ))
        )}
      </div>
    </DashboardShell>
  );
}
