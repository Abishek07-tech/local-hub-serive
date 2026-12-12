"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { Suspense, useEffect, useState } from "react";
import { Card } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { propertyService } from "@/services/propertyService";
import { rentalService } from "@/services/rentalService";
import { ListingItem } from "@/types/property";

function PropertyDetailContent() {
  const params = useParams<{ id: string }>();
  const [listing, setListing] = useState<ListingItem | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [enquiryText, setEnquiryText] = useState("");
  const [enquiryStatus, setEnquiryStatus] = useState<string | null>(null);

  useEffect(() => {
    if (!params?.id) return;
    void (async () => {
      try {
        const data = await propertyService.getPublicListingById(Number(params.id));
        setListing(data);
      } catch (err) {
        setError(err instanceof Error ? err.message : "Listing not found");
      }
    })();
  }, [params?.id]);

  if (error) {
    return (
      <main className="mx-auto max-w-4xl px-4 py-12">
        <Card>
          <p className="text-sm text-danger">{error}</p>
          <Link href="/properties" className="mt-4 inline-block text-sm text-primary hover:underline">
            ← Back to properties
          </Link>
        </Card>
      </main>
    );
  }

  if (!listing) {
    return (
      <main className="mx-auto max-w-4xl px-4 py-12 text-sm text-muted">
        Loading property details...
      </main>
    );
  }

  return (
    <main className="mx-auto max-w-4xl px-4 py-10 sm:px-6 lg:px-8">
      <Link href="/properties" className="text-sm text-primary hover:underline">
        ← Back to properties
      </Link>

      <Card className="mt-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <Badge variant={listing.status === "AVAILABLE" ? "success" : "warning"}>
            {listing.status}
          </Badge>
          <span className="text-sm text-muted">
            {listing.locality}, {listing.city}
          </span>
        </div>

        <h1 className="mt-3 text-2xl font-bold text-foreground">{listing.title}</h1>
        <p className="mt-1 text-sm text-muted">
          {listing.bedrooms} BHK • {listing.propertyType} • {listing.addressLine}
        </p>
        {listing.description && <p className="mt-4 text-sm text-foreground">{listing.description}</p>}

        <div className="mt-6 border-t border-border pt-6">
          <h2 className="text-lg font-semibold text-foreground">Rental Cost Breakdown</h2>
          <dl className="mt-4 space-y-2 text-sm">
            <div className="flex justify-between">
              <dt className="text-muted">Monthly Rent</dt>
              <dd className="font-medium">₹{listing.monthlyRent}</dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-muted">Maintenance</dt>
              <dd className="font-medium">₹{listing.maintenance}</dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-muted">Security Deposit</dt>
              <dd className="font-medium">₹{listing.deposit}</dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-muted">Brokerage</dt>
              <dd className="font-medium">₹{listing.brokerage}</dd>
            </div>
            <div className="flex justify-between border-t border-border pt-2 font-semibold">
              <dt>Estimated Monthly Cost</dt>
              <dd>₹{listing.estimatedMonthlyCost}</dd>
            </div>
            <div className="flex justify-between font-semibold text-primary">
              <dt>Initial Payment</dt>
              <dd>₹{listing.initialPayment}</dd>
            </div>
          </dl>
        </div>

        <div className="mt-6 border-t border-border pt-6">
          <h2 className="text-lg font-semibold text-foreground">Send Enquiry</h2>
          {enquiryStatus && <p className="mt-2 text-sm text-primary">{enquiryStatus}</p>}
          <div className="mt-3 flex gap-3">
            <input
              type="text"
              value={enquiryText}
              onChange={(e) => setEnquiryText(e.target.value)}
              placeholder="Ask about availability or schedule a visit..."
              className="flex-1 rounded-lg border border-border bg-surface px-3.5 py-2 text-sm"
            />
            <Button
              onClick={() => {
                if (!enquiryText.trim()) return;
                void rentalService
                  .submitEnquiry(listing.id, enquiryText)
                  .then(() => {
                    setEnquiryText("");
                    setEnquiryStatus("Enquiry sent with preserved cost snapshot!");
                  })
                  .catch((err) => {
                    setEnquiryStatus(
                      err instanceof Error ? err.message : "Please log in as a Customer to enquire."
                    );
                  });
              }}
            >
              Send Enquiry
            </Button>
          </div>
        </div>
      </Card>
    </main>
  );
}

export default function PropertyDetailPage() {
  return (
    <Suspense
      fallback={
        <main className="mx-auto max-w-4xl px-4 py-12 text-sm text-muted">
          Loading property details...
        </main>
      }
    >
      <PropertyDetailContent />
    </Suspense>
  );
}
