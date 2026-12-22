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
  { label: "Home Passport", href: "/owner/passport" },
  { label: "Notes & Media", href: "/owner/notes" },
  { label: "Rent & Payments", href: "/owner/payments" },
  { label: "Lease Tracker", href: "/owner/leases" },
];

const AMENITY_OPTIONS = [
  "Car/Bike Parking",
  "Water Supply (24/7)",
  "Power Backup",
  "Lift",
];

type RoomPhotoKey = "livingRoom" | "bedrooms" | "kitchen" | "bathrooms";

export default function OwnerPropertiesPage() {
  const [properties, setProperties] = useState<PropertyItem[]>([]);
  const [locations, setLocations] = useState<LocationItem[]>([]);

  // Basic Property Info
  const [title, setTitle] = useState("");
  const [locationId, setLocationId] = useState("");
  const [propertyType, setPropertyType] = useState("FLAT");
  const [bedrooms, setBedrooms] = useState("2");
  const [totalAreaSqFt, setTotalAreaSqFt] = useState("");
  const [floorNumber, setFloorNumber] = useState("");
  const [addressLine, setAddressLine] = useState("");

  // Price Details
  const [monthlyRent, setMonthlyRent] = useState("");
  const [securityDeposit, setSecurityDeposit] = useState("");
  const [monthlyMaintenance, setMonthlyMaintenance] = useState("");

  // Furnishing & Amenities
  const [furnishingStatus, setFurnishingStatus] = useState("SEMI_FURNISHED");
  const [amenities, setAmenities] = useState<string[]>([]);

  // Tenant Preferences
  const [tenantPreference, setTenantPreference] = useState("FAMILY_AND_BACHELORS");
  const [petsAllowed, setPetsAllowed] = useState(false);
  const [availableFrom, setAvailableFrom] = useState("");

  // Contact & Status
  const [ownerName, setOwnerName] = useState("");
  const [contactPhone, setContactPhone] = useState("");
  const [availabilityStatus, setAvailabilityStatus] = useState<"AVAILABLE" | "RENTED">("AVAILABLE");

  // Room Photos
  const [roomPhotos, setRoomPhotos] = useState<Partial<Record<RoomPhotoKey, string>>>({});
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

  const toggleAmenity = (item: string) => {
    setAmenities((prev) =>
      prev.includes(item) ? prev.filter((a) => a !== item) : [...prev, item]
    );
  };

  const handleRoomPhotoChange = (key: RoomPhotoKey, file?: File) => {
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      setRoomPhotos((prev) => ({ ...prev, [key]: reader.result as string }));
    };
    reader.readAsDataURL(file);
  };

  const handleCreate = async (e: FormEvent) => {
    e.preventDefault();
    setMessage(null);
    const detailsSummary = [
      totalAreaSqFt ? `Area: ${totalAreaSqFt} sq.ft.` : null,
      floorNumber ? `Floor: ${floorNumber}` : null,
      `Furnishing: ${furnishingStatus.replace("_", " ")}`,
      monthlyRent ? `Rent: ₹${monthlyRent}/mo` : null,
      securityDeposit ? `Deposit: ₹${securityDeposit}` : null,
      monthlyMaintenance ? `Maintenance: ₹${monthlyMaintenance}/mo` : null,
      amenities.length > 0 ? `Amenities: ${amenities.join(", ")}` : null,
      `Tenants: ${tenantPreference.replace(/_/g, " ")}`,
      `Pets: ${petsAllowed ? "Yes" : "No"}`,
      availableFrom ? `Available From: ${availableFrom}` : null,
      ownerName || contactPhone ? `Contact: ${ownerName} (${contactPhone})` : null,
      `Status: ${availabilityStatus}`,
    ]
      .filter(Boolean)
      .join(" | ");

    try {
      const created = await propertyService.createProperty({
        locationId: Number(locationId),
        title,
        propertyType,
        bedrooms: Number(bedrooms),
        addressLine,
        description: detailsSummary,
      });

      const coverPhoto =
        roomPhotos.livingRoom ||
        roomPhotos.bedrooms ||
        roomPhotos.kitchen ||
        roomPhotos.bathrooms;
      if (coverPhoto) {
        setPropertyPhotos((prev) => ({ ...prev, [created.id]: coverPhoto }));
      }

      setTitle("");
      setAddressLine("");
      setTotalAreaSqFt("");
      setFloorNumber("");
      setMonthlyRent("");
      setSecurityDeposit("");
      setMonthlyMaintenance("");
      setAmenities([]);
      setAvailableFrom("");
      setRoomPhotos({});
      setMessage("Property uploaded successfully.");
      await loadData();
    } catch (err) {
      setMessage(err instanceof Error ? err.message : "Failed to create property");
    }
  };

  return (
    <DashboardShell title="My Properties" requiredRole="OWNER" navItems={OWNER_NAV}>
      <Card>
        <h2 className="text-lg font-semibold text-foreground">Upload Property Details</h2>
        {message && <p className="mt-2 text-sm text-primary">{message}</p>}

        <form onSubmit={(e) => void handleCreate(e)} className="mt-5 space-y-6">
          {/* 1. Basic Property Info */}
          <div className="space-y-4">
            <h3 className="text-sm font-semibold uppercase tracking-wider text-muted">
              1. Basic Property Info
            </h3>
            <div className="grid gap-4 sm:grid-cols-2">
              <Input
                label="Property Title"
                required
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="2BHK Flat in Peelamedu"
              />
              <div className="space-y-1.5">
                <label className="block text-sm font-medium text-foreground">
                  Locality (Coimbatore)
                </label>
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
                  <option value="FLAT">Flat / Apartment</option>
                  <option value="HOUSE">Independent House</option>
                  <option value="STUDIO">Studio</option>
                  <option value="VILLA">Villa</option>
                </select>
              </div>
              <div className="space-y-1.5">
                <label className="block text-sm font-medium text-foreground">BHK</label>
                <select
                  value={bedrooms}
                  onChange={(e) => setBedrooms(e.target.value)}
                  className="w-full rounded-lg border border-border bg-surface px-3.5 py-2.5 text-sm"
                >
                  <option value="1">1 BHK</option>
                  <option value="2">2 BHK</option>
                  <option value="3">3 BHK</option>
                  <option value="4">4+ BHK</option>
                </select>
              </div>
              <Input
                label="Total Area (sq. ft.)"
                type="number"
                min={0}
                value={totalAreaSqFt}
                onChange={(e) => setTotalAreaSqFt(e.target.value)}
                placeholder="e.g. 1150"
              />
              <Input
                label="Floor Number"
                value={floorNumber}
                onChange={(e) => setFloorNumber(e.target.value)}
                placeholder="e.g. 2nd Floor"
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
            </div>
          </div>

          {/* 2. Price Details */}
          <div className="space-y-4 border-t border-border pt-5">
            <h3 className="text-sm font-semibold uppercase tracking-wider text-muted">
              2. Price Details
            </h3>
            <div className="grid gap-4 sm:grid-cols-3">
              <Input
                label="Monthly Rent (₹)"
                type="number"
                min={0}
                value={monthlyRent}
                onChange={(e) => setMonthlyRent(e.target.value)}
                placeholder="14000"
              />
              <Input
                label="Security Deposit (₹)"
                type="number"
                min={0}
                value={securityDeposit}
                onChange={(e) => setSecurityDeposit(e.target.value)}
                placeholder="50000"
              />
              <Input
                label="Monthly Maintenance (₹)"
                type="number"
                min={0}
                value={monthlyMaintenance}
                onChange={(e) => setMonthlyMaintenance(e.target.value)}
                placeholder="1000"
              />
            </div>
          </div>

          {/* 3. Photo Upload */}
          <div className="space-y-4 border-t border-border pt-5">
            <h3 className="text-sm font-semibold uppercase tracking-wider text-muted">
              3. Photo Upload (Living Room, Bedrooms, Kitchen, Bathrooms)
            </h3>
            <div className="grid gap-4 sm:grid-cols-2">
              {(
                [
                  { key: "livingRoom", label: "Living Room Photo" },
                  { key: "bedrooms", label: "Bedrooms Photo" },
                  { key: "kitchen", label: "Kitchen Photo" },
                  { key: "bathrooms", label: "Bathrooms Photo" },
                ] as const
              ).map((room) => (
                <div key={room.key} className="space-y-2">
                  <label className="block text-sm font-medium text-foreground">
                    {room.label}
                  </label>
                  <input
                    type="file"
                    accept="image/*"
                    onChange={(e) => handleRoomPhotoChange(room.key, e.target.files?.[0])}
                    className="block w-full text-xs text-muted file:mr-3 file:rounded-lg file:border-0 file:bg-primary/10 file:px-3 py-1.5 file:text-xs file:font-semibold file:text-primary hover:file:bg-primary/20"
                  />
                  {roomPhotos[room.key] && (
                    /* eslint-disable-next-line @next/next/no-img-element */
                    <img
                      src={roomPhotos[room.key]}
                      alt={room.label}
                      className="h-28 w-full rounded-lg border border-border object-cover"
                    />
                  )}
                </div>
              ))}
            </div>
          </div>

          {/* 4. Furnishing Status & 5. Basic Amenities */}
          <div className="grid gap-6 border-t border-border pt-5 sm:grid-cols-2">
            <div className="space-y-3">
              <h3 className="text-sm font-semibold uppercase tracking-wider text-muted">
                4. Furnishing Status
              </h3>
              <select
                value={furnishingStatus}
                onChange={(e) => setFurnishingStatus(e.target.value)}
                className="w-full rounded-lg border border-border bg-surface px-3.5 py-2.5 text-sm"
              >
                <option value="UNFURNISHED">Unfurnished</option>
                <option value="SEMI_FURNISHED">Semi-Furnished</option>
                <option value="FULLY_FURNISHED">Fully Furnished</option>
              </select>
            </div>

            <div className="space-y-3">
              <h3 className="text-sm font-semibold uppercase tracking-wider text-muted">
                5. Basic Amenities
              </h3>
              <div className="grid grid-cols-2 gap-2.5">
                {AMENITY_OPTIONS.map((item) => (
                  <label key={item} className="flex cursor-pointer items-center gap-2 text-sm text-foreground">
                    <input
                      type="checkbox"
                      checked={amenities.includes(item)}
                      onChange={() => toggleAmenity(item)}
                      className="h-4 w-4 rounded border-border text-primary"
                    />
                    <span>{item}</span>
                  </label>
                ))}
              </div>
            </div>
          </div>

          {/* 6. Tenant Preferences */}
          <div className="space-y-4 border-t border-border pt-5">
            <h3 className="text-sm font-semibold uppercase tracking-wider text-muted">
              6. Tenant Preferences
            </h3>
            <div className="grid gap-4 sm:grid-cols-3">
              <div className="space-y-1.5">
                <label className="block text-sm font-medium text-foreground">Preferred Tenants</label>
                <select
                  value={tenantPreference}
                  onChange={(e) => setTenantPreference(e.target.value)}
                  className="w-full rounded-lg border border-border bg-surface px-3.5 py-2.5 text-sm"
                >
                  <option value="FAMILY_AND_BACHELORS">Family &amp; Bachelors</option>
                  <option value="FAMILY_ONLY">Family Only</option>
                  <option value="BACHELORS_ONLY">Bachelors Only</option>
                </select>
              </div>
              <div className="space-y-1.5">
                <label className="block text-sm font-medium text-foreground">Pets Allowed</label>
                <select
                  value={petsAllowed ? "YES" : "NO"}
                  onChange={(e) => setPetsAllowed(e.target.value === "YES")}
                  className="w-full rounded-lg border border-border bg-surface px-3.5 py-2.5 text-sm"
                >
                  <option value="NO">No</option>
                  <option value="YES">Yes</option>
                </select>
              </div>
              <Input
                label="Available From"
                type="date"
                value={availableFrom}
                onChange={(e) => setAvailableFrom(e.target.value)}
              />
            </div>
          </div>

          {/* 7. Contact & Status */}
          <div className="space-y-4 border-t border-border pt-5">
            <h3 className="text-sm font-semibold uppercase tracking-wider text-muted">
              7. Contact &amp; Status
            </h3>
            <div className="grid gap-4 sm:grid-cols-3">
              <Input
                label="Owner's Name"
                value={ownerName}
                onChange={(e) => setOwnerName(e.target.value)}
                placeholder="Abishek A S"
              />
              <Input
                label="Phone / WhatsApp Number"
                value={contactPhone}
                onChange={(e) => setContactPhone(e.target.value)}
                placeholder="+91 98765 43210"
              />
              <div className="space-y-1.5">
                <label className="block text-sm font-medium text-foreground">Property Status</label>
                <select
                  value={availabilityStatus}
                  onChange={(e) => setAvailabilityStatus(e.target.value as "AVAILABLE" | "RENTED")}
                  className="w-full rounded-lg border border-border bg-surface px-3.5 py-2.5 text-sm"
                >
                  <option value="AVAILABLE">Available</option>
                  <option value="RENTED">Rented</option>
                </select>
              </div>
            </div>
          </div>

          <Button type="submit">Save &amp; Upload Property</Button>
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
              {p.description && (
                <p className="mt-2 text-xs text-muted line-clamp-2">{p.description}</p>
              )}
            </div>
          </Card>
        ))}
      </div>
    </DashboardShell>
  );
}
