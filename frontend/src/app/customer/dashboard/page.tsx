"use client";

import { DashboardShell } from "@/components/shared/DashboardShell";
import { Card } from "@/components/ui/Card";

const CUSTOMER_NAV = [
  { label: "Overview", href: "/customer/dashboard" },
  { label: "Enquiries", href: "/customer/enquiries" },
  { label: "Bookings", href: "/customer/bookings" },
  { label: "Profile", href: "/customer/profile" },
];

export default function CustomerDashboardPage() {
  return (
    <DashboardShell title="Customer Dashboard" requiredRole="CUSTOMER" navItems={CUSTOMER_NAV}>
      <div className="grid gap-4 sm:grid-cols-3">
        <Card>
          <p className="text-sm text-muted">Active Enquiries</p>
          <p className="mt-1 text-2xl font-bold text-foreground">0</p>
        </Card>
        <Card>
          <p className="text-sm text-muted">Scheduled Visits</p>
          <p className="mt-1 text-2xl font-bold text-foreground">0</p>
        </Card>
        <Card>
          <p className="text-sm text-muted">Service Bookings</p>
          <p className="mt-1 text-2xl font-bold text-foreground">0</p>
        </Card>
      </div>
    </DashboardShell>
  );
}

