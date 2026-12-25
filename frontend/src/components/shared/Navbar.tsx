"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { useAuth } from "@/providers/AuthProvider";
import { Button } from "@/components/ui/Button";

export function Navbar() {
  const { user, activeRole, logout, switchOrAddRole, getDashboardPath } = useAuth();
  const router = useRouter();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const handleLogout = () => {
    setMobileMenuOpen(false);
    logout();
    router.push("/login");
  };

  const handleRoleSwitch = async (role: "CUSTOMER" | "OWNER" | "PROFESSIONAL") => {
    try {
      await switchOrAddRole(role);
    } catch {
      // Navigate to the selected role dashboard even if backend role sync fails
    }
    setMobileMenuOpen(false);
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

        <div className="hidden items-center gap-3 md:flex">
          {user ? (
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
          ) : (
            <>
              <Link href="/login">
                <Button variant="ghost" size="sm">
                  Sign In
                </Button>
              </Link>
              <Link href="/register">
                <Button size="sm">Register</Button>
              </Link>
            </>
          )}
        </div>

        <button
          type="button"
          onClick={() => setMobileMenuOpen((prev) => !prev)}
          aria-label={mobileMenuOpen ? "Close menu" : "Open menu"}
          aria-expanded={mobileMenuOpen}
          className="inline-flex h-10 w-10 cursor-pointer items-center justify-center rounded-lg border border-border text-foreground hover:bg-slate-50 md:hidden"
        >
          {mobileMenuOpen ? (
            <svg className="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M6 6l12 12M18 6L6 18" strokeLinecap="round" />
            </svg>
          ) : (
            <svg className="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M4 6h16M4 12h16M4 18h16" strokeLinecap="round" />
            </svg>
          )}
        </button>
      </div>

      {mobileMenuOpen && (
        <div className="border-t border-border bg-surface px-4 pb-4 pt-3 md:hidden">
          <nav className="flex flex-col gap-1 text-sm font-medium">
            <Link
              href="/properties"
              onClick={() => setMobileMenuOpen(false)}
              className="rounded-lg px-3 py-2.5 text-foreground hover:bg-slate-50"
            >
              Explore Homes
            </Link>
            <Link
              href="/services"
              onClick={() => setMobileMenuOpen(false)}
              className="rounded-lg px-3 py-2.5 text-foreground hover:bg-slate-50"
            >
              Services
            </Link>
          </nav>

          <div className="mt-3 flex flex-col gap-2 border-t border-border pt-3">
            {user ? (
              <>
                <select
                  aria-label="Switch Role"
                  value={activeRole ?? ""}
                  onChange={(e) => {
                    const val = e.target.value as "CUSTOMER" | "OWNER" | "PROFESSIONAL" | "";
                    if (val) void handleRoleSwitch(val);
                  }}
                  className="w-full rounded-lg border border-border bg-surface px-3 py-2 text-sm font-medium text-foreground"
                >
                  <option value="" disabled>
                    Switch Role
                  </option>
                  <option value="CUSTOMER">Customer</option>
                  <option value="OWNER">Owner</option>
                  <option value="PROFESSIONAL">Professional</option>
                </select>
                <Link href={getDashboardPath()} onClick={() => setMobileMenuOpen(false)}>
                  <Button variant="outline" size="sm" className="w-full">
                    Dashboard
                  </Button>
                </Link>
                <Button variant="ghost" size="sm" className="w-full" onClick={handleLogout}>
                  Sign Out
                </Button>
              </>
            ) : (
              <div className="grid grid-cols-2 gap-2">
                <Link href="/login" onClick={() => setMobileMenuOpen(false)}>
                  <Button variant="outline" size="sm" className="w-full">
                    Sign In
                  </Button>
                </Link>
                <Link href="/register" onClick={() => setMobileMenuOpen(false)}>
                  <Button size="sm" className="w-full">
                    Register
                  </Button>
                </Link>
              </div>
            )}
          </div>
        </div>
      )}
    </header>
  );
}

