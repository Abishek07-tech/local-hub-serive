"use client";

import { ReactNode } from "react";
import { useAuth } from "@/providers/AuthProvider";
import { DashboardShell } from "@/components/shared/DashboardShell";
import { CUSTOMER_NAV } from "@/data/customerNav";

interface CustomerAwareShellProps {
  title: string;
  children: ReactNode;
}

export function CustomerAwareShell({ title, children }: CustomerAwareShellProps) {
  const { user } = useAuth();

  if (user) {
    return (
      <DashboardShell title={title} requiredRole="CUSTOMER" navItems={CUSTOMER_NAV}>
        {children}
      </DashboardShell>
    );
  }

  return <>{children}</>;
}

