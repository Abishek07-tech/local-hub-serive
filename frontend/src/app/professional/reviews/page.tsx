"use client";

import { useEffect, useState } from "react";
import { DashboardShell } from "@/components/shared/DashboardShell";
import { Card } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { PROFESSIONAL_NAV } from "@/config/professionalNav";
import { proStore } from "@/data/professionalMock";
import { recordsApi } from "@/services/recordsApi";
import { serviceApi } from "@/services/serviceApi";
import { ProfessionalProfile, ProfessionalReview } from "@/types/professional";

export default function ProfessionalReviewsPage() {
  const [reviews, setReviews] = useState<ProfessionalReview[]>([]);
  const [profile, setProfile] = useState<ProfessionalProfile | null>(null);

  useEffect(() => {
    let active = true;
    const loadFromApi = async () => {
      try {
        const myProfile = await serviceApi.getMyProfile();
        const apiReviews = await recordsApi.getProfessionalReviews(myProfile.id);
        if (!active) return;
        setProfile(proStore.getProfile());
        setReviews(
          apiReviews.map((r) => ({
            id: r.id,
            customerName: r.customerName,
            serviceName: "Verified Service Job",
            locality: "Coimbatore",
            rating: r.rating,
            comment: r.comment ?? "Great service!",
            tags: ["Verified Job"],
            createdAt: r.createdAt.split("T")[0],
          }))
        );
      } catch {
        if (!active) return;
        setReviews(proStore.getReviews());
        setProfile(proStore.getProfile());
      }
    };
    void loadFromApi();
    return () => {
      active = false;
    };
  }, []);

  const average =
    reviews.length > 0
      ? (reviews.reduce((sum, r) => sum + r.rating, 0) / reviews.length).toFixed(1)
      : "0.0";

  return (
    <DashboardShell
      title="Reviews & Reputation"
      requiredRole="PROFESSIONAL"
      navItems={PROFESSIONAL_NAV}
    >
      <div className="grid gap-4 sm:grid-cols-3">
        <Card>
          <p className="text-xs font-medium text-muted">Overall Star Rating</p>
          <p className="mt-1 text-3xl font-bold text-foreground">★ {average}</p>
          <p className="mt-1 text-xs text-muted">Based on {reviews.length} verified reviews</p>
        </Card>
        <Card>
          <p className="text-xs font-medium text-muted">Trust Badge</p>
          <div className="mt-2">
            <Badge variant={profile?.verificationStatus === "VERIFIED" ? "success" : "warning"}>
              {profile?.verificationStatus === "VERIFIED"
                ? "✓ Verified Local Pro"
                : profile?.verificationStatus ?? "PENDING"}
            </Badge>
          </div>
          <p className="mt-1 text-xs text-muted">Shown to Coimbatore customers</p>
        </Card>
        <Card>
          <p className="text-xs font-medium text-muted">Top Compliments</p>
          <div className="mt-2 flex flex-wrap gap-1.5">
            <Badge variant="primary">On time</Badge>
            <Badge variant="primary">Fair pricing</Badge>
            <Badge variant="primary">Clean work</Badge>
          </div>
        </Card>
      </div>

      <div className="space-y-4">
        <h2 className="text-lg font-bold text-foreground">Customer Feedback</h2>
        {reviews.map((r) => (
          <Card key={r.id}>
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h3 className="font-semibold text-foreground">{r.customerName}</h3>
                <p className="text-xs text-muted">
                  {r.serviceName} • {r.locality} • {r.createdAt}
                </p>
              </div>
              <span className="text-sm font-bold text-amber-500">
                {"★".repeat(r.rating)}
                {"☆".repeat(5 - r.rating)}
              </span>
            </div>
            <p className="mt-3 text-sm text-foreground">{r.comment}</p>
            <div className="mt-3 flex flex-wrap gap-1.5">
              {r.tags.map((tag) => (
                <Badge key={tag} variant="success">{tag}</Badge>
              ))}
            </div>
          </Card>
        ))}
      </div>
    </DashboardShell>
  );
}
