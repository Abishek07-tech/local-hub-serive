"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useAuth } from "@/providers/AuthProvider";
import { Button } from "@/components/ui/Button";

export function Navbar() {
  const { user, activeRole, logout, switchOrAddRole, getDashboardPath } = useAuth();
  const router = useRouter();

  const handleLogout = () => {
    logout();
    router.push("/login");
  };

  const handleRoleSwitch = async (role: "CUSTOMER" | "OWNER" | "PROFESSIONAL") => {
    try {
      await switchOrAddRole(role);
    } catch {
      // Navigate to the selected role dashboard even if backend role sync fails
    }
    router.push(getDashboardPath([role]));
  };

  return (
    <header className="sticky top-0 z-40 border-b border-border bg-surface/95 backdrop-blur">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        <div className="flex items-center gap-8">
          <Link href="/" className="flex items-center gap-2 text-lg font-bold text-foreground">
            <span className="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-primary text-sm font-bold text-white">
              LH
            </span>
            <span>Local Living Hub</span>
          </Link>
          <nav className="hidden items-center gap-5 text-sm font-medium text-muted md:flex">
            <Link href="/properties" className="hover:text-foreground">
              Explore Homes
            </Link>
            <Link href="/services" className="hover:text-foreground">
              Services
            </Link>
          </nav>
        </div>

        <div className="flex items-center gap-3">
          {user && (
            <>
              <select
                aria-label="Switch Role"
                value={activeRole ?? ""}
                onChange={(e) => {
                  const val = e.target.value as "CUSTOMER" | "OWNER" | "PROFESSIONAL" | "";
                  if (val) void handleRoleSwitch(val);
                }}
                className="rounded-lg border border-border bg-surface px-2.5 py-1.5 text-xs font-medium text-foreground"
              >
                <option value="" disabled>
                  Switch Role
                </option>
                <option value="CUSTOMER">Customer</option>
                <option value="OWNER">Owner</option>
                <option value="PROFESSIONAL">Professional</option>
              </select>
              <Link href={getDashboardPath()}>
                <Button variant="outline" size="sm">
                  Dashboard
                </Button>
              </Link>
              <Button variant="ghost" size="sm" onClick={handleLogout}>
                Sign Out
              </Button>
            </>
          )}
        </div>
      </div>
    </header>
  );
}

