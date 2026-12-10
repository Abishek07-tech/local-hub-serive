"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { ReactNode, useEffect } from "react";
import { useAuth } from "@/providers/AuthProvider";
import { UserRole } from "@/types/auth";
import { Badge } from "@/components/ui/Badge";

interface NavItem {
  label: string;
  href: string;
}

interface DashboardShellProps {
  title: string;
  requiredRole: UserRole;
  navItems: NavItem[];
  children: ReactNode;
}

export function DashboardShell({ title, requiredRole, navItems, children }: DashboardShellProps) {
  const { user, isLoading, getDashboardPath } = useAuth();
  const router = useRouter();
  const pathname = usePathname();

  useEffect(() => {
    if (!isLoading) {
      if (!user) {
        router.replace("/login");
      } else if (!user.roles.includes(requiredRole)) {
        router.replace(getDashboardPath(user.roles));
      }
    }
  }, [user, isLoading, requiredRole, router, getDashboardPath]);

  if (isLoading || !user || !user.roles.includes(requiredRole)) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center text-sm text-muted">
        Loading dashboard...
      </div>
    );
  }

  return (
    <div className="mx-auto flex max-w-7xl flex-col gap-6 px-4 py-8 sm:px-6 lg:flex-row lg:px-8">
      <aside className="w-full shrink-0 lg:w-64">
        <div className="rounded-xl border border-border bg-surface p-4 shadow-sm">
          <div className="mb-4 border-b border-border pb-4">
            <p className="text-sm font-semibold text-foreground">{user.fullName}</p>
            <p className="text-xs text-muted">{user.email}</p>
            <div className="mt-2 flex flex-wrap gap-1">
              {user.roles.map((r) => (
                <Badge key={r} variant="primary">
                  {r}
                </Badge>
              ))}
            </div>
          </div>
          <nav className="space-y-1">
            {navItems.map((item) => {
              const active = pathname === item.href;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`block rounded-lg px-3 py-2 text-sm font-medium transition-colors ${
                    active
                      ? "bg-primary/10 text-primary"
                      : "text-muted hover:bg-slate-50 hover:text-foreground"
                  }`}
                >
                  {item.label}
                </Link>
              );
            })}
          </nav>
        </div>
      </aside>
      <main className="flex-1 space-y-6">
        <h1 className="text-2xl font-bold text-foreground">{title}</h1>
        {children}
      </main>
    </div>
  );
}

