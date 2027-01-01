"use client";

import { useEffect, useState } from "react";
import { DashboardShell } from "@/components/shared/DashboardShell";
import { Card } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { OWNER_NAV } from "@/data/ownerNav";
import { ownerOpsApi } from "@/services/ownerOpsApi";

interface LeaseViewItem {
  id: number;
  tenantName: string;
  email: string;
  phone: string;
  propertyTitle: string;
  moveInDate: string;
  leaseDaysLeft: number;
  depositAmount: number;
}

const DEFAULT_LEASES: LeaseViewItem[] = [
  {
    id: 1,
    tenantName: "Karthik R",
    email: "karthik.r@example.com",
    phone: "+91 98765 43210",
    propertyTitle: "2BHK Flat in Peelamedu",
    moveInDate: "2026-08-01",
    leaseDaysLeft: 220,
    depositAmount: 50000,
  },
  {
    id: 2,
    tenantName: "Priya S",
    email: "priya.s@example.com",
    phone: "+91 98422 11223",
    propertyTitle: "1BHK Studio in Saravanampatti",
    moveInDate: "2026-10-15",
    leaseDaysLeft: 42,
    depositAmount: 30000,
  },
];

export default function OwnerLeasesPage() {
  const [leases, setLeases] = useState<LeaseViewItem[]>(DEFAULT_LEASES);

  useEffect(() => {
    let active = true;
    void (async () => {
      try {
        const apiLeases = await ownerOpsApi.getLeases();
        if (!active || apiLeases.length === 0) return;
        setLeases(
          apiLeases.map((l) => ({
            id: l.id,
            tenantName: l.tenantName,
            email: l.tenantEmail ?? "—",
            phone: l.tenantPhone ?? "—",
            propertyTitle: l.propertyTitle,
            moveInDate: l.moveInDate,
            leaseDaysLeft: l.leaseDaysLeft,
            depositAmount: l.depositAmount,
          }))
        );
      } catch {
        // Keep DEFAULT_LEASES fallback when backend is offline
      }
    })();
    return () => {
      active = false;
    };
  }, []);

  return (
    <DashboardShell title="Lease & Agreement Tracker" requiredRole="OWNER" navItems={OWNER_NAV}>
      <div className="space-y-4">
        {leases.map((l) => (
          <Card key={l.id} className="p-5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h2 className="text-base font-semibold text-foreground">{l.tenantName}</h2>
                <p className="text-xs text-muted">{l.propertyTitle}</p>
              </div>
              <Badge variant={l.leaseDaysLeft <= 45 ? "warning" : "success"}>
                {l.leaseDaysLeft} days left
              </Badge>
            </div>
            <div className="mt-4 grid gap-2 text-xs text-muted sm:grid-cols-4">
              <span>Move-in: {l.moveInDate}</span>
              <span>Deposit: ₹{l.depositAmount}</span>
              <span>Phone: {l.phone}</span>
              <span>Email: {l.email}</span>
            </div>
          </Card>
        ))}
      </div>
    </DashboardShell>
  );
}
