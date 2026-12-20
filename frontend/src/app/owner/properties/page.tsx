"use client";

import { FormEvent, useEffect, useState } from "react";
import { DashboardShell } from "@/components/shared/DashboardShell";
import { Card } from "@/components/ui/Card";
import { Input } from "@/components/ui/Input";
import { Button } from "@/components/ui/Button";
import { Badge } from "@/components/ui/Badge";
import { propertyService } from "@/services/propertyService";
import { LocationItem, PropertyItem } from "@/types/property";

const OWNER_NAV = [
  { label: "Overview", href: "/owner/dashboard" },
  { label: "Properties", href: "/owner/properties" },
  { label: "Listings", href: "/owner/listings" },
  { label: "Rental Costs", href: "/owner/rental-costs" },
  { label: "Enquiries", href: "/owner/enquiries" },
];

export default function OwnerPropertiesPage() {
  const [properties, setProperties] = useState<PropertyItem[]>([]);
  const [locations, setLocations] = useState<LocationItem[]>([]);
  const [title, setTitle] = useState("");
  const [locationId, setLocationId] = useState("");
  const [propertyType, setPropertyType] = useState("APARTMENT");
  const [bedrooms, setBedrooms] = useState("2");
  const [addressLine, setAddressLine] = useState("");
  const [description, setDescription] = useState("");
  const [photoPreview, setPhotoPreview] = useState<string | null>(null);
  const [propertyPhotos, setPropertyPhotos] = useState<Record<number, string>>({});
  const [message, setMessage] = useState<string | null>(null);

  const loadData = async () => {
    try {
      const [propsData, locsData] = await Promise.all([
        propertyService.getMyProperties(),
        propertyService.getLocations(),
      ]);
      setProperties(propsData);
      setLocations(locsData);
      if (locsData.length > 0 && !locationId) {
        setLocationId(String(locsData[0].id));
      }
    } catch {
      // Handled gracefully if backend is offline
    }
  };

  useEffect(() => {
    let active = true;
    void (async () => {
      try {
        const [propsData, locsData] = await Promise.all([
          propertyService.getMyProperties(),
          propertyService.getLocations(),
        ]);
        if (!active) return;
        setProperties(propsData);
        setLocations(locsData);
        if (locsData.length > 0) {
          setLocationId(String(locsData[0].id));
        }
      } catch {
        // Handled gracefully if backend is offline
      }
    })();
    return () => {
      active = false;
    };
  }, []);

  const handleCreate = async (e: FormEvent) => {
    e.preventDefault();
    setMessage(null);
    try {
      const created = await propertyService.createProperty({
        locationId: Number(locationId),
        title,
        propertyType,
        bedrooms: Number(bedrooms),
        addressLine,
        description: description || undefined,
      });
      if (photoPreview) {
        setPropertyPhotos((prev) => ({ ...prev, [created.id]: photoPreview }));
      }
      setTitle("");
      setAddressLine("");
      setDescription("");
      setPhotoPreview(null);
      setMessage("Property created successfully.");
      await loadData();
    } catch (err) {
      setMessage(err instanceof Error ? err.message : "Failed to create property");
    }
  };

  return (
    <DashboardShell title="My Properties" requiredRole="OWNER" navItems={OWNER_NAV}>
      <Card>
        <h2 className="text-lg font-semibold text-foreground">Add New Property</h2>
        {message && <p className="mt-2 text-sm text-primary">{message}</p>}
        <form onSubmit={handleCreate} className="mt-4 grid gap-4 sm:grid-cols-2">
          <Input
            label="Property Title"
            required
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="2BHK Apartment in Peelamedu"
          />
          <div className="space-y-1.5">
            <label className="block text-sm font-medium text-foreground">Locality (Coimbatore)</label>
            <select
              value={locationId}
              onChange={(e) => setLocationId(e.target.value)}
              className="w-full rounded-lg border border-border bg-surface px-3.5 py-2.5 text-sm"
            >
              {locations.map((loc) => (
                <option key={loc.id} value={loc.id}>
                  {loc.locality} ({loc.pincode})
                </option>
              ))}
            </select>
          </div>
          <div className="space-y-1.5">
            <label className="block text-sm font-medium text-foreground">Property Type</label>
            <select
              value={propertyType}
              onChange={(e) => setPropertyType(e.target.value)}
              className="w-full rounded-lg border border-border bg-surface px-3.5 py-2.5 text-sm"
            >
              <option value="APARTMENT">Apartment</option>
              <option value="HOUSE">Independent House</option>
              <option value="STUDIO">Studio</option>
              <option value="VILLA">Villa</option>
            </select>
          </div>
          <Input
            label="Bedrooms"
            type="number"
            min={0}
            required
            value={bedrooms}
            onChange={(e) => setBedrooms(e.target.value)}
          />
          <div className="sm:col-span-2">
            <Input
              label="Address Line"
              required
              value={addressLine}
              onChange={(e) => setAddressLine(e.target.value)}
              placeholder="14, Avinashi Road, Peelamedu"
            />
          </div>
          <div className="sm:col-span-2">
            <Input
              label="Description (Optional)"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Covered parking, 24/7 water, near PSG Tech"
            />
          </div>
          <div className="sm:col-span-2 space-y-2">
            <label className="block text-sm font-medium text-foreground">
              Home Photo (Optional)
            </label>
            <input
              type="file"
              accept="image/*"
              onChange={(e) => {
                const file = e.target.files?.[0];
                if (!file) return;
                const reader = new FileReader();
                reader.onload = () => setPhotoPreview(reader.result as string);
                reader.readAsDataURL(file);
              }}
              className="block w-full text-sm text-muted file:mr-4 file:rounded-lg file:border-0 file:bg-primary/10 file:px-4 file:py-2 file:text-sm file:font-semibold file:text-primary hover:file:bg-primary/20"
            />
            {photoPreview && (
              /* eslint-disable-next-line @next/next/no-img-element */
              <img
                src={photoPreview}
                alt="Property preview"
                className="h-40 w-full rounded-lg border border-border object-cover sm:w-64"
              />
            )}
          </div>
          <div className="sm:col-span-2">
            <Button type="submit">Save Property</Button>
          </div>
        </form>
      </Card>

      <div className="grid gap-4 md:grid-cols-2">
        {properties.map((p) => (
          <Card key={p.id} className="overflow-hidden p-0">
            {propertyPhotos[p.id] ? (
              /* eslint-disable-next-line @next/next/no-img-element */
              <img
                src={propertyPhotos[p.id]}
                alt={p.title}
                className="h-44 w-full object-cover"
              />
            ) : (
              <div className="flex h-36 w-full items-center justify-center bg-slate-100 text-xs font-medium text-muted">
                No Home Photo Added
              </div>
            )}
            <div className="p-5">
              <div className="flex items-center justify-between">
                <Badge variant="primary">{p.propertyType}</Badge>
                <span className="text-xs text-muted">{p.locality}, {p.city}</span>
              </div>
              <h3 className="mt-2 text-lg font-semibold text-foreground">{p.title}</h3>
              <p className="mt-1 text-sm text-muted">{p.addressLine}</p>
              <p className="mt-2 text-xs text-muted">{p.bedrooms} BHK</p>
            </div>
          </Card>
        ))}
      </div>
    </DashboardShell>
  );
}
