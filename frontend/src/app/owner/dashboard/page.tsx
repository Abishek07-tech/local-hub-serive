"use client";

import { DashboardShell } from "@/components/shared/DashboardShell";
import { Card } from "@/components/ui/Card";

const OWNER_NAV = [
  { label: "Overview", href: "/owner/dashboard" },
  { label: "Properties", href: "/owner/properties" },
  { label: "Listings", href: "/owner/listings" },
  { label: "Rental Costs", href: "/owner/rental-costs" },
  { label: "Enquiries", href: "/owner/enquiries" },
];

export default function OwnerDashboardPage() {
  return (
    <DashboardShell title="Owner Dashboard" requiredRole="OWNER" navItems={OWNER_NAV}>
      <div className="grid gap-4 sm:grid-cols-3">
        <Card>
          <p className="text-sm text-muted">Properties</p>
          <p className="mt-1 text-2xl font-bold text-foreground">0</p>
        </Card>
        <Card>
          <p className="text-sm text-muted">Active Listings</p>
          <p className="mt-1 text-2xl font-bold text-foreground">0</p>
        </Card>
        <Card>
          <p className="text-sm text-muted">Pending Enquiries</p>
          <p className="mt-1 text-2xl font-bold text-foreground">0</p>
        </Card>
      </div>
    </DashboardShell>
  );
}

