"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { useAuth } from "@/providers/AuthProvider";

export default function PublicHomePage() {
  const { user } = useAuth();
  const router = useRouter();
  const [showAuthModal, setShowAuthModal] = useState(false);

  const handleCardClick = (targetPath: string) => {
    if (user) {
      router.push(targetPath);
    } else {
      setShowAuthModal(true);
    }
  };

  return (
    <main className="flex min-h-[calc(100vh-8.5rem)] flex-col justify-between bg-white text-[#101B45]">
      {/* Hero Section */}
      <section className="relative w-full overflow-hidden bg-gradient-to-r from-white via-white to-[#F8FAFF]">
        <div className="mx-auto grid max-w-7xl grid-cols-1 items-center gap-10 px-4 py-12 sm:px-6 lg:grid-cols-12 lg:px-8 lg:py-16">
          {/* Left Side */}
          <div className="z-10 flex flex-col items-start gap-4 lg:col-span-6">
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

            <div className="flex flex-wrap items-center gap-4 pt-1">
              <Link
                href="/login"
                className="inline-flex items-center justify-center gap-2 rounded-lg bg-[#1260D8] px-6 py-3 text-sm font-semibold text-white transition-colors hover:bg-[#001945]"
              >
                <span>Login</span>
              </Link>

              <Link
                href="/register"
                className="inline-flex items-center justify-center gap-2 rounded-lg border border-[#DEE2F3] bg-white px-6 py-3 text-sm font-semibold text-[#1260D8] transition-colors hover:bg-[#EAF2FF]"
              >
                <span>Get Started</span>
                <span aria-hidden="true">→</span>
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Three Core Feature Cards */}
      <section aria-label="Core Services" className="w-full bg-white">
        <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 items-stretch gap-6 md:grid-cols-3">
            <button
              type="button"
              onClick={() => handleCardClick("/properties")}
              className="group flex h-full w-full cursor-pointer items-center justify-between gap-4 rounded-xl border border-[#DEE2F3] bg-[#F8FAFF] p-6 text-left transition-colors hover:border-[#1260D8] hover:bg-[#EAF2FF]"
            >
              <div className="flex items-start gap-4">
                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg bg-[#EAF2FF] text-[#1260D8]">
                  <svg className="h-6 w-6" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                    <path d="M10 20v-6h4v6h5v-8h3L12 3 2 12h3v8z" />
                  </svg>
                </div>
                <div className="flex flex-col gap-1">
                  <h2 className="text-lg font-bold text-[#101B45]">Find a Place</h2>
                  <p className="text-sm leading-relaxed text-[#424654]">
                    Search verified rental properties by locality and budget with full upfront cost
                    breakdown.
                  </p>
                </div>
              </div>
              <span className="shrink-0 text-[#737785] transition-colors group-hover:text-[#1260D8]">
                →
              </span>
            </button>

            <button
              type="button"
              onClick={() => handleCardClick("/services")}
              className="group flex h-full w-full cursor-pointer items-center justify-between gap-4 rounded-xl border border-[#DEE2F3] bg-[#F8FAFF] p-6 text-left transition-colors hover:border-[#1260D8] hover:bg-[#EAF2FF]"
            >
              <div className="flex items-start gap-4">
                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg bg-[#EAF2FF] text-[#1260D8]">
                  <svg className="h-6 w-6" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                    <path d="M22.7 19l-9.1-9.1c.9-2.3.4-5-1.5-6.9-2-2-5-2.4-7.4-1.3L9 6 6 9 1.6 4.7C.4 7.1.9 10.1 2.9 12.1c1.9 1.9 4.6 2.4 6.9 1.5l9.1 9.1c.4.4 1 .4 1.4 0l2.3-2.3c.5-.4.5-1.1.1-1.4z" />
                  </svg>
                </div>
                <div className="flex flex-col gap-1">
                  <h2 className="text-lg font-bold text-[#101B45]">Find a Professional</h2>
                  <p className="text-sm leading-relaxed text-[#424654]">
                    Discover local electricians, plumbers, carpenters and technicians.
                  </p>
                </div>
              </div>
              <span className="shrink-0 text-[#737785] transition-colors group-hover:text-[#1260D8]">
                →
              </span>
            </button>

            <button
              type="button"
              onClick={() => handleCardClick("/owner/passport")}
              className="group flex h-full w-full cursor-pointer items-center justify-between gap-4 rounded-xl border border-[#DEE2F3] bg-[#F8FAFF] p-6 text-left transition-colors hover:border-[#1260D8] hover:bg-[#EAF2FF]"
            >
              <div className="flex items-start gap-4">
                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg bg-[#F7EDFF] text-[#6D28D9]">
                  <svg className="h-6 w-6" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                    <path d="M19 3h-4.18C14.4 1.84 13.3 1 12 1c-1.3 0-2.4.84-2.82 2H5c-1.1 0-2 .9-2 2v14c0 1.1.9 2 2 2h14c1.1 0 2-.9 2-2V5c0-1.1-.9-2-2-2zm-7 0c.55 0 1 .45 1 1s-.45 1-1 1-1-.45-1-1 .45-1 1-1zm2 14H7v-2h7v2zm3-4H7v-2h10v2zm0-4H7V7h10v2z" />
                  </svg>
                </div>
                <div className="flex flex-col gap-1">
                  <h2 className="text-lg font-bold text-[#101B45]">Manage Your Living</h2>
                  <p className="text-sm leading-relaxed text-[#424654]">
                    Keep a Digital Home Passport with repairs, documents and maintenance history.
                  </p>
                </div>
              </div>
              <span className="shrink-0 text-[#737785] transition-colors group-hover:text-[#1260D8]">
                →
              </span>
            </button>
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
      {/* Auth Required Popup Modal */}
      {showAuthModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#101B45]/50 px-4">
          <div className="w-full max-w-md rounded-2xl border border-[#DEE2F3] bg-white p-6 shadow-xl">
            <h2 className="text-xl font-bold text-[#101B45]">Create an account to explore</h2>
            <p className="mt-2 text-sm text-[#424654]">
              Please create a free account or log in first to browse properties, book local
              professionals, and manage your Digital Home Passport.
            </p>
            <div className="mt-6 flex flex-wrap gap-3">
              <Link
                href="/register"
                className="inline-flex flex-1 items-center justify-center rounded-lg bg-[#1260D8] px-4 py-2.5 text-sm font-semibold text-white hover:bg-[#001945]"
              >
                Create Account
              </Link>
              <Link
                href="/login"
                className="inline-flex flex-1 items-center justify-center rounded-lg border border-[#DEE2F3] bg-white px-4 py-2.5 text-sm font-semibold text-[#1260D8] hover:bg-[#EAF2FF]"
              >
                Log In
              </Link>
            </div>
            <button
              type="button"
              onClick={() => setShowAuthModal(false)}
              className="mt-3 w-full cursor-pointer py-1.5 text-xs font-medium text-[#737785] hover:text-[#101B45]"
            >
              Close
            </button>
          </div>
        </div>
      )}
    </main>
  );
}
