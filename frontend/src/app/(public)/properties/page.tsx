"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Suspense, useEffect, useMemo, useState } from "react";
import { Card } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { CustomerAwareShell } from "@/components/shared/CustomerAwareShell";
import { propertyService } from "@/services/propertyService";
import { engagementApi } from "@/services/engagementApi";
import {
  MOCK_HOMES,
  HomeDetail,
  enrichListing,
  formatINR,
  getShortlistedIds,
  toggleShortlistId,
} from "@/data/mockHomes";

function PropertiesContent() {
  const searchParams = useSearchParams();
  const initialLocality = searchParams.get("locality") || "All";
  const initialPurposeRaw = (searchParams.get("purpose") || "ALL").toUpperCase();
  const initialPurpose: "ALL" | "RENT" | "SALE" =
    initialPurposeRaw === "RENT" || initialPurposeRaw === "SALE" ? initialPurposeRaw : "ALL";
  const initialBhk = searchParams.get("bhk") || "ALL";
  const initialFurnishing = searchParams.get("furnishing") || "ALL";
  const initialBudget = searchParams.get("budget") || "";
  const initialTenantType = searchParams.get("tenantType") || "";

  const [homes, setHomes] = useState<HomeDetail[]>(MOCK_HOMES);
  const [selectedLocality, setSelectedLocality] = useState<string>(initialLocality);
  const [purposeFilter, setPurposeFilter] = useState<"ALL" | "RENT" | "SALE">(initialPurpose);
  const [bhkFilter, setBhkFilter] = useState<string>(initialBhk);
  const [furnishingFilter, setFurnishingFilter] = useState<string>(initialFurnishing);
  const [budgetFilter, setBudgetFilter] = useState<string>(initialBudget);
  const [tenantTypeFilter, setTenantTypeFilter] = useState<string>(initialTenantType);
  const [shortlistedIds, setShortlistedIds] = useState<number[]>([]);
  const [compareIds, setCompareIds] = useState<number[]>([]);
  const [showCompareModal, setShowCompareModal] = useState(false);
  const [savedAlerts, setSavedAlerts] = useState<string[]>([]);
  const [alertIdByLabel, setAlertIdByLabel] = useState<Record<string, number>>({});
  const [alertSavedMsg, setAlertSavedMsg] = useState<string | null>(null);

  useEffect(() => {
    setShortlistedIds(getShortlistedIds());
    void (async () => {
      try {
        const apiAlerts = await engagementApi.getAlerts();
        const labels: string[] = [];
        const idMap: Record<string, number> = {};
        for (const a of apiAlerts) {
          const label = [
            a.locality || "All Places",
            !a.purpose || a.purpose === "ALL" ? "Rent & Sale" : a.purpose === "RENT" ? "Rent" : "Sale",
            a.bedrooms ? `${a.bedrooms} BHK` : "Any BHK",
            a.furnishing || "Any Furnishing",
          ].join(" • ");
          if (!labels.includes(label)) {
            labels.push(label);
            idMap[label] = a.id;
          }
        }
        setSavedAlerts(labels);
        setAlertIdByLabel(idMap);
      } catch {
        try {
          const raw = window.localStorage.getItem("llh_saved_alerts");
          if (raw) setSavedAlerts(JSON.parse(raw) as string[]);
        } catch {
          // ignore
        }
      }
    })();
    void (async () => {
      try {
        const apiListings = await propertyService.searchPublicListings({});
        if (apiListings.length > 0) {
          setHomes(apiListings.map(enrichListing));
        }
      } catch {
        // Keep MOCK_HOMES as seamless preview data
      }
    })();
  }, []);

  const handleSaveAlert = async () => {
    const label = [
      selectedLocality === "All" ? "All Places" : selectedLocality,
      purposeFilter === "ALL" ? "Rent & Sale" : purposeFilter === "RENT" ? "Rent" : "Sale",
      bhkFilter === "ALL" ? "Any BHK" : `${bhkFilter} BHK`,
      furnishingFilter === "ALL" ? "Any Furnishing" : furnishingFilter,
    ].join(" • ");
    if (savedAlerts.includes(label)) {
      setAlertSavedMsg("This search alert is already saved.");
      return;
    }
    const next = [label, ...savedAlerts].slice(0, 5);
    setSavedAlerts(next);
    try {
      window.localStorage.setItem("llh_saved_alerts", JSON.stringify(next));
    } catch {
      // ignore
    }
    try {
      const created = await engagementApi.createAlert({
        locality: selectedLocality === "All" ? undefined : selectedLocality,
        purpose: purposeFilter === "ALL" ? undefined : purposeFilter,
        bedrooms: bhkFilter === "ALL" ? undefined : Number(bhkFilter),
        furnishing: furnishingFilter === "ALL" ? undefined : furnishingFilter,
        maxRent: budgetFilter ? Number(budgetFilter) : undefined,
        tenantType: tenantTypeFilter || undefined,
      });
      setAlertIdByLabel((prev) => ({ ...prev, [label]: created.id }));
    } catch {
      // Fallback already persisted in localStorage
    }
    setAlertSavedMsg(`Saved alert: ${label}`);
  };

  const handleRemoveAlert = async (label: string) => {
    const next = savedAlerts.filter((a) => a !== label);
    setSavedAlerts(next);
    try {
      window.localStorage.setItem("llh_saved_alerts", JSON.stringify(next));
    } catch {
      // ignore
    }
    const alertId = alertIdByLabel[label];
    if (alertId) {
      setAlertIdByLabel((prev) => {
        const copy = { ...prev };
        delete copy[label];
        return copy;
      });
      try {
        await engagementApi.deleteAlert(alertId);
      } catch {
        // Fallback already removed locally
      }
    }
  };

  const localities = useMemo(() => {
    const unique = Array.from(new Set(homes.map((h) => h.locality)));
    return ["All", ...unique];
  }, [homes]);

  const filteredHomes = useMemo(() => {
    const maxBudget = budgetFilter ? Number(budgetFilter) : null;
    return homes.filter((h) => {
      if (selectedLocality !== "All" && h.locality !== selectedLocality) return false;
      if (purposeFilter !== "ALL" && h.listingPurpose !== purposeFilter) return false;
      if (bhkFilter !== "ALL" && String(h.bedrooms) !== bhkFilter) return false;
      if (furnishingFilter !== "ALL" && h.furnishing !== furnishingFilter) return false;
      if (maxBudget && !Number.isNaN(maxBudget) && h.monthlyRent > maxBudget) return false;
      if (
        tenantTypeFilter &&
        !h.preferredTenants.some((t) => t.toLowerCase().includes(tenantTypeFilter.toLowerCase()))
      ) {
        return false;
      }
      return true;
    });
  }, [homes, selectedLocality, purposeFilter, bhkFilter, furnishingFilter, budgetFilter, tenantTypeFilter]);

  const compareHomes = useMemo(
    () => homes.filter((h) => compareIds.includes(h.id)),
    [homes, compareIds]
  );

  const handleToggleShortlist = (id: number) => {
    setShortlistedIds(toggleShortlistId(id));
  };

  const handleToggleCompare = (id: number) => {
    setCompareIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : prev.length < 3 ? [...prev, id] : prev
    );
  };

  return (
    <CustomerAwareShell title="Available Places & Homes">
      <div className="space-y-6 pb-20">
      {/* Header */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <span className="inline-flex rounded-full bg-primary/10 px-3 py-1 text-xs font-semibold text-primary">
            Zero Brokerage • Direct Owner Verified
          </span>
          <h1 className="mt-2 text-3xl font-bold text-foreground">
            Available Places &amp; Homes
          </h1>
          <p className="mt-1 text-sm text-muted">
            Choose a locality and home to view full pricing breakdown, room photos, floor plan, rules, map, and direct contact.
          </p>
        </div>
        {shortlistedIds.length > 0 && (
          <div className="text-sm font-medium text-foreground">
            ♥ Shortlisted: <span className="text-primary">{shortlistedIds.length}</span>
          </div>
        )}
      </div>

      {/* Place / Locality Pills */}
      <div className="mt-6 flex flex-wrap gap-2">
        {localities.map((loc) => {
          const active = selectedLocality === loc;
          return (
            <button
              key={loc}
              type="button"
              onClick={() => setSelectedLocality(loc)}
              className={`cursor-pointer rounded-full border px-4 py-1.5 text-sm font-medium transition-colors ${
                active
                  ? "border-primary bg-primary text-white"
                  : "border-border bg-surface text-foreground hover:border-primary/50"
              }`}
            >
              {loc === "All" ? "All Places" : loc}
            </button>
          );
        })}
      </div>

      {/* Filters */}
      <Card className="mt-5">
        <div className="grid gap-3 sm:grid-cols-4">
          <select
            aria-label="Purpose"
            value={purposeFilter}
            onChange={(e) => setPurposeFilter(e.target.value as "ALL" | "RENT" | "SALE")}
            className="rounded-lg border border-border bg-surface px-3 py-2 text-sm text-foreground"
          >
            <option value="ALL">Rent &amp; Sale</option>
            <option value="RENT">Monthly Rent</option>
            <option value="SALE">For Sale</option>
          </select>

          <select
            aria-label="Bedrooms"
            value={bhkFilter}
            onChange={(e) => setBhkFilter(e.target.value)}
            className="rounded-lg border border-border bg-surface px-3 py-2 text-sm text-foreground"
          >
            <option value="ALL">All BHKs</option>
            <option value="1">1 BHK</option>
            <option value="2">2 BHK</option>
            <option value="3">3 BHK</option>
          </select>

          <select
            aria-label="Furnishing"
            value={furnishingFilter}
            onChange={(e) => setFurnishingFilter(e.target.value)}
            className="rounded-lg border border-border bg-surface px-3 py-2 text-sm text-foreground"
          >
            <option value="ALL">Any Furnishing</option>
            <option value="Unfurnished">Unfurnished</option>
            <option value="Semi-furnished">Semi-furnished</option>
            <option value="Fully furnished">Fully furnished</option>
          </select>

          <Button
            variant="outline"
            onClick={() => {
              setSelectedLocality("All");
              setPurposeFilter("ALL");
              setBhkFilter("ALL");
              setFurnishingFilter("ALL");
              setBudgetFilter("");
              setTenantTypeFilter("");
              setAlertSavedMsg(null);
            }}
          >
            Reset Filters
          </Button>
        </div>
        <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-border pt-3">
          <div className="flex flex-wrap items-center gap-2">
            {savedAlerts.map((alert) => (
              <span
                key={alert}
                className="inline-flex items-center gap-1.5 rounded-full bg-primary/10 px-2.5 py-1 text-xs font-medium text-primary"
              >
                🔔 {alert}
                <button
                  type="button"
                  onClick={() => void handleRemoveAlert(alert)}
                  className="cursor-pointer text-primary/70 hover:text-primary"
                  aria-label={`Remove alert ${alert}`}
                >
                  ×
                </button>
              </span>
            ))}
          </div>
          <Button size="sm" variant="outline" onClick={() => void handleSaveAlert()}>
            🔔 Save Search Alert
          </Button>
        </div>
        {alertSavedMsg && (
          <p className="mt-2 text-xs font-medium text-emerald-700">{alertSavedMsg}</p>
        )}
      </Card>

      {/* Homes Grid */}
      {filteredHomes.length === 0 ? (
        <Card className="mt-6">
          <p className="text-sm text-muted">
            No homes match your selected filters. Try another locality or reset filters.
          </p>
        </Card>
      ) : (
        <div className="mt-6 grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
          {filteredHomes.map((h) => {
            const isShortlisted = shortlistedIds.includes(h.id);
            const isCompared = compareIds.includes(h.id);
            return (
              <Card key={h.id} className="flex h-full flex-col justify-between overflow-hidden p-0">
                <div className="flex flex-1 flex-col">
                  {/* Preview Banner */}
                  <div
                    className="relative flex aspect-[4/3] w-full flex-col justify-between p-4 text-white"
                    style={{
                      background: `linear-gradient(135deg, ${h.photos[0].colorFrom}, ${h.photos[0].colorTo})`,
                    }}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex flex-wrap gap-1.5">
                        <Badge variant={h.listingPurpose === "RENT" ? "primary" : "warning"}>
                          {h.listingPurpose === "RENT" ? "Monthly Rent" : "For Sale"}
                        </Badge>
                        {h.zeroBrokerage && (
                          <Badge variant="success">Zero Brokerage</Badge>
                        )}
                      </div>
                      <button
                        type="button"
                        onClick={() => handleToggleShortlist(h.id)}
                        aria-label={isShortlisted ? "Remove from shortlist" : "Save to shortlist"}
                        className="flex h-8 w-8 shrink-0 cursor-pointer items-center justify-center rounded-full bg-white/90 text-sm shadow-sm transition hover:bg-white"
                      >
                        <span className={isShortlisted ? "text-red-500" : "text-slate-500"}>
                          {isShortlisted ? "♥" : "♡"}
                        </span>
                      </button>
                    </div>
                    <div>
                      <p className="text-xs font-medium text-white/90">
                        {h.locality}, {h.city}
                      </p>
                      <p className="text-xl font-bold leading-tight">
                        {formatINR(h.monthlyRent)}
                        {h.listingPurpose === "RENT" ? (
                          <span className="text-xs font-normal text-white/85"> / mo</span>
                        ) : (
                          <span className="text-xs font-normal text-white/85"> total</span>
                        )}
                      </p>
                    </div>
                  </div>

                  {/* Body */}
                  <div className="flex flex-1 flex-col justify-between p-4">
                    <div>
                      <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-[11px] font-medium text-emerald-700">
                        {h.directOwnerVerified && <span>✓ Verified Owner</span>}
                        <span className="text-muted">• {h.availabilityDate}</span>
                      </div>
                      <h2 className="mt-1.5 line-clamp-2 min-h-[2.75rem] text-base font-semibold leading-snug text-foreground">
                        {h.title}
                      </h2>
                      <p className="mt-1 text-xs text-muted">
                        {h.bedrooms} BHK • {h.bathrooms} Bath • {h.furnishing} • {h.carpetAreaSqFt} sq.ft.
                      </p>
                    </div>

                    <dl className="mt-3 space-y-1 rounded-lg bg-slate-50 p-2.5 text-xs">
                      <div className="flex justify-between">
                        <dt className="text-muted">Deposit</dt>
                        <dd className="font-semibold text-foreground">
                          {formatINR(h.deposit)} {h.depositRefundable ? "(Ref.)" : ""}
                        </dd>
                      </div>
                      <div className="flex justify-between">
                        <dt className="text-muted">Maintenance</dt>
                        <dd className="font-semibold text-foreground">{formatINR(h.maintenance)}/mo</dd>
                      </div>
                      <div className="flex justify-between">
                        <dt className="text-muted">Electricity</dt>
                        <dd className="font-medium text-foreground">Govt. TNEB</dd>
                      </div>
                    </dl>
                  </div>
                </div>

                {/* Actions */}
                <div className="flex items-center gap-2 border-t border-border px-4 py-3">
                  <Link href={`/properties/${h.id}`} className="flex-1">
                    <Button className="w-full" size="sm">
                      View Details
                    </Button>
                  </Link>
                  <button
                    type="button"
                    onClick={() => handleToggleCompare(h.id)}
                    className={`cursor-pointer rounded-lg border px-3 py-1.5 text-xs font-medium transition ${
                      isCompared
                        ? "border-primary bg-primary/10 text-primary"
                        : "border-border text-muted hover:text-foreground"
                    }`}
                  >
                    {isCompared ? "Added" : "Compare"}
                  </button>
                </div>
              </Card>
            );
          })}
        </div>
      )}

      {/* Floating Compare Bar */}
      {compareIds.length > 0 && (
        <div className="fixed inset-x-0 bottom-4 z-40 mx-auto flex max-w-2xl items-center justify-between gap-4 rounded-2xl border border-border bg-surface px-5 py-3 shadow-xl">
          <p className="text-sm font-medium text-foreground">
            {compareIds.length} home{compareIds.length > 1 ? "s" : ""} selected to compare (max 3)
          </p>
          <div className="flex items-center gap-2">
            <Button variant="ghost" size="sm" onClick={() => setCompareIds([])}>
              Clear
            </Button>
            <Button
              size="sm"
              disabled={compareIds.length < 2}
              onClick={() => setShowCompareModal(true)}
            >
              Compare Side-by-Side
            </Button>
          </div>
        </div>
      )}

      {/* Side-by-Side Compare Modal */}
      {showCompareModal && compareHomes.length >= 2 && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4">
          <div className="max-h-[90vh] w-full max-w-5xl overflow-auto rounded-2xl border border-border bg-surface p-6 shadow-2xl">
            <div className="flex items-center justify-between border-b border-border pb-4">
              <h2 className="text-xl font-bold text-foreground">Side-by-Side Home Comparison</h2>
              <button
                type="button"
                onClick={() => setShowCompareModal(false)}
                className="cursor-pointer rounded-lg px-3 py-1 text-sm font-medium text-muted hover:bg-slate-100 hover:text-foreground"
              >
                Close
              </button>
            </div>
            <div className="mt-4 overflow-x-auto">
              <table className="w-full min-w-[600px] text-left text-sm">
                <thead>
                  <tr className="border-b border-border">
                    <th className="py-2 pr-4 font-medium text-muted">Feature</th>
                    {compareHomes.map((h) => (
                      <th key={h.id} className="py-2 px-3 font-semibold text-foreground">
                        {h.title}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-border">
                  <tr>
                    <td className="py-2.5 pr-4 text-muted">Locality</td>
                    {compareHomes.map((h) => (
                      <td key={h.id} className="px-3 py-2.5">{h.locality}</td>
                    ))}
                  </tr>
                  <tr>
                    <td className="py-2.5 pr-4 text-muted">Price</td>
                    {compareHomes.map((h) => (
                      <td key={h.id} className="px-3 py-2.5 font-semibold text-primary">
                        {formatINR(h.monthlyRent)} {h.listingPurpose === "RENT" ? "/mo" : "(Sale)"}
                      </td>
                    ))}
                  </tr>
                  <tr>
                    <td className="py-2.5 pr-4 text-muted">Deposit</td>
                    {compareHomes.map((h) => (
                      <td key={h.id} className="px-3 py-2.5">
                        {formatINR(h.deposit)} {h.depositRefundable ? "(Refundable)" : ""}
                      </td>
                    ))}
                  </tr>
                  <tr>
                    <td className="py-2.5 pr-4 text-muted">Maintenance</td>
                    {compareHomes.map((h) => (
                      <td key={h.id} className="px-3 py-2.5">{formatINR(h.maintenance)}/mo</td>
                    ))}
                  </tr>
                  <tr>
                    <td className="py-2.5 pr-4 text-muted">Configuration</td>
                    {compareHomes.map((h) => (
                      <td key={h.id} className="px-3 py-2.5">
                        {h.bedrooms} BHK • {h.bathrooms} Bath • {h.furnishing}
                      </td>
                    ))}
                  </tr>
                  <tr>
                    <td className="py-2.5 pr-4 text-muted">Carpet / Built-up Area</td>
                    {compareHomes.map((h) => (
                      <td key={h.id} className="px-3 py-2.5">
                        {h.carpetAreaSqFt} / {h.builtUpAreaSqFt} sq.ft.
                      </td>
                    ))}
                  </tr>
                  <tr>
                    <td className="py-2.5 pr-4 text-muted">Floor &amp; Lift</td>
                    {compareHomes.map((h) => (
                      <td key={h.id} className="px-3 py-2.5">
                        {h.floorNumber} of {h.totalFloors} • Lift: {h.hasLift ? "Yes" : "No"}
                      </td>
                    ))}
                  </tr>
                  <tr>
                    <td className="py-2.5 pr-4 text-muted">Water &amp; Parking</td>
                    {compareHomes.map((h) => (
                      <td key={h.id} className="px-3 py-2.5">
                        {h.waterSupply} • 4W: {h.parkingFourWheeler}
                      </td>
                    ))}
                  </tr>
                  <tr>
                    <td className="py-2.5 pr-4 text-muted">Preferred Tenants</td>
                    {compareHomes.map((h) => (
                      <td key={h.id} className="px-3 py-2.5">{h.preferredTenants.join(", ")}</td>
                    ))}
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}
      </div>
    </CustomerAwareShell>
  );
}

export default function PropertiesPage() {
  return (
    <Suspense
      fallback={
        <CustomerAwareShell title="Available Places & Homes">
          <p className="text-sm text-muted">Loading available homes...</p>
        </CustomerAwareShell>
      }
    >
      <PropertiesContent />
    </Suspense>
  );
}
