"use client";

import { useEffect, useState } from "react";
import { DashboardShell } from "@/components/shared/DashboardShell";
import { Card } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { PROFESSIONAL_NAV } from "@/config/professionalNav";
import { PLATFORM_FEE_RATE, formatINR, proStore } from "@/data/professionalMock";
import { transactionApi } from "@/services/transactionApi";
import { Payout } from "@/types/professional";

export default function ProfessionalEarningsPage() {
  const [payouts, setPayouts] = useState<Payout[]>([]);

  useEffect(() => {
    let active = true;
    const syncLocal = () => {
      if (active) setPayouts(proStore.getPayouts());
    };

    const loadFromApi = async () => {
      try {
        const jobs = await transactionApi.getProfessionalJobs();
        if (!active) return;
        const completed = jobs.filter((j) => j.status === "COMPLETED" || j.status === "CLOSED");
        setPayouts(
          completed.map((j) => {
            const fee = Math.round(j.agreedTotal * PLATFORM_FEE_RATE);
            return {
              id: j.id,
              jobId: j.id,
              customerName: j.customerName,
              serviceName: j.serviceName,
              grossAmount: j.agreedTotal,
              platformFeeRate: PLATFORM_FEE_RATE,
              platformFee: fee,
              netPayout: j.agreedTotal - fee,
              status: "PAID",
              paidDate: j.completedAt ? j.completedAt.split("T")[0] : "Settled",
            };
          })
        );
      } catch {
        syncLocal();
      }
    };

    void loadFromApi();
    window.addEventListener("llh-pro-store-updated", syncLocal);
    return () => {
      active = false;
      window.removeEventListener("llh-pro-store-updated", syncLocal);
    };
  }, []);

  const totalGross = payouts.reduce((sum, p) => sum + p.grossAmount, 0);
  const totalFees = payouts.reduce((sum, p) => sum + p.platformFee, 0);
  const totalNet = payouts.reduce((sum, p) => sum + p.netPayout, 0);

  return (
    <DashboardShell
      title="Earnings & Payouts"
      requiredRole="PROFESSIONAL"
      navItems={PROFESSIONAL_NAV}
    >
      <div className="grid gap-4 sm:grid-cols-3">
        <Card>
          <p className="text-xs font-medium text-muted">Gross Revenue</p>
          <p className="mt-1 text-2xl font-bold text-foreground">{formatINR(totalGross)}</p>
        </Card>
        <Card>
          <p className="text-xs font-medium text-muted">
            Platform Fee ({Math.round(PLATFORM_FEE_RATE * 100)}% Pro-Fair)
          </p>
          <p className="mt-1 text-2xl font-bold text-amber-700">- {formatINR(totalFees)}</p>
          <p className="mt-1 text-[11px] text-muted">vs. 26–30% on national apps</p>
        </Card>
        <Card>
          <p className="text-xs font-medium text-muted">Net Earnings Paid</p>
          <p className="mt-1 text-2xl font-bold text-emerald-700">{formatINR(totalNet)}</p>
        </Card>
      </div>

      <Card>
        <h2 className="text-base font-bold text-foreground">Completed Job Payout History</h2>
        <div className="mt-4 overflow-x-auto">
          {payouts.length === 0 ? (
            <p className="py-6 text-center text-sm text-muted">
              No payouts recorded yet. Complete a job with PIN verification to see payouts here.
            </p>
          ) : (
          <table className="w-full min-w-[600px] text-left text-sm">
            <thead>
              <tr className="border-b border-border text-xs text-muted">
                <th className="py-2 pr-4">Date</th>
                <th className="py-2 px-3">Customer / Service</th>
                <th className="py-2 px-3">Gross</th>
                <th className="py-2 px-3">Fee (8%)</th>
                <th className="py-2 px-3">Net Payout</th>
                <th className="py-2 pl-3">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {payouts.map((p) => (
                <tr key={p.id}>
                  <td className="py-3 pr-4 text-xs text-muted">{p.paidDate}</td>
                  <td className="px-3 py-3">
                    <p className="font-medium text-foreground">{p.serviceName}</p>
                    <p className="text-xs text-muted">{p.customerName}</p>
                  </td>
                  <td className="px-3 py-3">{formatINR(p.grossAmount)}</td>
                  <td className="px-3 py-3 text-amber-700">- {formatINR(p.platformFee)}</td>
                  <td className="px-3 py-3 font-bold text-emerald-700">
                    {formatINR(p.netPayout)}
                  </td>
                  <td className="py-3 pl-3">
                    <Badge variant={p.status === "PAID" ? "success" : "warning"}>
                      {p.status}
                    </Badge>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          )}
        </div>
      </Card>
    </DashboardShell>
  );
}
