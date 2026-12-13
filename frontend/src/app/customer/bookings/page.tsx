"use client";

import { useEffect, useState } from "react";
import { DashboardShell } from "@/components/shared/DashboardShell";
import { Card } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { serviceApi } from "@/services/serviceApi";
import { BookingItem } from "@/types/service";

const CUSTOMER_NAV = [
  { label: "Overview", href: "/customer/dashboard" },
  { label: "Enquiries", href: "/customer/enquiries" },
  { label: "Bookings", href: "/customer/bookings" },
  { label: "Profile", href: "/customer/profile" },
];

export default function CustomerBookingsPage() {
  const [bookings, setBookings] = useState<BookingItem[]>([]);

  useEffect(() => {
    let active = true;
    void (async () => {
      try {
        const data = await serviceApi.getMyBookings();
        if (active) setBookings(data);
      } catch {
        // Handled gracefully
      }
    })();
    return () => {
      active = false;
    };
  }, []);

  return (
    <DashboardShell title="My Service Bookings" requiredRole="CUSTOMER" navItems={CUSTOMER_NAV}>
      {bookings.length === 0 ? (
        <Card>
          <p className="text-sm text-muted">You have not requested any service bookings yet.</p>
        </Card>
      ) : (
        <div className="space-y-4">
          {bookings.map((b) => (
            <Card key={b.id}>
              <div className="flex items-center justify-between">
                <h2 className="text-lg font-semibold text-foreground">{b.serviceName}</h2>
                <Badge variant={b.status === "ACCEPTED" || b.status === "COMPLETED" ? "success" : "warning"}>
                  {b.status}
                </Badge>
              </div>
              <p className="mt-1 text-xs text-muted">
                Provider: {b.professionalName} • {b.locality}
              </p>
              <p className="mt-2 text-sm text-foreground">{b.problemDescription}</p>
            </Card>
          ))}
        </div>
      )}
    </DashboardShell>
  );
}

