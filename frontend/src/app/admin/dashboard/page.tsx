"use client";

import { DashboardShell } from "@/components/shared/DashboardShell";
import { Card } from "@/components/ui/Card";

const ADMIN_NAV = [{ label: "Overview", href: "/admin/dashboard" }];

export default function AdminDashboardPage() {
  return (
    <DashboardShell title="Admin Dashboard" requiredRole="ADMIN" navItems={ADMIN_NAV}>
      <div className="grid gap-4 sm:grid-cols-3">
        <Card>
          <p className="text-sm text-muted">Pending Approvals</p>
          <p className="mt-1 text-2xl font-bold text-foreground">0</p>
        </Card>
        <Card>
          <p className="text-sm text-muted">Flagged Listings</p>
          <p className="mt-1 text-2xl font-bold text-foreground">0</p>
        </Card>
        <Card>
          <p className="text-sm text-muted">Audit Events</p>
          <p className="mt-1 text-2xl font-bold text-foreground">0</p>
        </Card>
      </div>
    </DashboardShell>
  );
}

