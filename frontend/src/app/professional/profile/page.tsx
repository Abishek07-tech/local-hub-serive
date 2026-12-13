"use client";

import { FormEvent, useEffect, useState } from "react";
import { DashboardShell } from "@/components/shared/DashboardShell";
import { Card } from "@/components/ui/Card";
import { Input } from "@/components/ui/Input";
import { Button } from "@/components/ui/Button";
import { propertyService } from "@/services/propertyService";
import { serviceApi } from "@/services/serviceApi";
import { LocationItem } from "@/types/property";
import { ServiceItem } from "@/types/service";

const PRO_NAV = [
  { label: "Overview", href: "/professional/dashboard" },
  { label: "Profile & Skills", href: "/professional/profile" },
];

export default function ProfessionalProfilePage() {
  const [services, setServices] = useState<ServiceItem[]>([]);
  const [locations, setLocations] = useState<LocationItem[]>([]);
  const [businessName, setBusinessName] = useState("");
  const [bio, setBio] = useState("");
  const [experienceYears, setExperienceYears] = useState("2");
  const [selectedServiceIds, setSelectedServiceIds] = useState<number[]>([]);
  const [selectedLocationIds, setSelectedLocationIds] = useState<number[]>([]);
  const [message, setMessage] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    void (async () => {
      try {
        const [srv, locs] = await Promise.all([
          serviceApi.getServices(),
          propertyService.getLocations(),
        ]);
        if (!active) return;
        setServices(srv);
        setLocations(locs);
      } catch {
        // Handled gracefully
      }
    })();
    return () => {
      active = false;
    };
  }, []);

  const toggleId = (list: number[], id: number, setter: (v: number[]) => void) => {
    setter(list.includes(id) ? list.filter((x) => x !== id) : [...list, id]);
  };

  const handleSave = async (e: FormEvent) => {
    e.preventDefault();
    setMessage(null);
    try {
      await serviceApi.saveProfile({
        businessName: businessName || undefined,
        bio: bio || undefined,
        experienceYears: Number(experienceYears),
        business: Boolean(businessName),
        serviceIds: selectedServiceIds,
        locationIds: selectedLocationIds,
      });
      setMessage("Professional profile saved!");
    } catch (err) {
      setMessage(err instanceof Error ? err.message : "Failed to save profile");
    }
  };

  return (
    <DashboardShell title="Professional Profile & Service Areas" requiredRole="PROFESSIONAL" navItems={PRO_NAV}>
      <Card>
        {message && <p className="mb-3 text-sm text-primary">{message}</p>}
        <form onSubmit={(e) => void handleSave(e)} className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <Input
              label="Business Name (Optional)"
              value={businessName}
              onChange={(e) => setBusinessName(e.target.value)}
              placeholder="e.g. Kovai Electricals"
            />
            <Input
              label="Experience (Years)"
              type="number"
              min={0}
              value={experienceYears}
              onChange={(e) => setExperienceYears(e.target.value)}
            />
          </div>
          <Input
            label="Bio / Skills Summary"
            value={bio}
            onChange={(e) => setBio(e.target.value)}
            placeholder="Licensed electrician serving Peelamedu and RS Puram..."
          />

          <div>
            <p className="mb-2 text-sm font-medium text-foreground">Offered Services</p>
            <div className="flex flex-wrap gap-2">
              {services.map((s) => (
                <button
                  key={s.id}
                  type="button"
                  onClick={() => toggleId(selectedServiceIds, s.id, setSelectedServiceIds)}
                  className={`rounded-lg border px-3 py-1.5 text-xs font-medium cursor-pointer ${
                    selectedServiceIds.includes(s.id)
                      ? "border-primary bg-primary/10 text-primary"
                      : "border-border text-muted"
                  }`}
                >
                  {s.name}
                </button>
              ))}
            </div>
          </div>

          <div>
            <p className="mb-2 text-sm font-medium text-foreground">Service Areas (Coimbatore)</p>
            <div className="flex flex-wrap gap-2">
              {locations.map((l) => (
                <button
                  key={l.id}
                  type="button"
                  onClick={() => toggleId(selectedLocationIds, l.id, setSelectedLocationIds)}
                  className={`rounded-lg border px-3 py-1.5 text-xs font-medium cursor-pointer ${
                    selectedLocationIds.includes(l.id)
                      ? "border-primary bg-primary/10 text-primary"
                      : "border-border text-muted"
                  }`}
                >
                  {l.locality}
                </button>
              ))}
            </div>
          </div>

          <Button type="submit">Save Profile</Button>
        </form>
      </Card>
    </DashboardShell>
  );
}

