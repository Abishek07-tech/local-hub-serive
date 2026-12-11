"use client";

import Link from "next/link";
import { FormEvent, useEffect, useState } from "react";
import { Card } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { Input } from "@/components/ui/Input";
import { Button } from "@/components/ui/Button";
import { propertyService } from "@/services/propertyService";
import { ListingItem, LocationItem } from "@/types/property";

export default function PropertiesPage() {
  const [listings, setListings] = useState<ListingItem[]>([]);
  const [locations, setLocations] = useState<LocationItem[]>([]);
  const [locationId, setLocationId] = useState("");
  const [maxRent, setMaxRent] = useState("");
  const [bedrooms, setBedrooms] = useState("");
  const [isLoading, setIsLoading] = useState(true);

  const loadListings = async (filters = { locationId, maxRent, bedrooms }) => {
    setIsLoading(true);
    try {
      const data = await propertyService.searchPublicListings(filters);
      setListings(data);
    } catch {
      setListings([]);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    void (async () => {
      try {
        const [locs, initialListings] = await Promise.all([
          propertyService.getLocations(),
          propertyService.searchPublicListings({}),
        ]);
        setLocations(locs);
        setListings(initialListings);
      } catch {
        // Backend may be offline during static preview
      } finally {
        setIsLoading(false);
      }
    })();
  }, []);

  const handleSearch = (e: FormEvent) => {
    e.preventDefault();
    void loadListings({ locationId, maxRent, bedrooms });
  };

  return (
    <main className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-foreground">Discover Properties</h1>
        <p className="mt-1 text-sm text-muted">
          Explore rental homes in Coimbatore with transparent upfront cost breakdowns.
        </p>
      </div>

      <Card className="mb-8">
        <form onSubmit={handleSearch} className="grid gap-4 sm:grid-cols-4">
          <select
            value={locationId}
            onChange={(e) => setLocationId(e.target.value)}
            className="w-full rounded-lg border border-border bg-surface px-3.5 py-2.5 text-sm"
          >
            <option value="">All Coimbatore Localities</option>
            {locations.map((loc) => (
              <option key={loc.id} value={loc.id}>
                {loc.locality}
              </option>
            ))}
          </select>
          <Input
            placeholder="Max Monthly Rent (₹)"
            type="number"
            value={maxRent}
            onChange={(e) => setMaxRent(e.target.value)}
          />
          <Input
            placeholder="Bedrooms (e.g. 2)"
            type="number"
            min={0}
            value={bedrooms}
            onChange={(e) => setBedrooms(e.target.value)}
          />
          <Button type="submit" className="w-full">
            Search Properties
          </Button>
        </form>
      </Card>

      {isLoading ? (
        <p className="text-sm text-muted">Loading available properties...</p>
      ) : listings.length === 0 ? (
        <Card>
          <p className="text-sm text-muted">
            No available listings match your filters right now.
          </p>
        </Card>
      ) : (
        <div className="grid gap-6 md:grid-cols-3">
          {listings.map((l) => (
            <Card key={l.id} className="flex flex-col justify-between">
              <div>
                <div className="flex items-center justify-between">
                  <Badge variant="success">{l.status}</Badge>
                  <span className="text-xs text-muted">{l.locality}, {l.city}</span>
                </div>
                <h2 className="mt-3 text-lg font-semibold text-foreground">{l.title}</h2>
                <p className="mt-1 text-xs text-muted">
                  {l.bedrooms} BHK • {l.propertyType}
                </p>
                <dl className="mt-4 space-y-1 text-sm">
                  <div className="flex justify-between">
                    <dt className="text-muted">Monthly Rent</dt>
                    <dd className="font-medium text-foreground">₹{l.monthlyRent}</dd>
                  </div>
                  <div className="flex justify-between">
                    <dt className="text-muted">Maintenance</dt>
                    <dd className="font-medium text-foreground">₹{l.maintenance}</dd>
                  </div>
                  <div className="flex justify-between">
                    <dt className="text-muted">Security Deposit</dt>
                    <dd className="font-medium text-foreground">₹{l.deposit}</dd>
                  </div>
                </dl>
              </div>
              <div className="mt-6">
                <Link href={`/properties/${l.id}`}>
                  <Button variant="outline" className="w-full">
                    View Cost Breakdown
                  </Button>
                </Link>
              </div>
            </Card>
          ))}
        </div>
      )}
    </main>
  );
}
