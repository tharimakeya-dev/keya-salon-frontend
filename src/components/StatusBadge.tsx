import React from "react";

type BadgeVariant =
  | "pending"
  | "confirmed"
  | "cancelled"
  | "paid"
  | "unpaid"
  | "failed"
  | "active"
  | "inactive"
  | "blocked";

const STYLES: Record<BadgeVariant, string> = {
  pending: "bg-amber-50 text-amber-800 border-amber-200",
  confirmed: "bg-emerald-50 text-emerald-800 border-emerald-200",
  cancelled: "bg-rose-50 text-rose-800 border-rose-200",
  paid: "bg-emerald-50 text-emerald-800 border-emerald-200",
  unpaid: "bg-slate-100 text-slate-700 border-slate-200",
  failed: "bg-rose-50 text-rose-800 border-rose-200",
  active: "bg-emerald-50 text-emerald-800 border-emerald-200",
  inactive: "bg-slate-100 text-slate-600 border-slate-200",
  blocked: "bg-rose-50 text-rose-800 border-rose-200",
};

export function StatusBadge({ status }: { status: string }) {
  const key = status.toLowerCase() as BadgeVariant;
  const style = STYLES[key] || "bg-slate-100 text-slate-700 border-slate-200";

  return (
    <span
      className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-semibold capitalize ${style}`}
    >
      {status}
    </span>
  );
}
