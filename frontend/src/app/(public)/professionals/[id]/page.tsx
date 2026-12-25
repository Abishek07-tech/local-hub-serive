"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { FormEvent, Suspense, useEffect, useState } from "react";
import { Card } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { CustomerAwareShell } from "@/components/shared/CustomerAwareShell";
import { propertyService } from "@/services/propertyService";
import { serviceApi } from "@/services/serviceApi";
import { LocationItem } from "@/types/property";
import { ProfessionalProfile } from "@/types/service";

function ProfessionalDetailContent() {
  const params = useParams<{ id: string }>();
  const [pro, setPro] = useState<ProfessionalProfile | null>(null);
  const [locations, setLocations] = useState<LocationItem[]>([]);
  const [serviceId, setServiceId] = useState("");
  const [locationId, setLocationId] = useState("");
  const [scheduledAt, setScheduledAt] = useState("");
  const [problemDescription, setProblemDescription] = useState("");
  const [statusMessage, setStatusMessage] = useState<string | null>(null);

  useEffect(() => {
    if (!params?.id) return;
    let active = true;
    void (async () => {
      try {
        const [profile, locs] = await Promise.all([
          serviceApi.getProfessionalById(Number(params.id)),
          propertyService.getLocations(),
        ]);
        if (!active) return;
        setPro(profile);
        setLocations(locs);
        if (profile.services.length > 0) setServiceId(String(profile.services[0].id));
        if (locs.length > 0) setLocationId(String(locs[0].id));
      } catch {
        // Handled gracefully
      }
    })();
    return () => {
      active = false;
    };
  }, [params?.id]);

  const handleBook = async (e: FormEvent) => {
    e.preventDefault();
    if (!pro) return;
    setStatusMessage(null);
    try {
      await serviceApi.createBooking({
        professionalId: pro.id,
        serviceId: Number(serviceId),
        locationId: Number(locationId),
        scheduledAt: new Date(scheduledAt).toISOString(),
        problemDescription,
      });
      setProblemDescription("");
      setStatusMessage("Booking request submitted!");
    } catch (err) {
      setStatusMessage(
        err instanceof Error ? err.message : "Please log in as a Customer to book."
      );
    }
  };

  if (!pro) {
    return (
      <CustomerAwareShell title="Professional Profile">
        <p className="py-8 text-sm text-muted">Loading professional profile...</p>
      </CustomerAwareShell>
    );
  }

  return (
    <CustomerAwareShell title={pro.businessName || pro.fullName}>
      <div className="mx-auto max-w-4xl">
      <Link href="/services" className="text-sm text-primary hover:underline">
        ← Back to professionals
      </Link>

      <Card className="mt-4">
        <div className="flex items-center justify-between">
          <Badge variant="primary">{pro.business ? "Business" : "Independent"}</Badge>
          <span className="text-sm text-muted">{pro.experienceYears} years experience</span>
        </div>
        <h1 className="mt-3 text-2xl font-bold text-foreground">
          {pro.businessName || pro.fullName}
        </h1>
        {pro.bio && <p className="mt-2 text-sm text-muted">{pro.bio}</p>}

        <div className="mt-4 flex flex-wrap gap-2">
          {pro.serviceAreas.map((a) => (
            <Badge key={a.id} variant="default">
              {a.locality}
            </Badge>
          ))}
        </div>

        <div className="mt-6 border-t border-border pt-6">
          <h2 className="text-lg font-semibold text-foreground">Request Service Booking</h2>
          {statusMessage && <p className="mt-2 text-sm text-primary">{statusMessage}</p>}
          <form onSubmit={(e) => void handleBook(e)} className="mt-4 grid gap-4 sm:grid-cols-2">
            <select
              value={serviceId}
              onChange={(e) => setServiceId(e.target.value)}
              className="rounded-lg border border-border bg-surface px-3.5 py-2.5 text-sm"
            >
              {pro.services.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.name}
                </option>
              ))}
            </select>
            <select
              value={locationId}
              onChange={(e) => setLocationId(e.target.value)}
              className="rounded-lg border border-border bg-surface px-3.5 py-2.5 text-sm"
            >
              {locations.map((l) => (
                <option key={l.id} value={l.id}>
                  {l.locality}
                </option>
              ))}
            </select>
            <Input
              label="Preferred Date & Time"
              type="datetime-local"
              required
              value={scheduledAt}
              onChange={(e) => setScheduledAt(e.target.value)}
            />
            <Input
              label="Problem Description"
              required
              value={problemDescription}
              onChange={(e) => setProblemDescription(e.target.value)}
              placeholder="Describe the issue..."
            />
            <div className="sm:col-span-2">
              <Button type="submit" disabled={!serviceId}>
                Submit Booking Request
              </Button>
            </div>
          </form>
        </div>
      </Card>
      </div>
    </CustomerAwareShell>
  );
}

export default function ProfessionalDetailPage() {
  return (
    <Suspense
      fallback={
        <main className="mx-auto max-w-4xl px-4 py-12 text-sm text-muted">
          Loading professional profile...
        </main>
      }
    >
      <ProfessionalDetailContent />
    </Suspense>
  );
}

