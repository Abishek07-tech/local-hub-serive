"use client";

import { useEffect, useState } from "react";
import { DashboardShell } from "@/components/shared/DashboardShell";
import { Card } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { rentalService } from "@/services/rentalService";
import { EnquiryItem } from "@/types/rental";

const CUSTOMER_NAV = [
  { label: "Overview", href: "/customer/dashboard" },
  { label: "Enquiries", href: "/customer/enquiries" },
  { label: "Bookings", href: "/customer/bookings" },
  { label: "Profile", href: "/customer/profile" },
];

export default function CustomerEnquiriesPage() {
  const [enquiries, setEnquiries] = useState<EnquiryItem[]>([]);

  useEffect(() => {
    let active = true;
    void (async () => {
      try {
        const data = await rentalService.getMyEnquiries();
        if (active) setEnquiries(data);
      } catch {
        // Handled gracefully
      }
    })();
    return () => {
      active = false;
    };
  }, []);

  return (
    <DashboardShell title="My Enquiries" requiredRole="CUSTOMER" navItems={CUSTOMER_NAV}>
      {enquiries.length === 0 ? (
        <Card>
          <p className="text-sm text-muted">You have not submitted any property enquiries yet.</p>
        </Card>
      ) : (
        <div className="space-y-4">
          {enquiries.map((e) => (
            <Card key={e.id}>
              <div className="flex items-center justify-between">
                <h2 className="text-lg font-semibold text-foreground">{e.listingTitle}</h2>
                <Badge variant={e.status === "RESPONDED" ? "success" : "warning"}>{e.status}</Badge>
              </div>
              <p className="mt-1 text-xs text-muted">{e.locality}</p>
              <p className="mt-3 text-sm text-foreground">{e.message}</p>
              {e.snapshotEstimatedMonthlyCost !== null && (
                <p className="mt-3 rounded-lg bg-slate-50 p-3 text-xs text-muted">
                  Preserved Cost Snapshot: Rent ₹{e.snapshotMonthlyRent} • Deposit ₹{e.snapshotDeposit} • Est. Monthly ₹{e.snapshotEstimatedMonthlyCost} • Initial ₹{e.snapshotInitialPayment}
                </p>
              )}
              {e.ownerReply && (
                <div className="mt-3 border-t border-border pt-3 text-sm">
                  <span className="font-semibold text-foreground">Owner Reply: </span>
                  <span className="text-muted">{e.ownerReply}</span>
                </div>
              )}
            </Card>
          ))}
        </div>
      )}
    </DashboardShell>
  );
}

