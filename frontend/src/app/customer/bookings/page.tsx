"use client";

import { useEffect, useState } from "react";
import { DashboardShell } from "@/components/shared/DashboardShell";
import { Card } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { serviceApi } from "@/services/serviceApi";
import { transactionApi } from "@/services/transactionApi";
import { recordsApi } from "@/services/recordsApi";
import { BookingItem } from "@/types/service";
import { JobItem, QuotationItem } from "@/types/transaction";

const CUSTOMER_NAV = [
  { label: "Overview", href: "/customer/dashboard" },
  { label: "Enquiries", href: "/customer/enquiries" },
  { label: "Bookings", href: "/customer/bookings" },
  { label: "Profile", href: "/customer/profile" },
];

export default function CustomerBookingsPage() {
  const [bookings, setBookings] = useState<BookingItem[]>([]);
  const [quotes, setQuotes] = useState<QuotationItem[]>([]);
  const [jobs, setJobs] = useState<JobItem[]>([]);

  const reload = async () => {
    try {
      const [bData, qData, jData] = await Promise.all([
        serviceApi.getMyBookings(),
        transactionApi.getCustomerQuotes(),
        transactionApi.getCustomerJobs(),
      ]);
      setBookings(bData);
      setQuotes(qData);
      setJobs(jData);
    } catch {
      // Handled gracefully
    }
  };

  useEffect(() => {
    let active = true;
    void (async () => {
      try {
        const [bData, qData, jData] = await Promise.all([
          serviceApi.getMyBookings(),
          transactionApi.getCustomerQuotes(),
          transactionApi.getCustomerJobs(),
        ]);
        if (!active) return;
        setBookings(bData);
        setQuotes(qData);
        setJobs(jData);
      } catch {
        // Handled gracefully
      }
    })();
    return () => {
      active = false;
    };
  }, []);

  const handleAccept = async (id: number) => {
    await transactionApi.acceptQuote(id);
    await reload();
  };

  const handleReject = async (id: number) => {
    await transactionApi.rejectQuote(id);
    await reload();
  };

  const handleCloseJob = async (id: number) => {
    await transactionApi.updateJobStatus(id, "CLOSED", "Confirmed by customer");
    await reload();
  };

  return (
    <DashboardShell title="My Bookings, Quotations & Jobs" requiredRole="CUSTOMER" navItems={CUSTOMER_NAV}>
      <div className="space-y-4">
        <h2 className="text-lg font-semibold text-foreground">Service Bookings</h2>
        {bookings.length === 0 ? (
          <Card>
            <p className="text-sm text-muted">You have not requested any service bookings yet.</p>
          </Card>
        ) : (
          bookings.map((b) => (
            <Card key={b.id}>
              <div className="flex items-center justify-between">
                <h3 className="font-semibold text-foreground">{b.serviceName}</h3>
                <Badge variant={b.status === "ACCEPTED" || b.status === "SCHEDULED" ? "success" : "warning"}>
                  {b.status}
                </Badge>
              </div>
              <p className="mt-1 text-xs text-muted">
                Provider: {b.professionalName} • {b.locality}
              </p>
              <p className="mt-2 text-sm text-foreground">{b.problemDescription}</p>
            </Card>
          ))
        )}
      </div>

      <div className="space-y-4">
        <h2 className="text-lg font-semibold text-foreground">Quotations</h2>
        {quotes.length === 0 ? (
          <Card>
            <p className="text-sm text-muted">No quotations received yet.</p>
          </Card>
        ) : (
          quotes.map((q) => (
            <Card key={q.id}>
              <div className="flex items-center justify-between">
                <h3 className="font-semibold text-foreground">
                  {q.serviceName} — Quote v{q.versionNumber}
                </h3>
                <Badge variant={q.status === "ACCEPTED" ? "success" : q.status === "REJECTED" ? "danger" : "warning"}>
                  {q.status}
                </Badge>
              </div>
              <p className="mt-1 text-xs text-muted">From: {q.professionalName}</p>
              <p className="mt-2 text-sm text-foreground">{q.workDescription}</p>
              <p className="mt-2 text-sm font-semibold text-primary">Total Estimate: ₹{q.totalAmount}</p>
              {q.status === "PENDING" && (
                <div className="mt-4 flex gap-2">
                  <Button size="sm" onClick={() => void handleAccept(q.id)}>
                    Accept &amp; Create Job
                  </Button>
                  <Button size="sm" variant="ghost" onClick={() => void handleReject(q.id)}>
                    Reject
                  </Button>
                </div>
              )}
            </Card>
          ))
        )}
      </div>

      <div className="space-y-4">
        <h2 className="text-lg font-semibold text-foreground">Active Jobs</h2>
        {jobs.length === 0 ? (
          <Card>
            <p className="text-sm text-muted">No active jobs yet.</p>
          </Card>
        ) : (
          jobs.map((j) => (
            <Card key={j.id}>
              <div className="flex items-center justify-between">
                <h3 className="font-semibold text-foreground">{j.serviceName} (Job #{j.id})</h3>
                <Badge variant={j.status === "COMPLETED" || j.status === "CLOSED" ? "success" : "primary"}>
                  {j.status}
                </Badge>
              </div>
              <p className="mt-1 text-xs text-muted">
                Provider: {j.professionalName} • Agreed Total: ₹{j.agreedTotal}
              </p>
              {j.status === "COMPLETED" && (
                <div className="mt-4 flex flex-wrap gap-2">
                  <Button size="sm" onClick={() => void handleCloseJob(j.id)}>
                    Confirm &amp; Close Job
                  </Button>
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => void recordsApi.submitReview(j.id, 5, "Great service!")}
                  >
                    Leave 5★ Review
                  </Button>
                </div>
              )}
            </Card>
          ))
        )}
      </div>
    </DashboardShell>
  );
}
