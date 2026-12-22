"use client";

import Link from "next/link";
import { FormEvent, useEffect, useState } from "react";
import { DashboardShell } from "@/components/shared/DashboardShell";
import { Card } from "@/components/ui/Card";
import { Input } from "@/components/ui/Input";
import { Button } from "@/components/ui/Button";
import { Badge } from "@/components/ui/Badge";
import { propertyService } from "@/services/propertyService";
import { rentalService } from "@/services/rentalService";
import { ListingItem, PropertyItem } from "@/types/property";

const OWNER_NAV = [
  { label: "Overview", href: "/owner/dashboard" },
  { label: "Properties", href: "/owner/properties" },
  { label: "Listings", href: "/owner/listings" },
  { label: "Rental Costs", href: "/owner/rental-costs" },
  { label: "Enquiries", href: "/owner/enquiries" },
  { label: "Home Passport", href: "/owner/passport" },
];

export default function OwnerListingsPage() {
  const [properties, setProperties] = useState<PropertyItem[]>([]);
  const [listings, setListings] = useState<ListingItem[]>([]);
  const [enquiryCounts, setEnquiryCounts] = useState<Record<number, number>>({});
  const [propertyId, setPropertyId] = useState("");
  const [monthlyRent, setMonthlyRent] = useState("14000");
  const [maintenance, setMaintenance] = useState("1000");
  const [deposit, setDeposit] = useState("50000");
  const [brokerage, setBrokerage] = useState("0");
  const [message, setMessage] = useState<string | null>(null);

  const loadData = async () => {
    try {
      const [propsData, listData] = await Promise.all([
        propertyService.getMyProperties(),
        propertyService.getMyListings(),
      ]);
      setProperties(propsData);
      setListings(listData);
      if (propsData.length > 0 && !propertyId) {
        setPropertyId(String(propsData[0].id));
      }
    } catch {
      // Handled gracefully
    }
  };

  useEffect(() => {
    let active = true;
    void (async () => {
      try {
        const [propsData, listData, enquiriesData] = await Promise.all([
          propertyService.getMyProperties(),
          propertyService.getMyListings(),
          rentalService.getOwnerEnquiries(),
        ]);
        if (!active) return;
        setProperties(propsData);
        setListings(listData);
        const counts: Record<number, number> = {};
        for (const enq of enquiriesData) {
          counts[enq.listingId] = (counts[enq.listingId] ?? 0) + 1;
        }
        setEnquiryCounts(counts);
        if (propsData.length > 0) {
          setPropertyId(String(propsData[0].id));
        }
      } catch {
        // Handled gracefully
      }
    })();
    return () => {
      active = false;
    };
  }, []);

  const handlePublish = async (e: FormEvent) => {
    e.preventDefault();
    setMessage(null);
    try {
      await propertyService.createListing({
        propertyId: Number(propertyId),
        monthlyRent: Number(monthlyRent),
        maintenance: Number(maintenance),
        deposit: Number(deposit),
        brokerage: Number(brokerage),
        publishNow: true,
      });
      setMessage("Listing published!");
      await loadData();
    } catch (err) {
      setMessage(err instanceof Error ? err.message : "Failed to publish listing");
    }
  };

  const handleStatusChange = async (id: number, status: string) => {
    await propertyService.updateListingStatus(id, status);
    await loadData();
  };

  return (
    <DashboardShell title="My Listings" requiredRole="OWNER" navItems={OWNER_NAV}>
      <Card>
        <h2 className="text-lg font-semibold text-foreground">Publish Property Listing</h2>
        {message && <p className="mt-2 text-sm text-primary">{message}</p>}
        <form onSubmit={handlePublish} className="mt-4 grid gap-4 sm:grid-cols-2">
          <div className="space-y-1.5 sm:col-span-2">
            <label className="block text-sm font-medium text-foreground">Select Property</label>
            {properties.length === 0 ? (
              <p className="rounded-lg border border-border bg-slate-50 px-3.5 py-2.5 text-sm text-muted">
                No properties found.{" "}
                <Link href="/owner/properties" className="font-medium text-primary hover:underline">
                  Add a property first
                </Link>
                .
              </p>
            ) : (
              <select
                value={propertyId}
                onChange={(e) => setPropertyId(e.target.value)}
                className="w-full rounded-lg border border-border bg-surface px-3.5 py-2.5 text-sm"
              >
                {properties.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.title} ({p.locality})
                  </option>
                ))}
              </select>
            )}
          </div>
          <Input label="Monthly Rent (₹)" type="number" required value={monthlyRent} onChange={(e) => setMonthlyRent(e.target.value)} />
          <Input label="Maintenance (₹)" type="number" required value={maintenance} onChange={(e) => setMaintenance(e.target.value)} />
          <Input label="Security Deposit (₹)" type="number" required value={deposit} onChange={(e) => setDeposit(e.target.value)} />
          <Input label="Brokerage (₹)" type="number" required value={brokerage} onChange={(e) => setBrokerage(e.target.value)} />
          <div className="sm:col-span-2">
            <Button type="submit" disabled={!propertyId}>
              Publish Listing
            </Button>
          </div>
        </form>
      </Card>

      {listings.length === 0 ? (
        <Card>
          <p className="text-sm text-muted">
            No listings published yet. Select a property above and click Publish Listing.
          </p>
        </Card>
      ) : (
      <div className="grid gap-4 md:grid-cols-2">
        {listings.map((l) => (
          <Card key={l.id}>
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <Badge variant={l.status === "AVAILABLE" ? "success" : "warning"}>{l.status}</Badge>
                <Badge variant="primary">{enquiryCounts[l.id] ?? 0} Enquiries</Badge>
              </div>
              <span className="text-xs text-muted">{l.locality}</span>
            </div>
            <h3 className="mt-2 text-lg font-semibold text-foreground">{l.title}</h3>
            <p className="mt-1 text-sm text-muted">
              ₹{l.monthlyRent}/mo • Deposit ₹{l.deposit}
            </p>
            {l.lastConfirmedAt && (
              <p className="mt-1 text-xs text-muted">
                Last confirmed: {new Date(l.lastConfirmedAt).toLocaleDateString()}
              </p>
            )}
            <div className="mt-4 flex flex-wrap gap-2">
              <Button size="sm" variant="outline" onClick={() => void handleStatusChange(l.id, "AVAILABLE")}>
                {l.status === "AVAILABLE" ? "Reconfirm Availability" : "Mark Available"}
              </Button>
              <Button size="sm" variant="outline" onClick={() => void handleStatusChange(l.id, "RENTED")}>
                Mark Rented
              </Button>
              <Button size="sm" variant="ghost" onClick={() => void handleStatusChange(l.id, "UNAVAILABLE")}>
                Hide
              </Button>
              <Link href={`/properties/${l.id}`}>
                <Button size="sm" variant="ghost">
                  View Public Listing
                </Button>
              </Link>
            </div>
          </Card>
        ))}
      </div>
      )}
    </DashboardShell>
  );
}
