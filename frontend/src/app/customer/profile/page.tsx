"use client";

import { FormEvent, useEffect, useState } from "react";
import { DashboardShell } from "@/components/shared/DashboardShell";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { CUSTOMER_NAV } from "@/data/customerNav";
import {
  DEFAULT_PREFS,
  TenantPreferences,
  getTenantPreferences,
  saveTenantPreferences,
} from "@/data/mockHomes";

export default function CustomerProfilePage() {
  const [prefs, setPrefs] = useState<TenantPreferences>(DEFAULT_PREFS);
  const [savedMsg, setSavedMsg] = useState<string | null>(null);

  useEffect(() => {
    setPrefs(getTenantPreferences());
  }, []);

  const handleSave = (e: FormEvent) => {
    e.preventDefault();
    saveTenantPreferences(prefs);
    setSavedMsg("Preferences saved! Ready for one-click enquiries.");
  };

  return (
    <DashboardShell title="My Profile & Tenant Preferences" requiredRole="CUSTOMER" navItems={CUSTOMER_NAV}>
      <Card>
        <p className="text-sm text-muted">
          Pre-fill your tenant profile once so you can send faster, clearer enquiries to owners.
        </p>

        <form onSubmit={handleSave} className="mt-5 space-y-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-medium text-muted">Full Name</label>
              <Input
                value={prefs.fullName}
                onChange={(e) => setPrefs({ ...prefs, fullName: e.target.value })}
                placeholder="Your full name"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium text-muted">Phone Number</label>
              <Input
                value={prefs.phone}
                onChange={(e) => setPrefs({ ...prefs, phone: e.target.value })}
                placeholder="+91 98422 XXXXX"
              />
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-3">
            <div>
              <label className="mb-1 block text-xs font-medium text-muted">Tenant Type</label>
              <select
                value={prefs.tenantType}
                onChange={(e) =>
                  setPrefs({
                    ...prefs,
                    tenantType: e.target.value as TenantPreferences["tenantType"],
                  })
                }
                className="w-full rounded-lg border border-border bg-surface px-3 py-2 text-sm"
              >
                <option value="Family">Family</option>
                <option value="Bachelors (Men)">Bachelors (Men)</option>
                <option value="Bachelors (Women)">Bachelors (Women)</option>
                <option value="Students">Students</option>
              </select>
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium text-muted">Preferred Move-in Date</label>
              <Input
                type="date"
                value={prefs.moveInDate}
                onChange={(e) => setPrefs({ ...prefs, moveInDate: e.target.value })}
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium text-muted">Max Monthly Budget (₹)</label>
              <Input
                type="number"
                value={prefs.budgetMax}
                onChange={(e) => setPrefs({ ...prefs, budgetMax: e.target.value })}
              />
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-medium text-muted">Preferred Locality</label>
              <Input
                value={prefs.preferredLocality}
                onChange={(e) => setPrefs({ ...prefs, preferredLocality: e.target.value })}
                placeholder="e.g. RS Puram, Peelamedu"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium text-muted">Preferred BHK</label>
              <select
                value={prefs.preferredBhk}
                onChange={(e) => setPrefs({ ...prefs, preferredBhk: e.target.value })}
                className="w-full rounded-lg border border-border bg-surface px-3 py-2 text-sm"
              >
                <option value="1">1 BHK</option>
                <option value="2">2 BHK</option>
                <option value="3">3 BHK</option>
              </select>
            </div>
          </div>

          <div className="flex flex-wrap gap-6 pt-2 text-sm">
            <label className="flex items-center gap-2">
              <input
                type="checkbox"
                checked={prefs.petFriendly}
                onChange={(e) => setPrefs({ ...prefs, petFriendly: e.target.checked })}
              />
              Need Pet-Friendly Home
            </label>
            <label className="flex items-center gap-2">
              <input
                type="checkbox"
                checked={prefs.vegOnly}
                onChange={(e) => setPrefs({ ...prefs, vegOnly: e.target.checked })}
              />
              Prefer Vegetarian-Only Building
            </label>
          </div>

          <div className="flex items-center gap-4 pt-2">
            <Button type="submit">Save Preferences</Button>
            {savedMsg && <span className="text-sm font-medium text-emerald-700">{savedMsg}</span>}
          </div>
        </form>
      </Card>
    </DashboardShell>
  );
}

