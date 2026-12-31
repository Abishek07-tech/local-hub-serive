"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { DashboardShell } from "@/components/shared/DashboardShell";
import { Card } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { OWNER_NAV } from "@/data/ownerNav";
import { engagementApi, PropertyVisitApiItem } from "@/services/engagementApi";

export default function OwnerVisitsPage() {
  const [visits, setVisits] = useState<PropertyVisitApiItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [notice, setNotice] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    void (async () => {
      try {
        const data = await engagementApi.getOwnerVisits();
        if (active) setVisits(data);
      } catch {
        if (active) setError("Could not load visit requests right now. Make sure the backend is running.");
      } finally {
        if (active) setLoading(false);
      }
    })();
    return () => {
      active = false;
    };
  }, []);

  const handleStatusUpdate = async (id: number, status: PropertyVisitApiItem["status"]) => {
    setError(null);
    setVisits((prev) => prev.map((v) => (v.id === id ? { ...v, status } : v)));
    try {
      const updated = await engagementApi.updateVisitStatus(id, status);
      setVisits((prev) => prev.map((v) => (v.id === id ? updated : v)));
      setNotice(`Visit #${id} updated to ${updated.status}.`);
      setTimeout(() => setNotice(null), 3000);
    } catch {
      setError(`Failed to update visit #${id}.`);
    }
  };

  return (
    <DashboardShell title="Scheduled Property Visits" requiredRole="OWNER" navItems={OWNER_NAV}>
      <p className="text-sm text-muted">
        Review and confirm physical or video tour requests from prospective tenants.
      </p>

      {notice && (
        <div className="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-800">
          {notice}
        </div>
      )}
      {error && (
        <div className="rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-800">
          {error}
        </div>
      )}

      {loading ? (
        <Card>
          <p className="text-sm text-muted">Loading scheduled visits...</p>
        </Card>
      ) : visits.length === 0 ? (
        <Card>
          <p className="text-sm text-muted">
            No tour requests yet. When customers request a physical or video visit on one of your listings, it will appear here.
          </p>
        </Card>
      ) : (
        <div className="space-y-4">
          {visits.map((v) => (
            <Card key={v.id}>
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h2 className="text-lg font-semibold text-foreground">{v.listingTitle}</h2>
                  <p className="text-xs text-muted">{v.locality}</p>
                </div>
                <Badge
                  variant={
                    v.status === "CONFIRMED" || v.status === "COMPLETED"
                      ? "success"
                      : v.status === "CANCELLED"
                      ? "danger"
                      : "warning"
                  }
                >
                  {v.status}
                </Badge>
              </div>

              <div className="mt-3 grid gap-2 rounded-lg bg-slate-50 p-3 text-sm sm:grid-cols-3">
                <div>
                  <span className="text-xs text-muted">Date &amp; Time</span>
                  <p className="font-medium text-foreground">
                    {v.visitDate} • {v.timeSlot}
                  </p>
                </div>
                <div>
                  <span className="text-xs text-muted">Tour Type</span>
                  <p className="font-medium text-foreground">
                    {v.visitType === "PHYSICAL" ? "Physical Visit" : "Video Tour"}
                  </p>
                </div>
                <div>
                  <span className="text-xs text-muted">Address</span>
                  <p className="font-medium text-foreground">{v.address}</p>
                </div>
              </div>

              {v.notes && (
                <p className="mt-2 rounded-lg bg-slate-50 px-3 py-2 text-xs text-foreground">
                  Note: {v.notes}
                </p>
              )}

              <div className="mt-4 flex flex-wrap gap-2">
                {v.status === "PENDING" && (
                  <>
                    <Button size="sm" onClick={() => void handleStatusUpdate(v.id, "CONFIRMED")}>
                      Confirm Visit
                    </Button>
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => void handleStatusUpdate(v.id, "CANCELLED")}
                    >
                      Decline
                    </Button>
                  </>
                )}
                {v.status === "CONFIRMED" && (
                  <>
                    <Button size="sm" onClick={() => void handleStatusUpdate(v.id, "COMPLETED")}>
                      Mark Completed
                    </Button>
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => void handleStatusUpdate(v.id, "CANCELLED")}
                    >
                      Cancel Visit
                    </Button>
                  </>
                )}
                <Link href={`/properties/${v.listingId}`}>
                  <Button size="sm" variant="ghost">
                    View Listing
                  </Button>
                </Link>
              </div>
            </Card>
          ))}
        </div>
      )}
    </DashboardShell>
  );
}
