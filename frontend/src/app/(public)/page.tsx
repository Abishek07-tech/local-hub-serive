"use client";

import { useRouter } from "next/navigation";
import { FormEvent, useEffect, useState } from "react";
import { useAuth } from "@/providers/AuthProvider";

const COIMBATORE_LOCALITIES = [
  "RS Puram",
  "Peelamedu",
  "Saibaba Colony",
  "Saravanampatti",
  "Gandhipuram",
  "Race Course",
  "Vadavalli",
];

export default function PublicHomePage() {
  const { user, getDashboardPath } = useAuth();
  const router = useRouter();
  const [showChoiceModal, setShowChoiceModal] = useState(false);
  const [searchMode, setSearchMode] = useState<"RENT" | "SERVICES">("RENT");
  const [selectedLocality, setSelectedLocality] = useState("");

  useEffect(() => {
    if (user) {
      router.replace(getDashboardPath(user.roles));
    }
  }, [user, router, getDashboardPath]);

  if (user) {
    return null;
  }

  const handleChoice = (targetPath: string) => {
    setShowChoiceModal(false);
    router.push(targetPath);
  };

  const handleHeroSearch = (e: FormEvent) => {
    e.preventDefault();
    if (searchMode === "SERVICES") {
      router.push("/services");
      return;
    }
    const params = new URLSearchParams();
    if (selectedLocality) params.set("locality", selectedLocality);
    params.set("purpose", "RENT");
    const qs = params.toString();
    router.push(qs ? `/properties?${qs}` : "/properties");
  };

  return (
    <main className="flex min-h-[calc(100vh-8.5rem)] flex-col justify-between bg-white text-[#101B45]">
      {/* Hero Section */}
      <section className="relative w-full overflow-hidden bg-gradient-to-r from-white via-white to-[#F8FAFF]">
        <div className="mx-auto grid max-w-7xl grid-cols-1 items-center gap-10 px-4 py-12 sm:px-6 lg:grid-cols-12 lg:px-8 lg:py-16">
          <div className="z-10 flex flex-col items-start gap-4 lg:col-span-7">
            <span className="inline-flex items-center gap-2 rounded-full border border-[#DEE2F3] bg-[#EAF2FF] px-3.5 py-1.5 text-xs font-semibold text-[#1260D8]">
              <svg className="h-4 w-4" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                <path d="M12 2L14.8 4.2L18.4 3.8L19.4 7.3L22.5 9.1L21.3 12.5L22.5 15.9L19.4 17.7L18.4 21.2L14.8 20.8L12 23L9.2 20.8L5.6 21.2L4.6 17.7L1.5 15.9L2.7 12.5L1.5 9.1L4.6 7.3L5.6 3.8L9.2 4.2L12 2ZM10.5 16.2L17 9.7L15.6 8.3L10.5 13.4L8.4 11.3L7 12.7L10.5 16.2Z" />
              </svg>
              <span>Your Trusted Living Partner</span>
            </span>

            <h1 className="text-4xl font-extrabold leading-tight tracking-tight text-[#101B45] md:text-5xl">
              One Platform.
              <br />
              Complete <span className="text-[#1260D8]">Living Support.</span>
            </h1>

            <p className="max-w-prose text-base leading-relaxed text-[#424654]">
              Find a rental home, book trusted local services, and manage your home maintenance —
              all in one place.
            </p>

            <form
              onSubmit={handleHeroSearch}
              className="mt-2 w-full max-w-2xl rounded-2xl border border-[#DEE2F3] bg-white p-3 shadow-sm"
            >
              <div className="mb-2.5 flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setSearchMode("RENT")}
                  className={`cursor-pointer rounded-full px-3.5 py-1 text-xs font-semibold transition-colors ${
                    searchMode === "RENT"
                      ? "bg-[#1260D8] text-white"
                      : "bg-[#F8FAFF] text-[#424654] hover:bg-[#EAF2FF]"
                  }`}
                >
                  Rent a Home
                </button>
                <button
                  type="button"
                  onClick={() => setSearchMode("SERVICES")}
                  className={`cursor-pointer rounded-full px-3.5 py-1 text-xs font-semibold transition-colors ${
                    searchMode === "SERVICES"
                      ? "bg-[#1260D8] text-white"
                      : "bg-[#F8FAFF] text-[#424654] hover:bg-[#EAF2FF]"
                  }`}
                >
                  Book Services
                </button>
              </div>
              <div className="flex flex-col gap-2.5 sm:flex-row">
                <select
                  aria-label="Coimbatore Locality"
                  value={selectedLocality}
                  onChange={(e) => setSelectedLocality(e.target.value)}
                  className="flex-1 rounded-lg border border-[#DEE2F3] bg-[#F8FAFF] px-3.5 py-2.5 text-sm text-[#101B45] focus:border-[#1260D8] focus:outline-none"
                >
                  <option value="">All Coimbatore Localities</option>
                  {COIMBATORE_LOCALITIES.map((loc) => (
                    <option key={loc} value={loc}>
                      {loc}
                    </option>
                  ))}
                </select>
                <button
                  type="submit"
                  className="inline-flex cursor-pointer items-center justify-center gap-2 rounded-lg bg-[#1260D8] px-6 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#001945]"
                >
                  <span>{searchMode === "RENT" ? "Search Homes" : "Find Professionals"}</span>
                  <span aria-hidden="true">→</span>
                </button>
              </div>
            </form>

            <div className="pt-1">
              <button
                type="button"
                onClick={() => setShowChoiceModal(true)}
                className="inline-flex cursor-pointer items-center gap-1.5 text-sm font-semibold text-[#1260D8] hover:underline"
              >
                <span>Or explore all options</span>
                <span aria-hidden="true">→</span>
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* How It Works Section */}
      <section aria-label="How It Works" className="w-full bg-white">
        <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
          <h2 className="text-center text-xl font-bold text-[#101B45]">How It Works</h2>
          <div className="mt-6 flex flex-col items-center justify-between gap-4 md:flex-row">
            {[
              { title: "Search", desc: "Find what you need, homes or services." },
              { title: "Book", desc: "Confirm your booking with ease." },
              { title: "Track", desc: "Monitor progress in real time." },
              { title: "Enjoy", desc: "A well-maintained and happy home." },
            ].map((step, idx) => (
              <div key={step.title} className="flex flex-1 items-center gap-4">
                <div className="flex flex-1 flex-col items-center px-2 text-center">
                  <div className="flex h-11 w-11 items-center justify-center rounded-full border border-[#1260D8]/30 bg-[#F8FAFF] text-sm font-bold text-[#1260D8]">
                    {idx + 1}
                  </div>
                  <h3 className="mt-2 text-base font-bold text-[#101B45]">{step.title}</h3>
                  <p className="mt-1 text-sm text-[#424654]">{step.desc}</p>
                </div>
                {idx < 3 && (
                  <span className="hidden shrink-0 text-xl text-[#DEE2F3] md:inline-flex" aria-hidden="true">
                    →
                  </span>
                )}
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Bottom Trust Banner with Coimbatore Silhouette */}
      <section className="relative w-full overflow-hidden border-t border-[#DEE2F3] bg-[#EAF2FF]">
        <div className="relative z-10 mx-auto flex max-w-7xl flex-col items-center gap-1 px-4 pb-14 pt-8 text-center sm:px-6 lg:px-8">
          <h2 className="text-xl font-bold text-[#101B45]">Proudly serving Coimbatore</h2>
          <p className="text-sm text-[#424654]">
            Trusted by residents, tenants and homeowners.
          </p>
        </div>
        <svg
          className="pointer-events-none absolute inset-x-0 bottom-0 h-14 w-full text-[#1260D8]/10"
          viewBox="0 0 1440 80"
          preserveAspectRatio="none"
          fill="currentColor"
          aria-hidden="true"
        >
          <path
            d="M0 80V54C110 42 210 26 330 34C440 41 530 58 660 44C780 31 890 18 1020 30C1140 41 1280 28 1440 42V80H0Z"
            opacity="0.55"
          />
          <path d="M0 80V66H64V52H96V66H132V42H164V48H188V66H236V36H268V66H310V50H352V66H404V44H428V28L438 18L448 28V44H470V66H520V48H562V66H612V40H654V56H688V66H744V34H786V66H834V52H876V66H920V38H964V66H1012V46H1054V66H1104V32H1148V50H1184V66H1236V44H1280V66H1330V48H1378V66H1440V80H0Z" />
        </svg>
      </section>

      {/* Get Started Choice Modal */}
      {showChoiceModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#101B45]/50 px-4">
          <div className="w-full max-w-4xl rounded-2xl border border-[#DEE2F3] bg-white p-8 shadow-xl">
            <h2 className="text-2xl font-bold text-[#101B45]">What would you like to do?</h2>
            <p className="mt-1.5 text-base text-[#424654]">
              Explore available places, homes, and trusted local services.
            </p>

            <div className="mt-6 grid gap-5 sm:grid-cols-2">
              <button
                type="button"
                onClick={() => handleChoice("/properties")}
                className="flex cursor-pointer flex-col items-start rounded-xl border border-[#DEE2F3] bg-[#F8FAFF] p-6 text-left transition-colors hover:border-[#1260D8] hover:bg-[#EAF2FF]"
              >
                <span className="text-lg font-bold text-[#101B45]">Find a Place &amp; Home</span>
                <span className="mt-2 text-sm leading-relaxed text-[#424654]">
                  Browse available places, clear pricing, galleries, floor plans, and direct owner contacts
                </span>
              </button>

              <button
                type="button"
                onClick={() => handleChoice("/services")}
                className="flex cursor-pointer flex-col items-start rounded-xl border border-[#DEE2F3] bg-[#F8FAFF] p-6 text-left transition-colors hover:border-[#1260D8] hover:bg-[#EAF2FF]"
              >
                <span className="text-lg font-bold text-[#101B45]">Find a Professional</span>
                <span className="mt-2 text-sm leading-relaxed text-[#424654]">
                  Book local technicians &amp; home service experts
                </span>
              </button>
            </div>

            <button
              type="button"
              onClick={() => setShowChoiceModal(false)}
              className="mt-6 w-full cursor-pointer py-2 text-sm font-medium text-[#737785] hover:text-[#101B45]"
            >
              Close
            </button>
          </div>
        </div>
      )}
    </main>
  );
}
