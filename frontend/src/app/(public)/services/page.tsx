"use client";

import Link from "next/link";
import { FormEvent, useEffect, useState } from "react";
import { Card } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { CustomerAwareShell } from "@/components/shared/CustomerAwareShell";
import { propertyService } from "@/services/propertyService";
import { serviceApi } from "@/services/serviceApi";
import { LocationItem } from "@/types/property";
import { ProfessionalProfile, ServiceItem } from "@/types/service";

export default function ServicesDiscoveryPage() {
  const [professionals, setProfessionals] = useState<ProfessionalProfile[]>([]);
  const [services, setServices] = useState<ServiceItem[]>([]);
  const [locations, setLocations] = useState<LocationItem[]>([]);
  const [serviceId, setServiceId] = useState("");
  const [locationId, setLocationId] = useState("");
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    let active = true;
    void (async () => {
      try {
        const [srv, locs, pros] = await Promise.all([
          serviceApi.getServices(),
          propertyService.getLocations(),
          serviceApi.searchProfessionals({}),
        ]);
        if (!active) return;
        setServices(srv);
        setLocations(locs);
        setProfessionals(pros);
      } catch {
        // Handled gracefully
      } finally {
        if (active) setIsLoading(false);
      }
    })();
    return () => {
      active = false;
    };
  }, []);

  const handleSearch = async (e: FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    try {
      const data = await serviceApi.searchProfessionals({ serviceId, locationId });
      setProfessionals(data);
    } catch {
      setProfessionals([]);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <CustomerAwareShell title="Find a Professional">
      <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8">
      <div className="mb-8">
        <p className="text-sm text-muted">
          Discover trusted electricians, plumbers, carpenters, and technicians in Coimbatore.
        </p>
      </div>

      <Card className="mb-8">
        <form onSubmit={(e) => void handleSearch(e)} className="grid gap-4 sm:grid-cols-3">
          <select
            value={serviceId}
            onChange={(e) => setServiceId(e.target.value)}
            className="w-full rounded-lg border border-border bg-surface px-3.5 py-2.5 text-sm"
          >
            <option value="">All Services</option>
            {services.map((s) => (
              <option key={s.id} value={s.id}>
                {s.name} ({s.category.name})
              </option>
            ))}
          </select>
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
          <Button type="submit" className="w-full">
            Search Professionals
          </Button>
        </form>
      </Card>

      {isLoading ? (
        <p className="text-sm text-muted">Loading professionals...</p>
      ) : professionals.length === 0 ? (
        <Card>
          <p className="text-sm text-muted">No professionals match your selected filters yet.</p>
        </Card>
      ) : (
        <div className="grid gap-6 md:grid-cols-3">
          {professionals.map((pro) => (
            <Card key={pro.id} className="flex flex-col justify-between">
              <div>
                <div className="flex items-center justify-between">
                  <Badge variant="primary">
                    {pro.business ? "Business" : "Independent"}
                  </Badge>
                  <span className="text-xs text-muted">{pro.experienceYears} yrs exp</span>
                </div>
                <h2 className="mt-3 text-lg font-semibold text-foreground">
                  {pro.businessName || pro.fullName}
                </h2>
                {pro.bio && <p className="mt-2 text-sm text-muted line-clamp-2">{pro.bio}</p>}
                <div className="mt-3 flex flex-wrap gap-1">
                  {pro.services.map((s) => (
                    <Badge key={s.id} variant="default">
                      {s.name}
                    </Badge>
                  ))}
                </div>
              </div>
              <div className="mt-6">
                <Link href={`/professionals/${pro.id}`}>
                  <Button variant="outline" className="w-full">
                    View Profile &amp; Book
                  </Button>
                </Link>
              </div>
            </Card>
          ))}
        </div>
      )}
      </div>
    </CustomerAwareShell>
  );
}

