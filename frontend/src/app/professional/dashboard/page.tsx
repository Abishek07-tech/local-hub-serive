"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { DashboardShell } from "@/components/shared/DashboardShell";
import { Card } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { serviceApi } from "@/services/serviceApi";
import { transactionApi } from "@/services/transactionApi";
import { BookingItem } from "@/types/service";
import { JobItem } from "@/types/transaction";

const PROFESSIONAL_NAV = [
  { label: "Overview", href: "/professional/dashboard" },
  { label: "Profile & Skills", href: "/professional/profile" },
];

export default function ProfessionalDashboardPage() {
  const [bookings, setBookings] = useState<BookingItem[]>([]);
  const [jobs, setJobs] = useState<JobItem[]>([]);
  const [quoteBookingId, setQuoteBookingId] = useState<number | null>(null);
  const [labourCharge, setLabourCharge] = useState("500");
  const [materialsCharge, setMaterialsCharge] = useState("0");
  const [workDescription, setWorkDescription] = useState("");
  const [message, setMessage] = useState<string | null>(null);

  const reload = async () => {
    try {
      const [bData, jData] = await Promise.all([
        serviceApi.getProfessionalBookings(),
        transactionApi.getProfessionalJobs(),
      ]);
      setBookings(bData);
      setJobs(jData);
    } catch {
      // Handled gracefully
    }
  };

  useEffect(() => {
    let active = true;
    void (async () => {
      try {
        const [bData, jData] = await Promise.all([
          serviceApi.getProfessionalBookings(),
          transactionApi.getProfessionalJobs(),
        ]);
        if (!active) return;
        setBookings(bData);
        setJobs(jData);
      } catch {
        // Handled gracefully
      }
    })();
    return () => {
      active = false;
    };
  }, []);

  const handleStatus = async (id: number, status: string) => {
    await serviceApi.updateBookingStatus(id, status);
    await reload();
  };

  const handleCreateQuote = async (bookingId: number) => {
    if (!workDescription.trim()) return;
    setMessage(null);
    await transactionApi.createQuote({
      bookingId,
      inspectionCharge: 0,
      labourCharge: Number(labourCharge),
      materialsCharge: Number(materialsCharge),
      taxes: 0,
      workDescription,
    });
    setQuoteBookingId(null);
    setWorkDescription("");
    setMessage("Quotation sent to customer!");
    await reload();
  };

  const handleJobStatus = async (jobId: number, status: string) => {
    await transactionApi.updateJobStatus(jobId, status);
    await reload();
  };

  return (
    <DashboardShell
      title="Professional Dashboard"
      requiredRole="PROFESSIONAL"
      navItems={PROFESSIONAL_NAV}
    >
      {message && <p className="text-sm text-primary">{message}</p>}

      <Card className="bg-gradient-to-r from-primary/5 to-blue-50">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h2 className="text-base font-bold text-foreground">Getting Started Checklist</h2>
            <p className="mt-1 text-xs text-muted">
              Complete these steps to receive more local booking requests in Coimbatore.
            </p>
            <ul className="mt-3 space-y-1.5 text-xs text-foreground">
              <li>✓ Complete your bio &amp; contact details</li>
              <li>○ Select your Coimbatore service localities</li>
              <li>○ Add your service skills &amp; starting inspection fee</li>
              <li>○ Respond promptly to incoming booking requests with itemized quotes</li>
            </ul>
          </div>
          <Link href="/professional/profile">
            <Button size="sm">Update Profile &amp; Skills</Button>
          </Link>
        </div>
      </Card>

      <div className="grid gap-4 sm:grid-cols-3">
        <Card>
          <p className="text-xs font-medium text-muted">Booking Requests</p>
          <p className="mt-1 text-2xl font-bold text-primary">{bookings.length}</p>
        </Card>
        <Card>
          <p className="text-xs font-medium text-muted">Active Jobs</p>
          <p className="mt-1 text-2xl font-bold text-foreground">
            {jobs.filter((j) => j.status !== "COMPLETED" && j.status !== "CLOSED").length}
          </p>
        </Card>
        <Card>
          <p className="text-xs font-medium text-muted">Completed Jobs</p>
          <p className="mt-1 text-2xl font-bold text-emerald-700">
            {jobs.filter((j) => j.status === "COMPLETED" || j.status === "CLOSED").length}
          </p>
        </Card>
      </div>

      <div className="space-y-4">
        <h2 className="text-lg font-semibold text-foreground">Incoming Booking Requests</h2>
        {bookings.length === 0 ? (
          <Card>
            <p className="text-sm text-muted">No booking requests yet.</p>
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
                Customer: {b.customerName} ({b.customerEmail}) • {b.locality}
              </p>
              <p className="mt-2 text-sm text-foreground">{b.problemDescription}</p>
              <div className="mt-4 flex flex-wrap gap-2">
                {b.status === "REQUESTED" && (
                  <>
                    <Button size="sm" variant="outline" onClick={() => void handleStatus(b.id, "ACCEPTED")}>
                      Accept
                    </Button>
                    <Button size="sm" variant="ghost" onClick={() => void handleStatus(b.id, "REJECTED")}>
                      Reject
                    </Button>
                  </>
                )}
                {b.status === "ACCEPTED" && (
                  <Button size="sm" onClick={() => setQuoteBookingId(b.id)}>
                    Send Quotation
                  </Button>
                )}
              </div>

              {quoteBookingId === b.id && (
                <div className="mt-4 grid gap-3 rounded-lg border border-border p-4 sm:grid-cols-3">
                  <Input label="Labour (₹)" type="number" value={labourCharge} onChange={(e) => setLabourCharge(e.target.value)} />
                  <Input label="Materials (₹)" type="number" value={materialsCharge} onChange={(e) => setMaterialsCharge(e.target.value)} />
                  <Input label="Work Scope" value={workDescription} onChange={(e) => setWorkDescription(e.target.value)} placeholder="Describe work..." />
                  <div className="sm:col-span-3 flex gap-2">
                    <Button size="sm" onClick={() => void handleCreateQuote(b.id)}>Submit Quote</Button>
                    <Button size="sm" variant="ghost" onClick={() => setQuoteBookingId(null)}>Cancel</Button>
                  </div>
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
            <p className="text-sm text-muted">No active jobs yet. Jobs are created when customers accept a quotation.</p>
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
                Customer: {j.customerName} • Agreed Total: ₹{j.agreedTotal}
              </p>
              <div className="mt-4 flex flex-wrap gap-2">
                {j.status === "SCHEDULED" && (
                  <Button size="sm" onClick={() => void handleJobStatus(j.id, "IN_PROGRESS")}>
                    Start Job
                  </Button>
                )}
                {j.status === "IN_PROGRESS" && (
                  <Button size="sm" onClick={() => void handleJobStatus(j.id, "COMPLETED")}>
                    Mark Completed
                  </Button>
                )}
              </div>
            </Card>
          ))
        )}
      </div>
    </DashboardShell>
  );
}
