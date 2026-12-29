"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { DashboardShell } from "@/components/shared/DashboardShell";
import { Card } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { CUSTOMER_NAV } from "@/data/customerNav";
import { DEFAULT_VISITS } from "@/data/mockHomes";
import { engagementApi } from "@/services/engagementApi";

interface VisitViewItem {
  id: number;
  listingId: number;
  title: string;
  locality: string;
  address: string;
  date: string;
  slot: string;
  type: "PHYSICAL" | "VIDEO";
  status: string;
}

export default function CustomerVisitsPage() {
  const [visits, setVisits] = useState<VisitViewItem[]>([]);

  useEffect(() => {
    let active = true;
    void (async () => {
      try {
        const apiVisits = await engagementApi.getMyVisits();
        if (!active) return;
        setVisits(
          apiVisits.map((v) => ({
            id: v.id,
            listingId: v.listingId,
            title: v.listingTitle,
            locality: v.locality,
            address: v.address,
            date: v.visitDate,
            slot: v.timeSlot,
            type: v.visitType,
            status: v.status,
          }))
        );
      } catch {
        if (!active) return;
        setVisits(
          DEFAULT_VISITS.map((v) => ({
            id: v.id,
            listingId: v.homeId,
            title: v.homeTitle,
            locality: v.locality,
            address: v.address,
            date: v.date,
            slot: v.slot,
            type: v.type,
            status: v.status.toUpperCase(),
          }))
        );
      }
    })();
    return () => {
      active = false;
    };
  }, []);

  const handleCancel = async (id: number) => {
    setVisits((prev) =>
      prev.map((v) => (v.id === id ? { ...v, status: "CANCELLED" } : v))
    );
    try {
      await engagementApi.updateVisitStatus(id, "CANCELLED");
    } catch {
      // Keep local update for offline preview
    }
  };

  return (
    <DashboardShell title="Scheduled Visits & Tours" requiredRole="CUSTOMER" navItems={CUSTOMER_NAV}>
      <p className="text-sm text-muted">
        Track all your confirmed and pending physical or video home tours separately from general enquiries.
      </p>

      {visits.length === 0 ? (
        <Card>
          <p className="text-sm text-muted">
            No scheduled visits yet. Open any home listing to request a physical or video tour.
          </p>
        </Card>
      ) : (
        <div className="space-y-4">
          {visits.map((v) => (
            <Card key={v.id}>
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h2 className="text-lg font-semibold text-foreground">{v.title}</h2>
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
                    {v.date} • {v.slot}
                  </p>
                </div>
                <div>
                  <span className="text-xs text-muted">Tour Type</span>
                  <p className="font-medium text-foreground">
                    {v.type === "PHYSICAL" ? "Physical Visit" : "Video Tour"}
                  </p>
                </div>
                <div>
                  <span className="text-xs text-muted">Address</span>
                  <p className="font-medium text-foreground">{v.address}</p>
                </div>
              </div>
              <div className="mt-4 flex flex-wrap gap-2">
                <Link href={`/properties/${v.listingId}`}>
                  <Button size="sm" variant="outline">
                    View Home Details
                  </Button>
                </Link>
                {(v.status === "PENDING" || v.status === "CONFIRMED") && (
                  <Button size="sm" variant="ghost" onClick={() => void handleCancel(v.id)}>
                    Cancel Visit
                  </Button>
                )}
              </div>
            </Card>
          ))}
        </div>
      )}
    </DashboardShell>
  );
}
