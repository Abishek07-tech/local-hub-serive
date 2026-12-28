"use client";

import { ReactNode, useEffect, useState } from "react";
import { AvailabilityStatus } from "@/types/professional";
import { proStore } from "@/data/professionalMock";

export default function ProfessionalLayout({ children }: { children: ReactNode }) {
  const [availability, setAvailability] = useState<AvailabilityStatus>("AVAILABLE");

  useEffect(() => {
    const sync = () => setAvailability(proStore.getProfile().availability);
    sync();
    window.addEventListener("llh-pro-store-updated", sync);
    return () => window.removeEventListener("llh-pro-store-updated", sync);
  }, []);

  const handleToggle = () => {
    const next: AvailabilityStatus = availability === "AVAILABLE" ? "BUSY" : "AVAILABLE";
    const profile = proStore.getProfile();
    proStore.saveProfile({ ...profile, availability: next });
    setAvailability(next);
  };

  return (
    <div>
      {/* Quick Availability Bar */}
      <div className="border-b border-border bg-surface/90 backdrop-blur">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-2 px-4 py-2.5 sm:px-6 lg:px-8">
          <div className="flex items-center gap-2 text-xs font-medium text-muted">
            <span
              className={`inline-block h-2.5 w-2.5 rounded-full ${
                availability === "AVAILABLE" ? "bg-emerald-500" : "bg-amber-500"
              }`}
            />
            <span>
              Professional Portal • Status:{" "}
              <strong className={availability === "AVAILABLE" ? "text-emerald-700" : "text-amber-700"}>
                {availability === "AVAILABLE" ? "Available for Bookings" : "Busy / Paused"}
              </strong>
            </span>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleToggle}
              className={`cursor-pointer rounded-full border px-3.5 py-1 text-xs font-semibold transition ${
                availability === "AVAILABLE"
                  ? "border-emerald-300 bg-emerald-50 text-emerald-800 hover:bg-emerald-100"
                  : "border-amber-300 bg-amber-50 text-amber-800 hover:bg-amber-100"
              }`}
            >
              {availability === "AVAILABLE" ? "Switch to Busy" : "Switch to Available"}
            </button>
            <button
              type="button"
              onClick={() => proStore.resetDemoState()}
              className="cursor-pointer rounded-full border border-border bg-surface px-3 py-1 text-xs font-medium text-muted transition hover:border-danger/40 hover:text-danger"
              title="Reset bookings, quotes, jobs, payouts & profile to demo defaults"
            >
              Reset Demo State
            </button>
          </div>
        </div>
      </div>

      {children}
    </div>
  );
}

