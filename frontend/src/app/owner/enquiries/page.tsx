"use client";

import { useEffect, useState } from "react";
import { DashboardShell } from "@/components/shared/DashboardShell";
import { Card } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { Input } from "@/components/ui/Input";
import { Button } from "@/components/ui/Button";
import { rentalService } from "@/services/rentalService";
import { EnquiryItem } from "@/types/rental";

const OWNER_NAV = [
  { label: "Overview", href: "/owner/dashboard" },
  { label: "Properties", href: "/owner/properties" },
  { label: "Listings", href: "/owner/listings" },
  { label: "Rental Costs", href: "/owner/rental-costs" },
  { label: "Enquiries", href: "/owner/enquiries" },
];

export default function OwnerEnquiriesPage() {
  const [enquiries, setEnquiries] = useState<EnquiryItem[]>([]);
  const [replies, setReplies] = useState<Record<number, string>>({});

  const loadEnquiries = async () => {
    try {
      const data = await rentalService.getOwnerEnquiries();
      setEnquiries(data);
    } catch {
      // Handled gracefully
    }
  };

  useEffect(() => {
    let active = true;
    void (async () => {
      try {
        const data = await rentalService.getOwnerEnquiries();
        if (active) setEnquiries(data);
      } catch {
        // Handled gracefully
      }
    })();
    return () => {
      active = false;
    };
  }, []);

  const handleReply = async (id: number) => {
    const text = replies[id];
    if (!text?.trim()) return;
    await rentalService.replyToEnquiry(id, text);
    await loadEnquiries();
  };

  return (
    <DashboardShell title="Property Enquiries" requiredRole="OWNER" navItems={OWNER_NAV}>
      {enquiries.length === 0 ? (
        <Card>
          <p className="text-sm text-muted">No enquiries received yet.</p>
        </Card>
      ) : (
        <div className="space-y-4">
          {enquiries.map((e) => (
            <Card key={e.id}>
              <div className="flex items-center justify-between">
                <h2 className="text-lg font-semibold text-foreground">{e.listingTitle}</h2>
                <Badge variant={e.status === "RESPONDED" ? "success" : "warning"}>{e.status}</Badge>
              </div>
              <p className="mt-1 text-xs text-muted">
                From: {e.customerName} ({e.customerEmail})
              </p>
              <p className="mt-3 text-sm text-foreground">{e.message}</p>
              {e.ownerReply ? (
                <p className="mt-3 text-sm text-muted">
                  <span className="font-semibold text-foreground">Your Reply:</span> {e.ownerReply}
                </p>
              ) : (
                <div className="mt-4 flex gap-2">
                  <Input
                    placeholder="Write a reply..."
                    value={replies[e.id] ?? ""}
                    onChange={(ev) => setReplies((prev) => ({ ...prev, [e.id]: ev.target.value }))}
                  />
                  <Button size="sm" onClick={() => void handleReply(e.id)}>
                    Send Reply
                  </Button>
                </div>
              )}
            </Card>
          ))}
        </div>
      )}
    </DashboardShell>
  );
}

