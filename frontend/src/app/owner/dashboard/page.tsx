"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { DashboardShell } from "@/components/shared/DashboardShell";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { propertyService } from "@/services/propertyService";
import { rentalService } from "@/services/rentalService";

const OWNER_NAV = [
  { label: "Overview", href: "/owner/dashboard" },
  { label: "Properties", href: "/owner/properties" },
  { label: "Listings", href: "/owner/listings" },
  { label: "Rental Costs", href: "/owner/rental-costs" },
  { label: "Enquiries", href: "/owner/enquiries" },
  { label: "Home Passport", href: "/owner/passport" },
];

export default function OwnerDashboardPage() {
  const [propertyCount, setPropertyCount] = useState(0);
  const [activeListingCount, setActiveListingCount] = useState(0);
  const [pendingEnquiryCount, setPendingEnquiryCount] = useState(0);

  useEffect(() => {
    let active = true;
    void (async () => {
      try {
        const [props, listings, enquiries] = await Promise.all([
          propertyService.getMyProperties(),
          propertyService.getMyListings(),
          rentalService.getOwnerEnquiries(),
        ]);
        if (!active) return;
        setPropertyCount(props.length);
        setActiveListingCount(listings.filter((l) => l.status === "AVAILABLE").length);
        setPendingEnquiryCount(enquiries.filter((e) => e.status === "PENDING").length);
      } catch {
        // Handled gracefully
      }
    })();
    return () => {
      active = false;
    };
  }, []);

  return (
    <DashboardShell title="Owner Dashboard" requiredRole="OWNER" navItems={OWNER_NAV}>
      <div className="grid gap-4 sm:grid-cols-3">
        <Card>
          <p className="text-sm text-muted">Total Properties</p>
          <p className="mt-1 text-3xl font-bold text-foreground">{propertyCount}</p>
        </Card>
        <Card>
          <p className="text-sm text-muted">Active Listings</p>
          <p className="mt-1 text-3xl font-bold text-primary">{activeListingCount}</p>
        </Card>
        <Card>
          <p className="text-sm text-muted">Pending Enquiries</p>
          <p className="mt-1 text-3xl font-bold text-warning">{pendingEnquiryCount}</p>
        </Card>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        <Card className="flex flex-col justify-between">
          <div>
            <h2 className="text-base font-semibold text-foreground">My Properties</h2>
            <p className="mt-1 text-sm text-muted">
              Add physical homes in Coimbatore and manage property details.
            </p>
          </div>
          <Link href="/owner/properties" className="mt-4">
            <Button variant="outline" size="sm" className="w-full">
              Manage Properties
            </Button>
          </Link>
        </Card>

        <Card className="flex flex-col justify-between">
          <div>
            <h2 className="text-base font-semibold text-foreground">My Listings</h2>
            <p className="mt-1 text-sm text-muted">
              Publish listings and update availability status.
            </p>
          </div>
          <Link href="/owner/listings" className="mt-4">
            <Button variant="outline" size="sm" className="w-full">
              Manage Listings
            </Button>
          </Link>
        </Card>

        <Card className="flex flex-col justify-between">
          <div>
            <h2 className="text-base font-semibold text-foreground">Rental Costs</h2>
            <p className="mt-1 text-sm text-muted">
              Edit rent, deposit, custom items, and view version history.
            </p>
          </div>
          <Link href="/owner/rental-costs" className="mt-4">
            <Button variant="outline" size="sm" className="w-full">
              Open Cost Editor
            </Button>
          </Link>
        </Card>

        <Card className="flex flex-col justify-between">
          <div>
            <h2 className="text-base font-semibold text-foreground">Property Enquiries</h2>
            <p className="mt-1 text-sm text-muted">
              Review tenant enquiries and send replies.
            </p>
          </div>
          <Link href="/owner/enquiries" className="mt-4">
            <Button variant="outline" size="sm" className="w-full">
              View Enquiries
            </Button>
          </Link>
        </Card>

        <Card className="flex flex-col justify-between">
          <div>
            <h2 className="text-base font-semibold text-foreground">Digital Home Passport</h2>
            <p className="mt-1 text-sm text-muted">
              Track maintenance records, warranties, and property documents.
            </p>
          </div>
          <Link href="/owner/passport" className="mt-4">
            <Button variant="outline" size="sm" className="w-full">
              Open Home Passport
            </Button>
          </Link>
        </Card>
      </div>
    </DashboardShell>
  );
}
