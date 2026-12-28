"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { DashboardShell } from "@/components/shared/DashboardShell";
import { Card } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { PROFESSIONAL_NAV } from "@/config/professionalNav";
import { PLATFORM_FEE_RATE, formatINR, proStore } from "@/data/professionalMock";
import { JobStatus, Payout, ProfessionalJob } from "@/types/professional";

const NEXT_STATUS: Record<JobStatus, JobStatus | null> = {
  SCHEDULED: "ON_THE_WAY",
  ON_THE_WAY: "IN_PROGRESS",
  IN_PROGRESS: "COMPLETED",
  COMPLETED: null,
};

export default function ProfessionalJobsPage() {
  const [jobs, setJobs] = useState<ProfessionalJob[]>([]);
  const [completingJob, setCompletingJob] = useState<ProfessionalJob | null>(null);
  const [pinInput, setPinInput] = useState("");
  const [notes, setNotes] = useState("");
  const [beforePhoto, setBeforePhoto] = useState<string | undefined>();
  const [afterPhoto, setAfterPhoto] = useState<string | undefined>();
  const [pinError, setPinError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  const loadData = () => setJobs(proStore.getJobs());

  useEffect(() => {
    loadData();
    window.addEventListener("llh-pro-store-updated", loadData);
    return () => window.removeEventListener("llh-pro-store-updated", loadData);
  }, []);

  const advanceStatus = (job: ProfessionalJob) => {
    const nextStatus = NEXT_STATUS[job.status];
    if (!nextStatus) return;

    if (nextStatus === "COMPLETED") {
      setCompletingJob(job);
      setPinInput("");
      setNotes("");
      setBeforePhoto(undefined);
      setAfterPhoto(undefined);
      setPinError(null);
      return;
    }

    const next = jobs.map((j) =>
      j.id === job.id ? { ...j, status: nextStatus } : j
    );
    proStore.saveJobs(next);
    setJobs(next);
    setNotice(`Job #${job.id} updated to ${nextStatus.replaceAll("_", " ")}.`);
  };

  const confirmCompletion = () => {
    if (!completingJob) return;
    if (pinInput.trim() !== completingJob.completionPin) {
      setPinError(`Incorrect PIN. Enter customer's 4-digit PIN (${completingJob.completionPin}).`);
      return;
    }

    const today = new Date().toISOString().slice(0, 10);
    const nextJobs = jobs.map((j) =>
      j.id === completingJob.id
        ? {
            ...j,
            status: "COMPLETED" as const,
            completionNotes: notes.trim() || "Job completed and verified with customer PIN.",
            beforePhotoName: beforePhoto,
            afterPhotoName: afterPhoto,
            completedAt: today,
          }
        : j
    );
    proStore.saveJobs(nextJobs);

    const existingPayouts = proStore.getPayouts();
    if (!existingPayouts.some((p) => p.jobId === completingJob.id)) {
      const fee = Math.round(completingJob.agreedAmount * PLATFORM_FEE_RATE);
      const payout: Payout = {
        id: Date.now(),
        jobId: completingJob.id,
        customerName: completingJob.customerName,
        serviceName: completingJob.serviceName,
        grossAmount: completingJob.agreedAmount,
        platformFeeRate: PLATFORM_FEE_RATE,
        platformFee: fee,
        netPayout: completingJob.agreedAmount - fee,
        status: "PAID",
        paidDate: today,
      };
      proStore.savePayouts([payout, ...existingPayouts]);
    }

    setJobs(nextJobs);
    setNotice(
      `Job completed! Net payout recorded for ${completingJob.customerName}.`
    );
    setCompletingJob(null);
  };

  const activeJobs = jobs.filter((j) => j.status !== "COMPLETED");
  const completedJobs = jobs.filter((j) => j.status === "COMPLETED");

  return (
    <DashboardShell
      title="Active & Past Jobs"
      requiredRole="PROFESSIONAL"
      navItems={PROFESSIONAL_NAV}
    >
      {notice && (
        <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-800">
          <span>{notice}</span>
          <Link href="/professional/earnings" className="font-semibold underline">
            View Earnings →
          </Link>
        </div>
      )}

      <div className="space-y-4">
        <h2 className="text-lg font-bold text-foreground">
          Active Jobs ({activeJobs.length})
        </h2>
        {activeJobs.length === 0 ? (
          <Card>
            <p className="text-sm text-muted">
              No active jobs right now. Accept a quote in My Quotes to schedule a job.
            </p>
          </Card>
        ) : (
          activeJobs.map((job) => (
            <Card key={job.id}>
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h3 className="text-lg font-semibold text-foreground">{job.serviceName}</h3>
                  <p className="text-xs text-muted">
                    {job.customerName} • {job.locality} • {job.scheduledDate} at {job.scheduledSlot}
                  </p>
                  <p className="mt-1 text-xs text-muted">📍 {job.address}</p>
                </div>
                <div className="text-right">
                  <Badge variant="primary">{job.status.replaceAll("_", " ")}</Badge>
                  <p className="mt-1 text-sm font-bold text-foreground">
                    {formatINR(job.agreedAmount)}
                  </p>
                </div>
              </div>

              <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-border pt-3">
                <p className="text-xs text-muted">
                  Demo Completion PIN: <strong className="text-foreground">{job.completionPin}</strong>
                </p>
                <Button size="sm" onClick={() => advanceStatus(job)}>
                  {job.status === "SCHEDULED" && "Mark On the Way →"}
                  {job.status === "ON_THE_WAY" && "Start Work (In Progress) →"}
                  {job.status === "IN_PROGRESS" && "Complete Job (Verify PIN)"}
                </Button>
              </div>
            </Card>
          ))
        )}
      </div>

      <div className="space-y-4">
        <h2 className="text-lg font-bold text-foreground">
          Past / Completed Jobs ({completedJobs.length})
        </h2>
        {completedJobs.map((job) => (
          <Card key={job.id}>
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h3 className="font-semibold text-foreground">{job.serviceName}</h3>
                <p className="text-xs text-muted">
                  {job.customerName} • {job.locality} • Completed {job.completedAt}
                </p>
              </div>
              <div className="text-right">
                <Badge variant="success">COMPLETED</Badge>
                <p className="mt-1 text-sm font-semibold text-foreground">
                  {formatINR(job.agreedAmount)}
                </p>
              </div>
            </div>
            {job.completionNotes && (
              <p className="mt-2 rounded-lg bg-slate-50 p-2.5 text-xs text-foreground">
                {job.completionNotes}
              </p>
            )}
          </Card>
        ))}
      </div>

      {/* Completion PIN & Notes Modal */}
      {completingJob && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4">
          <div className="w-full max-w-md rounded-2xl border border-border bg-surface p-6 shadow-2xl">
            <h3 className="text-lg font-bold text-foreground">Complete Job Verification</h3>
            <p className="mt-1 text-xs text-muted">
              Ask {completingJob.customerName} for their 4-digit completion PIN (demo PIN:{" "}
              <strong>{completingJob.completionPin}</strong>).
            </p>

            <div className="mt-4 space-y-3">
              <div>
                <label className="mb-1 block text-xs font-medium text-muted">
                  4-Digit Completion PIN
                </label>
                <Input
                  maxLength={4}
                  value={pinInput}
                  onChange={(e) => setPinInput(e.target.value)}
                  placeholder="Enter 4-digit PIN"
                />
                {pinError && <p className="mt-1 text-xs text-danger">{pinError}</p>}
              </div>

              <div>
                <label className="mb-1 block text-xs font-medium text-muted">
                  Completion Notes
                </label>
                <textarea
                  rows={2}
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="Summary of repair & parts replaced..."
                  className="w-full rounded-lg border border-border bg-surface px-3 py-2 text-sm"
                />
              </div>

              <div className="grid gap-2 sm:grid-cols-2 text-xs">
                <label className="block">
                  <span className="text-muted">Before Photo</span>
                  <input
                    type="file"
                    accept="image/*"
                    onChange={(e) => setBeforePhoto(e.target.files?.[0]?.name)}
                    className="mt-1 block w-full text-[11px]"
                  />
                </label>
                <label className="block">
                  <span className="text-muted">After Photo</span>
                  <input
                    type="file"
                    accept="image/*"
                    onChange={(e) => setAfterPhoto(e.target.files?.[0]?.name)}
                    className="mt-1 block w-full text-[11px]"
                  />
                </label>
              </div>
            </div>

            <div className="mt-5 flex justify-end gap-2">
              <Button variant="ghost" onClick={() => setCompletingJob(null)}>
                Cancel
              </Button>
              <Button onClick={confirmCompletion}>Verify PIN &amp; Complete</Button>
            </div>
          </div>
        </div>
      )}
    </DashboardShell>
  );
}

