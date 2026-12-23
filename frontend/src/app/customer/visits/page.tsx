"use client";

import Link from "next/link";
import { DashboardShell } from "@/components/shared/DashboardShell";
import { Card } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { CUSTOMER_NAV } from "@/data/customerNav";
import { DEFAULT_VISITS } from "@/data/mockHomes";

export default function CustomerVisitsPage() {
  return (
    <DashboardShell title="Scheduled Visits & Tours" requiredRole="CUSTOMER" navItems={CUSTOMER_NAV}>
      <p className="text-sm text-muted">
        Track all your confirmed and pending physical or video home tours separately from general enquiries.
      </p>

      <div className="space-y-4">
        {DEFAULT_VISITS.map((v) => (
          <Card key={v.id}>
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h2 className="text-lg font-semibold text-foreground">{v.homeTitle}</h2>
                <p className="text-xs text-muted">{v.locality}</p>
              </div>
              <Badge variant={v.status === "Confirmed" ? "success" : "warning"}>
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
            <div className="mt-4 flex gap-2">
              <Link href={`/properties/${v.homeId}`}>
                <Button size="sm" variant="outline">
                  View Home Details
                </Button>
              </Link>
            </div>
          </Card>
        ))}
      </div>
    </DashboardShell>
  );
}

