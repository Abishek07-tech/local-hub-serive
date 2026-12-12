"use client";

import { FormEvent, useEffect, useState } from "react";
import { DashboardShell } from "@/components/shared/DashboardShell";
import { Card } from "@/components/ui/Card";
import { Input } from "@/components/ui/Input";
import { Button } from "@/components/ui/Button";
import { Badge } from "@/components/ui/Badge";
import { propertyService } from "@/services/propertyService";
import { rentalService } from "@/services/rentalService";
import { ListingItem } from "@/types/property";
import { RentalCostItemDto, RentalCostVersion } from "@/types/rental";

const OWNER_NAV = [
  { label: "Overview", href: "/owner/dashboard" },
  { label: "Properties", href: "/owner/properties" },
  { label: "Listings", href: "/owner/listings" },
  { label: "Rental Costs", href: "/owner/rental-costs" },
  { label: "Enquiries", href: "/owner/enquiries" },
];

export default function OwnerRentalCostsPage() {
  const [listings, setListings] = useState<ListingItem[]>([]);
  const [selectedListingId, setSelectedListingId] = useState("");
  const [history, setHistory] = useState<RentalCostVersion[]>([]);
  const [monthlyRent, setMonthlyRent] = useState("14000");
  const [maintenance, setMaintenance] = useState("1000");
  const [deposit, setDeposit] = useState("50000");
  const [brokerage, setBrokerage] = useState("0");
  const [customItems, setCustomItems] = useState<RentalCostItemDto[]>([]);
  const [itemLabel, setItemLabel] = useState("");
  const [itemAmount, setItemAmount] = useState("");
  const [itemFreq, setItemFreq] = useState<"MONTHLY" | "ONE_TIME">("MONTHLY");
  const [message, setMessage] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    void (async () => {
      try {
        const data = await propertyService.getMyListings();
        if (!active) return;
        setListings(data);
        if (data.length > 0) {
          setSelectedListingId(String(data[0].id));
          const hist = await rentalService.getCostHistory(data[0].id);
          if (active) setHistory(hist);
        }
      } catch {
        // Handled gracefully
      }
    })();
    return () => {
      active = false;
    };
  }, []);

  const handleListingChange = async (id: string) => {
    setSelectedListingId(id);
    if (!id) return;
    try {
      const hist = await rentalService.getCostHistory(Number(id));
      setHistory(hist);
    } catch {
      setHistory([]);
    }
  };

  const addCustomItem = () => {
    if (!itemLabel.trim() || !itemAmount) return;
    setCustomItems((prev) => [
      ...prev,
      { label: itemLabel.trim(), amount: Number(itemAmount), frequency: itemFreq },
    ]);
    setItemLabel("");
    setItemAmount("");
  };

  const handleSaveVersion = async (e: FormEvent) => {
    e.preventDefault();
    if (!selectedListingId) return;
    setMessage(null);
    try {
      await rentalService.createCostVersion(Number(selectedListingId), {
        monthlyRent: Number(monthlyRent),
        maintenance: Number(maintenance),
        deposit: Number(deposit),
        brokerage: Number(brokerage),
        customItems,
      });
      setCustomItems([]);
      setMessage("New rental cost version saved.");
      const hist = await rentalService.getCostHistory(Number(selectedListingId));
      setHistory(hist);
    } catch (err) {
      setMessage(err instanceof Error ? err.message : "Failed to save cost version");
    }
  };

  return (
    <DashboardShell title="Rental Cost Editor & History" requiredRole="OWNER" navItems={OWNER_NAV}>
      <Card>
        <h2 className="text-lg font-semibold text-foreground">Update Rental Costs</h2>
        {message && <p className="mt-2 text-sm text-primary">{message}</p>}
        <form onSubmit={handleSaveVersion} className="mt-4 space-y-4">
          <div>
            <label className="block text-sm font-medium text-foreground">Select Listing</label>
            <select
              value={selectedListingId}
              onChange={(e) => void handleListingChange(e.target.value)}
              className="mt-1.5 w-full rounded-lg border border-border bg-surface px-3.5 py-2.5 text-sm"
            >
              {listings.map((l) => (
                <option key={l.id} value={l.id}>
                  {l.title} ({l.locality})
                </option>
              ))}
            </select>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <Input label="Monthly Rent (₹)" type="number" required value={monthlyRent} onChange={(e) => setMonthlyRent(e.target.value)} />
            <Input label="Maintenance (₹)" type="number" required value={maintenance} onChange={(e) => setMaintenance(e.target.value)} />
            <Input label="Security Deposit (₹)" type="number" required value={deposit} onChange={(e) => setDeposit(e.target.value)} />
            <Input label="Brokerage (₹)" type="number" required value={brokerage} onChange={(e) => setBrokerage(e.target.value)} />
          </div>

          <div className="rounded-lg border border-border p-4">
            <p className="text-sm font-medium text-foreground">Custom Cost Items (Optional)</p>
            <div className="mt-3 grid gap-3 sm:grid-cols-4">
              <Input placeholder="e.g. Parking" value={itemLabel} onChange={(e) => setItemLabel(e.target.value)} />
              <Input placeholder="Amount (₹)" type="number" value={itemAmount} onChange={(e) => setItemAmount(e.target.value)} />
              <select
                value={itemFreq}
                onChange={(e) => setItemFreq(e.target.value as "MONTHLY" | "ONE_TIME")}
                className="rounded-lg border border-border bg-surface px-3 py-2 text-sm"
              >
                <option value="MONTHLY">MONTHLY</option>
                <option value="ONE_TIME">ONE_TIME</option>
              </select>
              <Button type="button" variant="outline" onClick={addCustomItem}>
                Add Item
              </Button>
            </div>
            {customItems.length > 0 && (
              <ul className="mt-3 space-y-1 text-sm text-muted">
                {customItems.map((ci, idx) => (
                  <li key={idx}>
                    • {ci.label}: ₹{ci.amount} ({ci.frequency})
                  </li>
                ))}
              </ul>
            )}
          </div>

          <Button type="submit" disabled={!selectedListingId}>
            Save New Cost Version
          </Button>
        </form>
      </Card>

      <div className="space-y-4">
        <h2 className="text-lg font-semibold text-foreground">Version History</h2>
        {history.map((v) => (
          <Card key={v.id}>
            <div className="flex items-center justify-between">
              <span className="font-semibold text-foreground">Version {v.versionNumber}</span>
              {v.current && <Badge variant="success">Current</Badge>}
            </div>
            <p className="mt-2 text-sm text-muted">
              Rent: ₹{v.monthlyRent} • Maintenance: ₹{v.maintenance} • Deposit: ₹{v.deposit} • Brokerage: ₹{v.brokerage}
            </p>
            <p className="mt-1 text-sm font-medium text-foreground">
              Est. Monthly: ₹{v.estimatedMonthlyCost} • Initial Payment: ₹{v.initialPayment}
            </p>
          </Card>
        ))}
      </div>
    </DashboardShell>
  );
}

