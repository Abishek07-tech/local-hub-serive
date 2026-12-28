"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { DashboardShell } from "@/components/shared/DashboardShell";
import { Card } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { PROFESSIONAL_NAV } from "@/config/professionalNav";
import { formatINR, proStore } from "@/data/professionalMock";
import {
  BookingRequest,
  Payout,
  ProfessionalJob,
  ProfessionalProfile,
} from "@/types/professional";

export default function ProfessionalDashboardPage() {
  const [profile, setProfile] = useState<ProfessionalProfile | null>(null);
  const [bookings, setBookings] = useState<BookingRequest[]>([]);
  const [jobs, setJobs] = useState<ProfessionalJob[]>([]);
  const [payouts, setPayouts] = useState<Payout[]>([]);

  useEffect(() => {
    const sync = () => {
      setProfile(proStore.getProfile());
      setBookings(proStore.getBookings());
      setJobs(proStore.getJobs());
      setPayouts(proStore.getPayouts());
    };
    sync();
    window.addEventListener("llh-pro-store-updated", sync);
    return () => window.removeEventListener("llh-pro-store-updated", sync);
  }, []);

  const newRequestsCount = bookings.filter((b) => b.status === "NEW").length;
  const activeJobsCount = jobs.filter((j) => j.status !== "COMPLETED").length;
  const completedJobsCount = jobs.filter((j) => j.status === "COMPLETED").length;
  const totalEarnings = payouts.reduce((sum, p) => sum + p.netPayout, 0);

  const hasBio = Boolean(profile?.bio?.trim());
  const hasLocalities = Boolean(profile && profile.localities.length > 0);
  const hasSkills = Boolean(profile && profile.skills.length > 0);
  const isVerified = profile?.verificationStatus === "VERIFIED";

  return (
    <DashboardShell
      title="Professional Dashboard"
      requiredRole="PROFESSIONAL"
      navItems={PROFESSIONAL_NAV}
    >
      {/* 4 Live KPI Cards */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Link href="/professional/bookings">
          <Card className="transition hover:border-primary/50">
            <p className="text-xs font-medium text-muted">New Requests</p>
            <p className="mt-1 text-2xl font-bold text-amber-600">{newRequestsCount}</p>
            <p className="mt-1 text-xs text-primary">Review requests →</p>
          </Card>
        </Link>
        <Link href="/professional/jobs">
          <Card className="transition hover:border-primary/50">
            <p className="text-xs font-medium text-muted">Active Jobs</p>
            <p className="mt-1 text-2xl font-bold text-primary">{activeJobsCount}</p>
            <p className="mt-1 text-xs text-muted">Progress jobs →</p>
          </Card>
        </Link>
        <Link href="/professional/jobs">
          <Card className="transition hover:border-primary/50">
            <p className="text-xs font-medium text-muted">Completed Jobs</p>
            <p className="mt-1 text-2xl font-bold text-foreground">{completedJobsCount}</p>
            <p className="mt-1 text-xs text-muted">View history →</p>
          </Card>
        </Link>
        <Link href="/professional/earnings">
          <Card className="transition hover:border-primary/50">
            <p className="text-xs font-medium text-muted">Total Earnings (Net)</p>
            <p className="mt-1 text-2xl font-bold text-emerald-700">
              {formatINR(totalEarnings)}
            </p>
            <p className="mt-1 text-xs text-muted">View payouts →</p>
          </Card>
        </Link>
      </div>

      {/* Onboarding Checklist */}
      <Card className="bg-gradient-to-r from-primary/5 to-blue-50">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2">
              <h2 className="text-base font-bold text-foreground">Getting Started Checklist</h2>
              <Badge variant={isVerified ? "success" : "warning"}>
                {isVerified ? "Verified Pro" : "Pending Verification"}
              </Badge>
            </div>
            <p className="mt-1 text-xs text-muted">
              Complete these steps to receive more local booking requests in Coimbatore.
            </p>
            <ul className="mt-3 space-y-1.5 text-xs text-foreground">
              <li>{hasBio ? "✓" : "○"} Complete your bio &amp; inspection fee</li>
              <li>{hasLocalities ? "✓" : "○"} Select your Coimbatore service localities</li>
              <li>{hasSkills ? "✓" : "○"} Add your service skills &amp; working schedule</li>
              <li>{isVerified ? "✓" : "○"} Submit ID / licence for the Verified Pro badge</li>
            </ul>
          </div>
          <Link href="/professional/profile">
            <Button size="sm">Manage Profile &amp; Schedule</Button>
          </Link>
        </div>
      </Card>

      {/* Quick Action Links */}
      <div>
        <h2 className="mb-3 text-base font-bold text-foreground">Quick Actions</h2>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <Link href="/professional/bookings">
            <Card className="h-full transition hover:border-primary/50">
              <Badge variant="warning">Queue</Badge>
              <h3 className="mt-2 text-sm font-bold text-foreground">Booking Requests</h3>
              <p className="mt-1 text-xs text-muted">
                Accept or decline new requests and send itemized quotes.
              </p>
            </Card>
          </Link>
          <Link href="/professional/quotes">
            <Card className="h-full transition hover:border-primary/50">
              <Badge variant="primary">Quotes</Badge>
              <h3 className="mt-2 text-sm font-bold text-foreground">My Quotes</h3>
              <p className="mt-1 text-xs text-muted">
                Track Pending, Accepted, and Rejected quotes and launch jobs.
              </p>
            </Card>
          </Link>
          <Link href="/professional/jobs">
            <Card className="h-full transition hover:border-primary/50">
              <Badge variant="primary">Jobs</Badge>
              <h3 className="mt-2 text-sm font-bold text-foreground">Active &amp; Past Jobs</h3>
              <p className="mt-1 text-xs text-muted">
                Advance status (On the way → In progress → Complete with PIN).
              </p>
            </Card>
          </Link>
          <Link href="/professional/earnings">
            <Card className="h-full transition hover:border-primary/50">
              <Badge variant="success">Payouts</Badge>
              <h3 className="mt-2 text-sm font-bold text-foreground">Earnings &amp; Payouts</h3>
              <p className="mt-1 text-xs text-muted">
                Review monthly revenue, 8% fee breakdown, and payout log.
              </p>
            </Card>
          </Link>
          <Link href="/professional/reviews">
            <Card className="h-full transition hover:border-primary/50">
              <Badge variant="success">Trust</Badge>
              <h3 className="mt-2 text-sm font-bold text-foreground">Reviews &amp; Reputation</h3>
              <p className="mt-1 text-xs text-muted">
                Check your star rating, compliments, and verified pro badge.
              </p>
            </Card>
          </Link>
          <Link href="/professional/profile">
            <Card className="h-full transition hover:border-primary/50">
              <Badge variant="primary">Setup</Badge>
              <h3 className="mt-2 text-sm font-bold text-foreground">Profile &amp; Schedule</h3>
              <p className="mt-1 text-xs text-muted">
                Update localities, skills, inspection fee, and ID verification.
              </p>
            </Card>
          </Link>
        </div>
      </div>
    </DashboardShell>
  );
}
