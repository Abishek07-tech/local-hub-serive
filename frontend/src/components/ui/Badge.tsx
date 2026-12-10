import { ReactNode } from "react";

interface BadgeProps {
  variant?: "default" | "success" | "warning" | "danger" | "primary";
  children: ReactNode;
}

const badgeClasses = {
  default: "bg-slate-100 text-slate-700",
  primary: "bg-blue-50 text-primary",
  success: "bg-emerald-50 text-success",
  warning: "bg-amber-50 text-warning",
  danger: "bg-red-50 text-danger",
};

export function Badge({ variant = "default", children }: BadgeProps) {
  return (
    <span
      className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium ${badgeClasses[variant]}`}
    >
      {children}
    </span>
  );
}

