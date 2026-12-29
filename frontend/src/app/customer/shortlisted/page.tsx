"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { DashboardShell } from "@/components/shared/DashboardShell";
import { Card } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { CUSTOMER_NAV } from "@/data/customerNav";
import { engagementApi } from "@/services/engagementApi";
import {
  MOCK_HOMES,
  formatINR,
  getShortlistedIds,
  toggleShortlistId,
} from "@/data/mockHomes";

interface ShortlistViewItem {
  listingId: number;
  title: string;
  locality: string;
  bedrooms: number;
  furnishing: string;
  listingPurpose: "RENT" | "SALE";
  monthlyRent: number;
  deposit: number;
  maintenance: number;
  carpetAreaSqFt?: number;
  builtUpAreaSqFt?: number;
  parkingTwoWheeler?: number;
  parkingFourWheeler?: number;
}

export default function CustomerShortlistedPage() {
  const [items, setItems] = useState<ShortlistViewItem[]>([]);
  const [compareIds, setCompareIds] = useState<number[]>([]);
  const [showCompare, setShowCompare] = useState(false);

  useEffect(() => {
    let active = true;
    void (async () => {
      try {
        const apiItems = await engagementApi.getShortlists();
        if (!active) return;
        setItems(
          apiItems.map((i) => ({
            listingId: i.listingId,
            title: i.title,
            locality: i.locality,
            bedrooms: i.bedrooms,
            furnishing: "Semi-Furnished",
            listingPurpose: "RENT",
            monthlyRent: i.monthlyRent,
            deposit: i.deposit,
            maintenance: i.maintenance,
          }))
        );
      } catch {
        if (!active) return;
        const saved = getShortlistedIds();
        setItems(
          MOCK_HOMES.filter((h) => saved.includes(h.id)).map((h) => ({
            listingId: h.id,
            title: h.title,
            locality: h.locality,
            bedrooms: h.bedrooms,
            furnishing: h.furnishing,
            listingPurpose: h.listingPurpose,
            monthlyRent: h.monthlyRent,
            deposit: h.deposit,
            maintenance: h.maintenance,
            carpetAreaSqFt: h.carpetAreaSqFt,
            builtUpAreaSqFt: h.builtUpAreaSqFt,
            parkingTwoWheeler: h.parkingTwoWheeler,
            parkingFourWheeler: h.parkingFourWheeler,
          }))
        );
      }
    })();
    return () => {
      active = false;
    };
  }, []);

  const compareHomes = useMemo(
    () => items.filter((h) => compareIds.includes(h.listingId)),
    [items, compareIds]
  );

  const handleRemove = async (listingId: number) => {
    setItems((prev) => prev.filter((item) => item.listingId !== listingId));
    setCompareIds((prev) => prev.filter((item) => item !== listingId));
    toggleShortlistId(listingId);
    try {
      await engagementApi.removeShortlist(listingId);
    } catch {
      // Local fallback already updated
    }
  };

  const handleToggleCompare = (id: number) => {
    setCompareIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : prev.length < 3 ? [...prev, id] : prev
    );
  };

  return (
    <DashboardShell title="Shortlisted (Saved) Homes" requiredRole="CUSTOMER" navItems={CUSTOMER_NAV}>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-sm text-muted">
          Save homes you like and select 2–3 properties to compare side-by-side.
        </p>
        <div className="flex gap-2">
          <Button
            size="sm"
            disabled={compareIds.length < 2}
            onClick={() => setShowCompare(true)}
          >
            Compare Selected ({compareIds.length})
          </Button>
          <Link href="/properties">
            <Button variant="outline" size="sm">
              Explore More Homes
            </Button>
          </Link>
        </div>
      </div>

      {items.length === 0 ? (
        <Card>
          <p className="text-sm text-muted">
            You have not shortlisted any homes yet. Click the heart icon on any home to save it here.
          </p>
          <Link href="/properties" className="mt-4 inline-block">
            <Button size="sm">Browse Available Homes</Button>
          </Link>
        </Card>
      ) : (
        <div className="grid gap-5 md:grid-cols-2">
          {items.map((h) => {
            const isCompared = compareIds.includes(h.listingId);
            return (
              <Card key={h.listingId} className="flex flex-col justify-between">
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <Badge variant="success">Zero Brokerage</Badge>
                    <button
                      type="button"
                      onClick={() => void handleRemove(h.listingId)}
                      className="cursor-pointer text-xs font-medium text-red-600 hover:underline"
                    >
                      Remove
                    </button>
                  </div>
                  <h2 className="mt-2 text-lg font-semibold text-foreground">{h.title}</h2>
                  <p className="text-xs text-muted">
                    {h.locality} • {h.bedrooms} BHK • {h.furnishing}
                  </p>
                  <dl className="mt-3 space-y-1 rounded-lg bg-slate-50 p-3 text-xs">
                    <div className="flex justify-between">
                      <dt className="text-muted">Price</dt>
                      <dd className="font-semibold text-primary">
                        {formatINR(h.monthlyRent)} {h.listingPurpose === "RENT" ? "/mo" : "(Sale)"}
                      </dd>
                    </div>
                    <div className="flex justify-between">
                      <dt className="text-muted">Deposit</dt>
                      <dd className="font-medium text-foreground">{formatINR(h.deposit)}</dd>
                    </div>
                    <div className="flex justify-between">
                      <dt className="text-muted">Maintenance</dt>
                      <dd className="font-medium text-foreground">{formatINR(h.maintenance)}/mo</dd>
                    </div>
                  </dl>
                </div>
                <div className="mt-4 flex gap-2">
                  <Link href={`/properties/${h.listingId}`} className="flex-1">
                    <Button size="sm" className="w-full">
                      View Details
                    </Button>
                  </Link>
                  <Button
                    size="sm"
                    variant={isCompared ? "primary" : "outline"}
                    onClick={() => handleToggleCompare(h.listingId)}
                  >
                    {isCompared ? "Selected" : "Compare"}
                  </Button>
                </div>
              </Card>
            );
          })}
        </div>
      )}

      {showCompare && compareHomes.length >= 2 && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4">
          <div className="max-h-[90vh] w-full max-w-4xl overflow-auto rounded-2xl border border-border bg-surface p-6 shadow-2xl">
            <div className="flex items-center justify-between border-b border-border pb-3">
              <h2 className="text-lg font-bold text-foreground">Side-by-Side Comparison</h2>
              <button
                type="button"
                onClick={() => setShowCompare(false)}
                className="cursor-pointer text-sm text-muted hover:text-foreground"
              >
                Close
              </button>
            </div>
            <table className="mt-4 w-full text-left text-sm">
              <thead>
                <tr className="border-b border-border">
                  <th className="py-2 pr-4 text-muted">Feature</th>
                  {compareHomes.map((h) => (
                    <th key={h.listingId} className="px-3 py-2 font-semibold text-foreground">{h.title}</th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                <tr>
                  <td className="py-2 pr-4 text-muted">Rent / Price</td>
                  {compareHomes.map((h) => (
                    <td key={h.listingId} className="px-3 py-2 font-semibold text-primary">
                      {formatINR(h.monthlyRent)} {h.listingPurpose === "RENT" ? "/mo" : ""}
                    </td>
                  ))}
                </tr>
                <tr>
                  <td className="py-2 pr-4 text-muted">Deposit</td>
                  {compareHomes.map((h) => (
                    <td key={h.listingId} className="px-3 py-2">{formatINR(h.deposit)}</td>
                  ))}
                </tr>
                <tr>
                  <td className="py-2 pr-4 text-muted">Maintenance</td>
                  {compareHomes.map((h) => (
                    <td key={h.listingId} className="px-3 py-2">{formatINR(h.maintenance)}/mo</td>
                  ))}
                </tr>
                <tr>
                  <td className="py-2 pr-4 text-muted">Area (Carpet / Built-up)</td>
                  {compareHomes.map((h) => (
                    <td key={h.listingId} className="px-3 py-2">
                      {h.carpetAreaSqFt && h.builtUpAreaSqFt
                        ? `${h.carpetAreaSqFt} / ${h.builtUpAreaSqFt} sq.ft.`
                        : "Listed on detail page"}
                    </td>
                  ))}
                </tr>
                <tr>
                  <td className="py-2 pr-4 text-muted">Furnishing</td>
                  {compareHomes.map((h) => (
                    <td key={h.listingId} className="px-3 py-2">{h.furnishing}</td>
                  ))}
                </tr>
                <tr>
                  <td className="py-2 pr-4 text-muted">Parking</td>
                  {compareHomes.map((h) => (
                    <td key={h.listingId} className="px-3 py-2">
                      {h.parkingTwoWheeler !== undefined
                        ? `2W: ${h.parkingTwoWheeler} • 4W: ${h.parkingFourWheeler}`
                        : "Listed on detail page"}
                    </td>
                  ))}
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      )}
    </DashboardShell>
  );
}
