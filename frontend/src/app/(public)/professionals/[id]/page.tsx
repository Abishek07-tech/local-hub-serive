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
import { formatINR, proStore } from "@/data/professionalMock";
import { BookingRequest, ProfessionalProfile as LiveProProfile } from "@/types/professional";

function ProfessionalDetailContent() {
  const params = useParams<{ id: string }>();
  const [pro, setPro] = useState<ProfessionalProfile | null>(null);
  const [livePro, setLivePro] = useState<LiveProProfile | null>(null);
  const [locations, setLocations] = useState<LocationItem[]>([]);
  const [serviceId, setServiceId] = useState("");
  const [selectedServiceName, setSelectedServiceName] = useState("");
  const [locationId, setLocationId] = useState("");
  const [selectedLocality, setSelectedLocality] = useState("RS Puram");
  const [scheduledAt, setScheduledAt] = useState("");
  const [problemDescription, setProblemDescription] = useState("");
  const [statusMessage, setStatusMessage] = useState<string | null>(null);

  useEffect(() => {
    const syncLive = () => {
      const stored = proStore.getProfile();
      setLivePro(stored);
      if (stored.skills.length > 0 && !selectedServiceName) {
        setSelectedServiceName(stored.skills[0]);
      }
      if (stored.localities.length > 0 && !selectedLocality) {
        setSelectedLocality(stored.localities[0]);
      }
    };
    syncLive();
    window.addEventListener("llh-pro-store-updated", syncLive);
    return () => window.removeEventListener("llh-pro-store-updated", syncLive);
  }, [selectedServiceName, selectedLocality]);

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
        if (profile.services.length > 0) {
          setServiceId(String(profile.services[0].id));
          setSelectedServiceName(profile.services[0].name);
        }
        if (locs.length > 0) {
          setLocationId(String(locs[0].id));
          setSelectedLocality(locs[0].locality);
        }
      } catch {
        // Fallback smoothly to live proStore profile
      }
    })();
    return () => {
      active = false;
    };
  }, [params?.id]);

  const handleBook = async (e: FormEvent) => {
    e.preventDefault();
    setStatusMessage(null);

    const parsedDate = scheduledAt ? scheduledAt.split("T")[0] : "2026-12-30";
    const parsedTime =
      scheduledAt && scheduledAt.includes("T") ? scheduledAt.split("T")[1].slice(0, 5) : "10:00";

    const newProBooking: BookingRequest = {
      id: Date.now(),
      customerName: "Customer Request",
      serviceName: selectedServiceName || livePro?.skills[0] || "Home Service",
      locality: selectedLocality || livePro?.localities[0] || "RS Puram",
      address: `${selectedLocality || "RS Puram"}, Coimbatore`,
      problemDescription: problemDescription.trim(),
      preferredDate: parsedDate,
      preferredSlot: parsedTime,
      photoLabels: [],
      status: "NEW",
      createdAt: "Just now",
    };

    // Push live to proStore so it appears immediately in /professional/bookings
    proStore.saveBookings([newProBooking, ...proStore.getBookings()]);

    if (pro && serviceId && locationId && scheduledAt) {
      try {
        await serviceApi.createBooking({
          professionalId: pro.id,
          serviceId: Number(serviceId),
          locationId: Number(locationId),
          scheduledAt: new Date(scheduledAt).toISOString(),
          problemDescription,
        });
      } catch {
        // Local proStore booking already recorded for instant cross-role visibility
      }
    }

    setProblemDescription("");
    setStatusMessage("Booking request sent! It is now visible in the Professional Bookings queue.");
  };

  const displayName = livePro?.fullName || pro?.businessName || pro?.fullName || "Local Professional";
  const displayBio = livePro?.bio || pro?.bio;
  const displaySkills =
    livePro?.skills && livePro.skills.length > 0
      ? livePro.skills
      : pro?.services.map((s) => s.name) ?? [];
  const displayLocalities =
    livePro?.localities && livePro.localities.length > 0
      ? livePro.localities
      : pro?.serviceAreas.map((a) => a.locality) ?? [];

  return (
    <CustomerAwareShell title={displayName}>
      <div className="mx-auto max-w-4xl">
        <Link href="/services" className="text-sm text-primary hover:underline">
          ← Back to professionals
        </Link>

        <Card className="mt-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap items-center gap-2">
              <Badge variant={livePro?.availability === "BUSY" ? "warning" : "success"}>
                {livePro?.availability === "BUSY" ? "Busy / Paused" : "Available for Bookings"}
              </Badge>
              {livePro?.verificationStatus === "VERIFIED" && (
                <Badge variant="primary">✓ Verified Pro</Badge>
              )}
            </div>
            <span className="text-sm font-medium text-foreground">
              Inspection Fee: {formatINR(livePro?.inspectionFee ?? 199)}
            </span>
          </div>

          <h1 className="mt-3 text-2xl font-bold text-foreground">{displayName}</h1>
          {livePro?.title && <p className="text-xs font-medium text-primary">{livePro.title}</p>}
          {displayBio && <p className="mt-2 text-sm text-muted">{displayBio}</p>}

          <div className="mt-4 flex flex-wrap gap-2">
            {displaySkills.map((s) => (
              <Badge key={s} variant="primary">{s}</Badge>
            ))}
          </div>
          <div className="mt-2 flex flex-wrap gap-2">
            {displayLocalities.map((loc) => (
              <Badge key={loc} variant="default">📍 {loc}</Badge>
            ))}
          </div>

          <div className="mt-6 border-t border-border pt-6">
            <h2 className="text-lg font-semibold text-foreground">Request Service Booking</h2>
            {statusMessage && (
              <p className="mt-2 rounded-lg bg-emerald-50 px-3 py-2 text-sm font-medium text-emerald-800">
                {statusMessage}
              </p>
            )}
            <form onSubmit={(e) => void handleBook(e)} className="mt-4 grid gap-4 sm:grid-cols-2">
              <select
                value={selectedServiceName}
                onChange={(e) => {
                  setSelectedServiceName(e.target.value);
                  const found = pro?.services.find((s) => s.name === e.target.value);
                  if (found) setServiceId(String(found.id));
                }}
                className="rounded-lg border border-border bg-surface px-3.5 py-2.5 text-sm"
              >
                {displaySkills.map((s) => (
                  <option key={s} value={s}>{s}</option>
                ))}
              </select>
              <select
                value={selectedLocality}
                onChange={(e) => {
                  setSelectedLocality(e.target.value);
                  const found = locations.find((l) => l.locality === e.target.value);
                  if (found) setLocationId(String(found.id));
                }}
                className="rounded-lg border border-border bg-surface px-3.5 py-2.5 text-sm"
              >
                {displayLocalities.map((loc) => (
                  <option key={loc} value={loc}>{loc}</option>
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
                <Button type="submit">Submit Booking Request</Button>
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

