"use client";

import { FormEvent, useEffect, useState } from "react";
import { DashboardShell } from "@/components/shared/DashboardShell";
import { Card } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { PROFESSIONAL_NAV } from "@/config/professionalNav";
import {
  COIMBATORE_LOCALITIES,
  DEFAULT_PROFILE,
  SKILL_OPTIONS,
  proStore,
} from "@/data/professionalMock";
import { ProfessionalProfile } from "@/types/professional";

export default function ProfessionalProfilePage() {
  const [profile, setProfile] = useState<ProfessionalProfile>(DEFAULT_PROFILE);
  const [savedMsg, setSavedMsg] = useState<string | null>(null);

  useEffect(() => {
    const sync = () => setProfile(proStore.getProfile());
    sync();
    window.addEventListener("llh-pro-store-updated", sync);
    return () => window.removeEventListener("llh-pro-store-updated", sync);
  }, []);

  const toggleSkill = (skill: string) => {
    setProfile((prev) => ({
      ...prev,
      skills: prev.skills.includes(skill)
        ? prev.skills.filter((s) => s !== skill)
        : [...prev.skills, skill],
    }));
  };

  const toggleLocality = (locality: string) => {
    setProfile((prev) => ({
      ...prev,
      localities: prev.localities.includes(locality)
        ? prev.localities.filter((l) => l !== locality)
        : [...prev.localities, locality],
    }));
  };

  const updateSchedule = (index: number, field: "enabled" | "startTime" | "endTime", value: boolean | string) => {
    setProfile((prev) => {
      const next = prev.schedule.map((slot, i) =>
        i === index ? { ...slot, [field]: value } : slot
      );
      return { ...prev, schedule: next };
    });
  };

  const handleSave = (e: FormEvent) => {
    e.preventDefault();
    proStore.saveProfile(profile);
    setSavedMsg("Profile, schedule, and availability saved!");
    setTimeout(() => setSavedMsg(null), 3000);
  };

  return (
    <DashboardShell
      title="Profile, Schedule & Verification"
      requiredRole="PROFESSIONAL"
      navItems={PROFESSIONAL_NAV}
    >
      <form onSubmit={handleSave} className="space-y-6">
        {/* Basic Info */}
        <Card>
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="text-base font-bold text-foreground">Basic Details</h2>
            <Badge variant={profile.availability === "AVAILABLE" ? "success" : "warning"}>
              {profile.availability}
            </Badge>
          </div>
          <div className="mt-4 grid gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-medium text-muted">Full Name</label>
              <Input
                value={profile.fullName}
                onChange={(e) => setProfile({ ...profile, fullName: e.target.value })}
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium text-muted">Title / Specialty</label>
              <Input
                value={profile.title}
                onChange={(e) => setProfile({ ...profile, title: e.target.value })}
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium text-muted">Phone Number</label>
              <Input
                value={profile.phone}
                onChange={(e) => setProfile({ ...profile, phone: e.target.value })}
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium text-muted">
                Starting Inspection Fee (₹)
              </label>
              <Input
                type="number"
                min={0}
                value={profile.inspectionFee}
                onChange={(e) => setProfile({ ...profile, inspectionFee: Number(e.target.value) })}
              />
            </div>
          </div>
          <div className="mt-4">
            <label className="mb-1 block text-xs font-medium text-muted">Short Bio</label>
            <textarea
              rows={3}
              value={profile.bio}
              onChange={(e) => setProfile({ ...profile, bio: e.target.value })}
              className="w-full rounded-lg border border-border bg-surface px-3.5 py-2 text-sm"
            />
          </div>
        </Card>

        {/* Skills & Localities */}
        <Card>
          <h2 className="text-base font-bold text-foreground">Skills &amp; Services Offered</h2>
          <div className="mt-3 flex flex-wrap gap-2">
            {SKILL_OPTIONS.map((skill) => {
              const active = profile.skills.includes(skill);
              return (
                <button
                  key={skill}
                  type="button"
                  onClick={() => toggleSkill(skill)}
                  className={`cursor-pointer rounded-full border px-3 py-1.5 text-xs font-medium transition ${
                    active
                      ? "border-primary bg-primary text-white"
                      : "border-border bg-surface text-muted hover:text-foreground"
                  }`}
                >
                  {active ? "✓ " : ""}{skill}
                </button>
              );
            })}
          </div>

          <h2 className="mt-6 text-base font-bold text-foreground">Coimbatore Service Localities</h2>
          <div className="mt-3 flex flex-wrap gap-2">
            {COIMBATORE_LOCALITIES.map((loc) => {
              const active = profile.localities.includes(loc);
              return (
                <button
                  key={loc}
                  type="button"
                  onClick={() => toggleLocality(loc)}
                  className={`cursor-pointer rounded-full border px-3 py-1.5 text-xs font-medium transition ${
                    active
                      ? "border-emerald-600 bg-emerald-600 text-white"
                      : "border-border bg-surface text-muted hover:text-foreground"
                  }`}
                >
                  {active ? "✓ " : ""}{loc}
                </button>
              );
            })}
          </div>
        </Card>

        {/* Working Days & Time Slots */}
        <Card>
          <h2 className="text-base font-bold text-foreground">Working Days &amp; Time Slots</h2>
          <div className="mt-4 divide-y divide-border">
            {profile.schedule.map((slot, idx) => (
              <div
                key={slot.day}
                className="flex flex-wrap items-center justify-between gap-3 py-2.5 text-sm"
              >
                <label className="flex w-32 cursor-pointer items-center gap-2 font-medium text-foreground">
                  <input
                    type="checkbox"
                    checked={slot.enabled}
                    onChange={(e) => updateSchedule(idx, "enabled", e.target.checked)}
                  />
                  {slot.day}
                </label>
                <div className="flex items-center gap-2">
                  <input
                    type="time"
                    disabled={!slot.enabled}
                    value={slot.startTime}
                    onChange={(e) => updateSchedule(idx, "startTime", e.target.value)}
                    className="rounded-lg border border-border bg-surface px-2 py-1 text-xs disabled:opacity-50"
                  />
                  <span className="text-xs text-muted">to</span>
                  <input
                    type="time"
                    disabled={!slot.enabled}
                    value={slot.endTime}
                    onChange={(e) => updateSchedule(idx, "endTime", e.target.value)}
                    className="rounded-lg border border-border bg-surface px-2 py-1 text-xs disabled:opacity-50"
                  />
                </div>
              </div>
            ))}
          </div>
        </Card>

        {/* Verification Upload */}
        <Card>
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="text-base font-bold text-foreground">ID / Licence Verification</h2>
            <Badge
              variant={
                profile.verificationStatus === "VERIFIED"
                  ? "success"
                  : profile.verificationStatus === "PENDING"
                  ? "warning"
                  : "danger"
              }
            >
              {profile.verificationStatus}
            </Badge>
          </div>
          <p className="mt-1 text-xs text-muted">
            Upload Aadhaar, Driving Licence, or Trade Certificate to earn the Verified Pro badge.
          </p>
          <div className="mt-4 flex flex-wrap items-center gap-3">
            <input
              type="file"
              accept=".pdf,.png,.jpg,.jpeg"
              onChange={(e) => {
                const file = e.target.files?.[0];
                if (file) {
                  setProfile({
                    ...profile,
                    idDocumentName: file.name,
                    verificationStatus: "PENDING",
                  });
                }
              }}
              className="text-xs text-muted"
            />
            {profile.idDocumentName && (
              <span className="rounded-lg bg-slate-50 px-3 py-1 text-xs font-medium text-foreground">
                📄 {profile.idDocumentName}
              </span>
            )}
          </div>
        </Card>

        <div className="flex items-center gap-4">
          <Button type="submit">Save Profile &amp; Schedule</Button>
          {savedMsg && <span className="text-sm font-medium text-emerald-700">{savedMsg}</span>}
        </div>
      </form>
    </DashboardShell>
  );
}
