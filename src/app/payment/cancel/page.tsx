"use client";

import React from "react";
import Link from "next/link";
import { XCircle, ArrowLeft } from "lucide-react";
import { MainShell } from "@/components/MainShell";
import { ProtectedRoute } from "@/components/ProtectedRoute";

export default function PaymentCancelPage() {
  return (
    <MainShell>
      <ProtectedRoute allowedRoles={["customer"]}>
        <div className="mx-auto max-w-xl px-4 py-16 sm:px-6">
          <div className="rounded-2xl border border-[#EAE3DC] bg-white p-8 text-center shadow-xs">
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-rose-100 text-rose-700">
              <XCircle className="h-8 w-8" />
            </div>
            <h1 className="mt-4 font-display text-3xl font-bold text-[#1F1A17]">
              Payment Cancelled
            </h1>
            <p className="mt-2 text-sm leading-relaxed text-[#6B5E57]">
              Your Stripe Checkout session was cancelled and no charge was made.
              Your confirmed appointment remains unpaid — you can complete
              payment anytime from My Appointments.
            </p>
            <div className="mt-7 flex flex-wrap justify-center gap-3">
              <Link
                href="/dashboard/customer/appointments"
                className="inline-flex items-center gap-1.5 rounded-xl bg-[#A84A5C] px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-[#8E3B4B]"
              >
                <ArrowLeft className="h-4 w-4" />
                Return to My Appointments
              </Link>
              <Link
                href="/services"
                className="rounded-xl border border-[#EAE3DC] px-5 py-2.5 text-sm font-semibold text-[#1F1A17] hover:bg-[#FAF8F5]"
              >
                Browse Services
              </Link>
            </div>
          </div>
        </div>
      </ProtectedRoute>
    </MainShell>
  );
}
