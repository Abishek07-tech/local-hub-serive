"use client";

import { useEffect, useState } from "react";
import { DashboardShell } from "@/components/shared/DashboardShell";
import { Card } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { OWNER_NAV } from "@/data/ownerNav";
import { ownerOpsApi } from "@/services/ownerOpsApi";

interface TenantPayment {
  id: number;
  tenantName: string;
  phone: string;
  propertyTitle: string;
  monthlyAmount: number;
  paidThisMonth: boolean;
}

const DEFAULT_PAYMENTS: TenantPayment[] = [
  {
    id: 1,
    tenantName: "Karthik R",
    phone: "+91 98765 43210",
    propertyTitle: "2BHK Flat in Peelamedu",
    monthlyAmount: 14000,
    paidThisMonth: true,
  },
  {
    id: 2,
    tenantName: "Priya S",
    phone: "+91 98422 11223",
    propertyTitle: "1BHK Studio in Saravanampatti",
    monthlyAmount: 9500,
    paidThisMonth: false,
  },
];

export default function OwnerPaymentsPage() {
  const [payments, setPayments] = useState<TenantPayment[]>(DEFAULT_PAYMENTS);
  const [usingApi, setUsingApi] = useState(false);

  useEffect(() => {
    let active = true;
    void (async () => {
      try {
        const apiPayments = await ownerOpsApi.getPayments();
        if (!active || apiPayments.length === 0) return;
        setUsingApi(true);
        setPayments(
          apiPayments.map((p) => ({
            id: p.id,
            tenantName: p.tenantName,
            phone: p.tenantPhone ?? "",
            propertyTitle: p.propertyTitle,
            monthlyAmount: p.monthlyAmount,
            paidThisMonth: p.paid,
          }))
        );
      } catch {
        // Keep DEFAULT_PAYMENTS fallback when backend is offline
      }
    })();
    return () => {
      active = false;
    };
  }, []);

  const collected = payments.filter((p) => p.paidThisMonth).reduce((s, p) => s + p.monthlyAmount, 0);
  const pending = payments.filter((p) => !p.paidThisMonth).reduce((s, p) => s + p.monthlyAmount, 0);

  const togglePayment = async (id: number) => {
    const target = payments.find((p) => p.id === id);
    const nextPaid = target ? !target.paidThisMonth : true;
    setPayments((prev) =>
      prev.map((p) => (p.id === id ? { ...p, paidThisMonth: nextPaid } : p))
    );
    if (usingApi) {
      try {
        await ownerOpsApi.setPaymentPaid(id, nextPaid);
      } catch {
        // Optimistic update kept
      }
    }
  };

  return (
    <DashboardShell title="Rent & Monthly Payments" requiredRole="OWNER" navItems={OWNER_NAV}>
      <div className="grid gap-4 sm:grid-cols-2">
        <Card className="p-5">
          <p className="text-xs font-semibold uppercase tracking-wider text-muted">
            Collected This Month
          </p>
          <p className="mt-2 text-2xl font-bold text-success">₹{collected}</p>
        </Card>
        <Card className="p-5">
          <p className="text-xs font-semibold uppercase tracking-wider text-muted">
            Pending This Month
          </p>
          <p className="mt-2 text-2xl font-bold text-warning">₹{pending}</p>
        </Card>
      </div>

      <Card className="p-6">
        <h2 className="text-base font-semibold text-foreground">Tenant Rent Status</h2>
        <div className="mt-4 space-y-3">
          {payments.map((t) => {
            const cleanPhone = t.phone.replace(/\D/g, "");
            const waText = encodeURIComponent(
              `Hi ${t.tenantName}, friendly reminder for your ₹${t.monthlyAmount} monthly rent for ${t.propertyTitle}.`
            );
            return (
              <div
                key={t.id}
                className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-border p-4"
              >
                <div>
                  <p className="text-sm font-semibold text-foreground">{t.tenantName}</p>
                  <p className="text-xs text-muted">{t.propertyTitle}</p>
                </div>
                <div className="flex flex-wrap items-center gap-2.5">
                  <span className="text-sm font-bold text-foreground">₹{t.monthlyAmount}/mo</span>
                  <Badge variant={t.paidThisMonth ? "success" : "warning"}>
                    {t.paidThisMonth ? "Paid" : "Pending"}
                  </Badge>
                  {!t.paidThisMonth && (
                    <a
                      href={`https://wa.me/${cleanPhone}?text=${waText}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="rounded-lg border border-border px-2.5 py-1 text-xs font-medium text-primary hover:bg-primary/5"
                    >
                      Remind (WhatsApp)
                    </a>
                  )}
                  <Button size="sm" variant="outline" onClick={() => void togglePayment(t.id)}>
                    {t.paidThisMonth ? "Mark Pending" : "Mark Paid"}
                  </Button>
                </div>
              </div>
            );
          })}
        </div>
      </Card>
    </DashboardShell>
  );
}
