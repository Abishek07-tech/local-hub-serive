"use client";

import { useEffect, useState } from "react";
import { DashboardShell } from "@/components/shared/DashboardShell";
import { Card } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { serviceApi } from "@/services/serviceApi";
import { BookingItem } from "@/types/service";

const PROFESSIONAL_NAV = [
  { label: "Overview", href: "/professional/dashboard" },
  { label: "Profile & Skills", href: "/professional/profile" },
];

export default function ProfessionalDashboardPage() {
  const [bookings, setBookings] = useState<BookingItem[]>([]);

  const reload = async () => {
    try {
      setBookings(await serviceApi.getProfessionalBookings());
    } catch {
      // Handled gracefully
    }
  };

  useEffect(() => {
    let active = true;
    void (async () => {
      try {
        const data = await serviceApi.getProfessionalBookings();
        if (active) setBookings(data);
      } catch {
        // Handled gracefully
      }
    })();
    return () => {
      active = false;
    };
  }, []);

  const handleStatus = async (id: number, status: string) => {
    await serviceApi.updateBookingStatus(id, status);
    await reload();
  };

  return (
    <DashboardShell
      title="Professional Dashboard"
      requiredRole="PROFESSIONAL"
      navItems={PROFESSIONAL_NAV}
    >
      <div className="space-y-4">
        <h2 className="text-lg font-semibold text-foreground">Incoming Booking Requests</h2>
        {bookings.length === 0 ? (
          <Card>
            <p className="text-sm text-muted">No booking requests yet.</p>
          </Card>
        ) : (
          bookings.map((b) => (
            <Card key={b.id}>
              <div className="flex items-center justify-between">
                <h3 className="font-semibold text-foreground">{b.serviceName}</h3>
                <Badge variant={b.status === "ACCEPTED" || b.status === "COMPLETED" ? "success" : "warning"}>
                  {b.status}
                </Badge>
              </div>
              <p className="mt-1 text-xs text-muted">
                Customer: {b.customerName} ({b.customerEmail}) • {b.locality}
              </p>
              <p className="mt-2 text-sm text-foreground">{b.problemDescription}</p>
              <div className="mt-4 flex flex-wrap gap-2">
                <Button size="sm" variant="outline" onClick={() => void handleStatus(b.id, "ACCEPTED")}>
                  Accept
                </Button>
                <Button size="sm" variant="outline" onClick={() => void handleStatus(b.id, "COMPLETED")}>
                  Mark Completed
                </Button>
                <Button size="sm" variant="ghost" onClick={() => void handleStatus(b.id, "REJECTED")}>
                  Reject
                </Button>
              </div>
            </Card>
          ))
        )}
      </div>
    </DashboardShell>
  );
}
