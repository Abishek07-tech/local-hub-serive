"use client";

import { useEffect, useState } from "react";
import { DashboardShell } from "@/components/shared/DashboardShell";
import { Card } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { CUSTOMER_NAV } from "@/data/customerNav";

interface ChecklistItem {
  id: string;
  label: string;
  desc: string;
  done: boolean;
}

const DEFAULT_CHECKLIST: ChecklistItem[] = [
  { id: "id-proof", label: "ID Proof (Aadhaar / Passport)", desc: "Required for tenant verification and agreement.", done: false },
  { id: "employment", label: "Employment / Student Letter", desc: "Optional proof requested by some owners.", done: false },
  { id: "agreement", label: "Signed Rental Agreement", desc: "Check notice period, lock-in, and deposit refund clause.", done: false },
  { id: "deposit", label: "Security Deposit Receipt", desc: "Save digital transfer proof and owner acknowledgement.", done: false },
  { id: "meter", label: "Electricity & Water Meter Reading", desc: "Take a photo of starting meter readings on move-in day.", done: false },
  { id: "inspection", label: "Pre-Move Inspection Photos", desc: "Record condition of walls, fittings, and appliances.", done: false },
];

const KEY = "llh_movein_checklist";

export default function CustomerChecklistPage() {
  const [items, setItems] = useState<ChecklistItem[]>(DEFAULT_CHECKLIST);

  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(KEY);
      if (raw) setItems(JSON.parse(raw) as ChecklistItem[]);
    } catch {
      // ignore
    }
  }, []);

  const toggleItem = (id: string) => {
    const next = items.map((item) =>
      item.id === id ? { ...item, done: !item.done } : item
    );
    setItems(next);
    try {
      window.localStorage.setItem(KEY, JSON.stringify(next));
    } catch {
      // ignore
    }
  };

  const completed = items.filter((i) => i.done).length;

  return (
    <DashboardShell title="Move-In Checklist & Document Vault" requiredRole="CUSTOMER" navItems={CUSTOMER_NAV}>
      <Card>
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-base font-bold text-foreground">Rental Paperwork Progress</h2>
            <p className="text-xs text-muted">Track everything you need before moving into your new home.</p>
          </div>
          <Badge variant={completed === items.length ? "success" : "primary"}>
            {completed} / {items.length} Completed
          </Badge>
        </div>

        <div className="mt-4 space-y-2.5">
          {items.map((item) => (
            <label
              key={item.id}
              className="flex cursor-pointer items-start gap-3 rounded-xl border border-border bg-slate-50 p-3.5 transition hover:border-primary/40"
            >
              <input
                type="checkbox"
                checked={item.done}
                onChange={() => toggleItem(item.id)}
                className="mt-1"
              />
              <div>
                <p className={`text-sm font-semibold ${item.done ? "text-muted line-through" : "text-foreground"}`}>
                  {item.label}
                </p>
                <p className="text-xs text-muted">{item.desc}</p>
              </div>
            </label>
          ))}
        </div>
      </Card>
    </DashboardShell>
  );
}

