"use client";

import { useCallback, useEffect, useState } from "react";
import { DashboardShell } from "@/components/shared/DashboardShell";
import { Card } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import {
  AdminDispute,
  AdminListing,
  AdminProfessional,
  AdminUser,
  adminService,
} from "@/services/adminService";

const ADMIN_NAV = [{ label: "Overview", href: "/admin/dashboard" }];

type ActiveTab = "users" | "listings" | "professionals" | "disputes";

export default function AdminDashboardPage() {
  const [users, setUsers] = useState<AdminUser[]>([]);
  const [listings, setListings] = useState<AdminListing[]>([]);
  const [professionals, setProfessionals] = useState<AdminProfessional[]>([]);
  const [disputes, setDisputes] = useState<AdminDispute[]>([]);
  const [loading, setLoading] = useState(true);
  const [offline, setOffline] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<ActiveTab>("users");

  const loadData = useCallback(async () => {
    setLoading(true);
    setErrorMsg(null);
    try {
      const [u, l, p, d] = await Promise.all([
        adminService.listUsers(),
        adminService.listListings(),
        adminService.listProfessionals(),
        adminService.listDisputes(),
      ]);
      setUsers(u);
      setListings(l);
      setProfessionals(p);
      setDisputes(d);
      setOffline(false);
    } catch (err) {
      setOffline(true);
      setErrorMsg(
        err instanceof Error
          ? `${err.message}. Showing offline fallback counts.`
          : "Backend is currently unreachable. Showing offline fallback counts."
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadData();
  }, [loadData]);

  const handleToggleUser = async (id: number) => {
    setBusyId(`user-${id}`);
    setErrorMsg(null);
    try {
      const updated = await adminService.toggleUserActive(id);
      setUsers((prev) => prev.map((u) => (u.id === id ? updated : u)));
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : "Failed to update user status.");
    } finally {
      setBusyId(null);
    }
  };

  const handleModerateListing = async (id: number, status: "AVAILABLE" | "UNAVAILABLE") => {
    setBusyId(`listing-${id}`);
    setErrorMsg(null);
    try {
      const updated = await adminService.moderateListing(id, status);
      setListings((prev) => prev.map((l) => (l.id === id ? updated : l)));
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : "Failed to moderate listing.");
    } finally {
      setBusyId(null);
    }
  };

  const openDisputes = disputes.filter((d) => d.status === "OPEN").length;

  return (
    <DashboardShell title="Admin Dashboard" requiredRole="ADMIN" navItems={ADMIN_NAV}>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className="text-sm text-muted">
            Platform overview and moderation controls
          </p>
        </div>
        <Button type="button" size="sm" variant="outline" onClick={() => void loadData()} disabled={loading}>
          {loading ? "Refreshing..." : "Refresh Data"}
        </Button>
      </div>

      {offline && (
        <div className="rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-800">
          {errorMsg ?? "Backend offline. Showing fallback values (0)."}
        </div>
      )}

      {!offline && errorMsg && (
        <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          {errorMsg}
        </div>
      )}

      {/* Top Metrics */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Card className="p-5">
          <p className="text-xs font-semibold uppercase tracking-wider text-muted">Users</p>
          <p className="mt-2 text-2xl font-bold tracking-tight text-foreground">
            {loading ? "—" : users.length}
          </p>
          <p className="mt-1 text-xs text-muted">
            {users.filter((u) => u.active).length} active
          </p>
        </Card>
        <Card className="p-5">
          <p className="text-xs font-semibold uppercase tracking-wider text-muted">Listings</p>
          <p className="mt-2 text-2xl font-bold tracking-tight text-primary">
            {loading ? "—" : listings.length}
          </p>
          <p className="mt-1 text-xs text-muted">
            {listings.filter((l) => l.status === "AVAILABLE").length} available
          </p>
        </Card>
        <Card className="p-5">
          <p className="text-xs font-semibold uppercase tracking-wider text-muted">
            Professionals
          </p>
          <p className="mt-2 text-2xl font-bold tracking-tight text-success">
            {loading ? "—" : professionals.length}
          </p>
          <p className="mt-1 text-xs text-muted">Verified profiles</p>
        </Card>
        <Card className="p-5">
          <p className="text-xs font-semibold uppercase tracking-wider text-muted">Disputes</p>
          <p className="mt-2 text-2xl font-bold tracking-tight text-warning">
            {loading ? "—" : disputes.length}
          </p>
          <p className="mt-1 text-xs text-muted">{openDisputes} open</p>
        </Card>
      </div>

      {/* Moderation Tabs */}
      <div className="flex flex-wrap gap-2">
        {(
          [
            { key: "users", label: `Users (${users.length})` },
            { key: "listings", label: `Listings (${listings.length})` },
            { key: "professionals", label: `Professionals (${professionals.length})` },
            { key: "disputes", label: `Disputes (${disputes.length})` },
          ] as { key: ActiveTab; label: string }[]
        ).map((tab) => (
          <Button
            key={tab.key}
            type="button"
            size="sm"
            variant={activeTab === tab.key ? "primary" : "outline"}
            onClick={() => setActiveTab(tab.key)}
          >
            {tab.label}
          </Button>
        ))}
      </div>

      {/* Users Moderation */}
      {activeTab === "users" && (
        <Card className="p-6">
          <h2 className="text-base font-semibold tracking-tight text-foreground">
            User Management
          </h2>
          <p className="mt-1 text-xs text-muted">
            Activate or suspend registered accounts.
          </p>
          {users.length === 0 ? (
            <p className="mt-4 text-sm text-muted">
              {offline ? "Connect to the backend API to manage users." : "No users found."}
            </p>
          ) : (
            <div className="mt-4 space-y-3">
              {users.map((u) => (
                <div
                  key={u.id}
                  className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-border p-4"
                >
                  <div>
                    <p className="text-sm font-semibold text-foreground">{u.fullName}</p>
                    <p className="text-xs text-muted">
                      {u.email}
                      {u.phone ? ` · ${u.phone}` : ""}
                    </p>
                    <div className="mt-1.5 flex flex-wrap gap-1.5">
                      {u.roles.map((r) => (
                        <Badge key={r} variant="default">
                          {r}
                        </Badge>
                      ))}
                    </div>
                  </div>
                  <div className="flex items-center gap-2.5">
                    <Badge variant={u.active ? "success" : "warning"}>
                      {u.active ? "Active" : "Suspended"}
                    </Badge>
                    <Button
                      type="button"
                      size="sm"
                      variant="outline"
                      disabled={busyId === `user-${u.id}`}
                      onClick={() => void handleToggleUser(u.id)}
                    >
                      {busyId === `user-${u.id}`
                        ? "Updating..."
                        : u.active
                          ? "Suspend"
                          : "Activate"}
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </Card>
      )}

      {/* Listings Moderation */}
      {activeTab === "listings" && (
        <Card className="p-6">
          <h2 className="text-base font-semibold tracking-tight text-foreground">
            Listing Moderation
          </h2>
          <p className="mt-1 text-xs text-muted">
            Approve or mark listings unavailable.
          </p>
          {listings.length === 0 ? (
            <p className="mt-4 text-sm text-muted">
              {offline ? "Connect to the backend API to moderate listings." : "No listings found."}
            </p>
          ) : (
            <div className="mt-4 space-y-3">
              {listings.map((l) => (
                <div
                  key={l.id}
                  className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-border p-4"
                >
                  <div>
                    <p className="text-sm font-semibold text-foreground">{l.title}</p>
                    <p className="text-xs text-muted">
                      {l.locality}, {l.city} · Owner: {l.ownerName} · ₹{l.monthlyRent}/mo
                    </p>
                  </div>
                  <div className="flex flex-wrap items-center gap-2">
                    <Badge variant={l.status === "AVAILABLE" ? "success" : "warning"}>
                      {l.status}
                    </Badge>
                    {l.status !== "AVAILABLE" && (
                      <Button
                        type="button"
                        size="sm"
                        variant="outline"
                        disabled={busyId === `listing-${l.id}`}
                        onClick={() => void handleModerateListing(l.id, "AVAILABLE")}
                      >
                        Approve
                      </Button>
                    )}
                    {l.status !== "UNAVAILABLE" && (
                      <Button
                        type="button"
                        size="sm"
                        variant="outline"
                        disabled={busyId === `listing-${l.id}`}
                        onClick={() => void handleModerateListing(l.id, "UNAVAILABLE")}
                      >
                        Mark Unavailable
                      </Button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </Card>
      )}

      {/* Professionals Overview */}
      {activeTab === "professionals" && (
        <Card className="p-6">
          <h2 className="text-base font-semibold tracking-tight text-foreground">
            Registered Professionals
          </h2>
          {professionals.length === 0 ? (
            <p className="mt-4 text-sm text-muted">
              {offline ? "Connect to the backend API to view professionals." : "No professionals found."}
            </p>
          ) : (
            <div className="mt-4 space-y-3">
              {professionals.map((p) => (
                <div
                  key={p.id}
                  className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-border p-4"
                >
                  <div>
                    <p className="text-sm font-semibold text-foreground">
                      {p.businessName || p.fullName}
                    </p>
                    <p className="text-xs text-muted">
                      {p.email} · {p.experienceYears} yrs exp
                    </p>
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {p.services.slice(0, 3).map((s) => (
                      <Badge key={s.id} variant="default">
                        {s.name}
                      </Badge>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          )}
        </Card>
      )}

      {/* Disputes Overview */}
      {activeTab === "disputes" && (
        <Card className="p-6">
          <h2 className="text-base font-semibold tracking-tight text-foreground">
            Service Disputes
          </h2>
          {disputes.length === 0 ? (
            <p className="mt-4 text-sm text-muted">
              {offline ? "Connect to the backend API to view disputes." : "No disputes raised."}
            </p>
          ) : (
            <div className="mt-4 space-y-3">
              {disputes.map((d) => (
                <div key={d.id} className="rounded-xl border border-border p-4">
                  <div className="flex items-center justify-between gap-2">
                    <p className="text-sm font-semibold text-foreground">
                      Dispute #{d.id}
                      {d.job?.id ? ` · Job #${d.job.id}` : ""}
                    </p>
                    <Badge variant={d.status === "OPEN" ? "warning" : "success"}>
                      {d.status}
                    </Badge>
                  </div>
                  <p className="mt-1.5 text-sm text-muted">{d.reason}</p>
                  {d.raisedBy?.fullName && (
                    <p className="mt-1 text-xs text-muted">Raised by: {d.raisedBy.fullName}</p>
                  )}
                </div>
              ))}
            </div>
          )}
        </Card>
      )}
    </DashboardShell>
  );
}
