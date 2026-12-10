"use client";

import { DashboardShell } from "@/components/shared/DashboardShell";
import { Card } from "@/components/ui/Card";

const PROFESSIONAL_NAV = [
  { label: "Overview", href: "/professional/dashboard" },
  { label: "Profile & Skills", href: "/professional/profile" },
];

export default function ProfessionalDashboardPage() {
  return (
    <DashboardShell
      title="Professional Dashboard"
      requiredRole="PROFESSIONAL"
      navItems={PROFESSIONAL_NAV}
    >
      <div className="grid gap-4 sm:grid-cols-3">
        <Card>
          <p className="text-sm text-muted">Service Requests</p>
          <p className="mt-1 text-2xl font-bold text-foreground">0</p>
        </Card>
        <Card>
          <p className="text-sm text-muted">Active Jobs</p>
          <p className="mt-1 text-2xl font-bold text-foreground">0</p>
        </Card>
        <Card>
          <p className="text-sm text-muted">Completed Jobs</p>
          <p className="mt-1 text-2xl font-bold text-foreground">0</p>
        </Card>
      </div>
    </DashboardShell>
  );
}

