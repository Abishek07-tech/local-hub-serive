"use client";

import { FormEvent, useEffect, useState } from "react";
import { DashboardShell } from "@/components/shared/DashboardShell";
import { Card } from "@/components/ui/Card";
import { Input } from "@/components/ui/Input";
import { Button } from "@/components/ui/Button";
import { Badge } from "@/components/ui/Badge";
import { propertyService } from "@/services/propertyService";
import { DocumentItem, MaintenanceItem, recordsApi } from "@/services/recordsApi";
import { PropertyItem } from "@/types/property";

const OWNER_NAV = [
  { label: "Overview", href: "/owner/dashboard" },
  { label: "Properties", href: "/owner/properties" },
  { label: "Home Passport", href: "/owner/passport" },
  { label: "Notes & Media", href: "/owner/notes" },
  { label: "Rent & Payments", href: "/owner/payments" },
  { label: "Lease Tracker", href: "/owner/leases" },
];

export default function OwnerPassportPage() {
  const [properties, setProperties] = useState<PropertyItem[]>([]);
  const [selectedPropertyId, setSelectedPropertyId] = useState("");
  const [notes, setNotes] = useState("");
  const [maintTitle, setMaintTitle] = useState("");
  const [maintCost, setMaintCost] = useState("0");
  const [maintenanceList, setMaintenanceList] = useState<MaintenanceItem[]>([]);
  const [documents, setDocuments] = useState<DocumentItem[]>([]);
  const [message, setMessage] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    void (async () => {
      try {
        const props = await propertyService.getMyProperties();
        if (!active) return;
        setProperties(props);
        if (props.length > 0) {
          setSelectedPropertyId(String(props[0].id));
          const [maint, docs] = await Promise.all([
            recordsApi.getMaintenance(props[0].id),
            recordsApi.getDocuments("PROPERTY", props[0].id),
          ]);
          if (active) {
            setMaintenanceList(maint);
            setDocuments(docs);
          }
        }
      } catch {
        // Handled gracefully
      }
    })();
    return () => {
      active = false;
    };
  }, []);

  const handleSavePassport = async (e: FormEvent) => {
    e.preventDefault();
    if (!selectedPropertyId) return;
    await recordsApi.savePassport(Number(selectedPropertyId), notes);
    setMessage("Home Passport notes saved.");
  };

  const handleAddMaintenance = async (e: FormEvent) => {
    e.preventDefault();
    if (!selectedPropertyId || !maintTitle.trim()) return;
    await recordsApi.createMaintenance(
      Number(selectedPropertyId),
      maintTitle,
      "",
      Number(maintCost)
    );
    setMaintTitle("");
    setMaintCost("0");
    setMaintenanceList(await recordsApi.getMaintenance(Number(selectedPropertyId)));
  };

  return (
    <DashboardShell title="Digital Home Passport & Maintenance" requiredRole="OWNER" navItems={OWNER_NAV}>
      <Card>
        <h2 className="text-lg font-semibold text-foreground">Property Passport</h2>
        {message && <p className="mt-2 text-sm text-primary">{message}</p>}
        <form onSubmit={(e) => void handleSavePassport(e)} className="mt-4 space-y-4">
          <select
            value={selectedPropertyId}
            onChange={(e) => setSelectedPropertyId(e.target.value)}
            className="w-full rounded-lg border border-border bg-surface px-3.5 py-2.5 text-sm"
          >
            {properties.map((p) => (
              <option key={p.id} value={p.id}>
                {p.title} ({p.locality})
              </option>
            ))}
          </select>
          <Input
            label="Passport Notes (Appliances, Warranties, History)"
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            placeholder="e.g. Voltas 1.5T AC serviced Dec 2026"
          />
          <Button type="submit" disabled={!selectedPropertyId}>
            Save Passport
          </Button>
        </form>
      </Card>

      <Card>
        <h2 className="text-lg font-semibold text-foreground">Maintenance Records</h2>
        <form onSubmit={(e) => void handleAddMaintenance(e)} className="mt-4 grid gap-3 sm:grid-cols-3">
          <Input placeholder="Repair / Service Title" value={maintTitle} onChange={(e) => setMaintTitle(e.target.value)} />
          <Input placeholder="Cost (₹)" type="number" value={maintCost} onChange={(e) => setMaintCost(e.target.value)} />
          <Button type="submit" disabled={!selectedPropertyId}>Add Record</Button>
        </form>
        <div className="mt-4 space-y-2">
          {maintenanceList.map((m) => (
            <div key={m.id} className="flex items-center justify-between rounded-lg border border-border p-3 text-sm">
              <span>{m.title} — ₹{m.cost}</span>
              <Badge variant="default">{m.status}</Badge>
            </div>
          ))}
        </div>
      </Card>

      <Card>
        <h2 className="text-lg font-semibold text-foreground">Property Documents</h2>
        {documents.length === 0 ? (
          <p className="mt-2 text-sm text-muted">No documents uploaded for this property yet.</p>
        ) : (
          <ul className="mt-2 space-y-1 text-sm text-muted">
            {documents.map((d) => (
              <li key={d.id}>• {d.fileName} ({d.contentType})</li>
            ))}
          </ul>
        )}
      </Card>
    </DashboardShell>
  );
}

