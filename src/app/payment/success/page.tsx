"use client";

import React, { Suspense, useEffect, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { CheckCircle2, Clock, ArrowRight, RefreshCw } from "lucide-react";
import { MainShell } from "@/components/MainShell";
import { ProtectedRoute } from "@/components/ProtectedRoute";
import { LoadingSpinner } from "@/components/LoadingSpinner";
import { StatusBadge } from "@/components/StatusBadge";
import { apiRequest } from "@/lib/api";
import type { Transaction } from "@/types";

function PaymentSuccessContent() {
  const searchParams = useSearchParams();
  const sessionId = searchParams.get("session_id") || "";

  const [transaction, setTransaction] = useState<Transaction | null>(null);
  const [verified, setVerified] = useState(false);
  const [loading, setLoading] = useState(true);
  const [attempts, setAttempts] = useState(0);

  useEffect(() => {
    if (!sessionId) {
      setLoading(false);
      return;
    }

    let cancelled = false;
    let pollTimer: ReturnType<typeof setTimeout> | null = null;

    async function checkPaymentStatus(attemptCount: number) {
      try {
        const res = await apiRequest<{
          success: boolean;
          verified: boolean;
          data: Transaction | null;
        }>(`/api/payments/session/${encodeURIComponent(sessionId)}`, {
          auth: true,
        });

        if (cancelled) return;

        if (res.verified && res.data) {
          setTransaction(res.data);
          setVerified(true);
          setLoading(false);
          return;
        }

        // Poll a few times while Stripe webhook finishes processing
        if (attemptCount < 5) {
          setAttempts(attemptCount + 1);
          pollTimer = setTimeout(
            () => checkPaymentStatus(attemptCount + 1),
            2000
          );
        } else {
          setLoading(false);
        }
      } catch {
        if (!cancelled) setLoading(false);
      }
    }

    checkPaymentStatus(0);

    return () => {
      cancelled = true;
      if (pollTimer) clearTimeout(pollTimer);
    };
  }, [sessionId]);

  if (loading) {
    return (
      <LoadingSpinner
        label={`Confirming verified Stripe payment${attempts > 0 ? "..." : "..."}`}
        fullHeight
      />
    );
  }

  const appointment =
    transaction && typeof transaction.appointmentId === "object"
      ? transaction.appointmentId
      : null;
  const service = appointment?.serviceId || null;

  return (
    <div className="mx-auto max-w-xl px-4 py-16 sm:px-6">
      <div className="rounded-2xl border border-[#EAE3DC] bg-white p-8 text-center shadow-xs">
        {verified && transaction ? (
          <>
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-emerald-100 text-emerald-700">
              <CheckCircle2 className="h-8 w-8" />
            </div>
            <h1 className="mt-4 font-display text-3xl font-bold text-[#1F1A17]">
              Payment Confirmed
            </h1>
            <p className="mt-2 text-sm text-[#6B5E57]">
              Thank you! Your Stripe payment has been verified and your
              appointment is now marked as paid.
            </p>

            <div className="mt-6 space-y-2.5 rounded-xl bg-[#FAF8F5] p-5 text-left text-sm">
              <div className="flex justify-between">
                <span className="text-[#6B5E57]">Service</span>
                <span className="font-semibold text-[#1F1A17]">
                  {service?.serviceName || "Keya Salon Service"}
                </span>
              </div>
              {appointment && (
                <div className="flex justify-between">
                  <span className="text-[#6B5E57]">Appointment</span>
                  <span className="font-medium text-[#1F1A17]">
                    {appointment.appointmentDate} · {appointment.timeSlot}
                  </span>
                </div>
              )}
              <div className="flex justify-between">
                <span className="text-[#6B5E57]">Amount Paid</span>
                <span className="font-bold text-[#1F1A17]">
                  ${transaction.amount.toFixed(2)}{" "}
                  <span className="uppercase">{transaction.currency}</span>
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-[#6B5E57]">Payment Status</span>
                <StatusBadge status={transaction.status} />
              </div>
              <div className="flex justify-between gap-4">
                <span className="text-[#6B5E57]">Reference</span>
                <span className="truncate font-mono text-xs text-[#574C45]">
                  {transaction.stripeSessionId}
                </span>
              </div>
            </div>
          </>
        ) : (
          <>
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-amber-100 text-amber-700">
              <Clock className="h-8 w-8" />
            </div>
            <h1 className="mt-4 font-display text-2xl font-bold text-[#1F1A17]">
              Payment Received — Awaiting Confirmation
            </h1>
            <p className="mt-2 text-sm leading-relaxed text-[#6B5E57]">
              Your checkout finished, and we are awaiting the verified Stripe
              webhook confirmation. Your appointment status will update
              automatically once verified.
            </p>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="mt-5 inline-flex items-center gap-1.5 rounded-lg border border-[#EAE3DC] px-4 py-2 text-xs font-semibold text-[#1F1A17] hover:bg-[#FAF8F5]"
            >
              <RefreshCw className="h-3.5 w-3.5" />
              Refresh Status
            </button>
          </>
        )}

        <div className="mt-7 flex flex-wrap justify-center gap-3">
          <Link
            href="/dashboard/customer/appointments"
            className="inline-flex items-center gap-1.5 rounded-xl bg-[#A84A5C] px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-[#8E3B4B]"
          >
            Go to My Appointments
            <ArrowRight className="h-4 w-4" />
          </Link>
          <Link
            href="/"
            className="rounded-xl border border-[#EAE3DC] px-5 py-2.5 text-sm font-semibold text-[#1F1A17] hover:bg-[#FAF8F5]"
          >
            Back to Home
          </Link>
        </div>
      </div>
    </div>
  );
}

export default function PaymentSuccessPage() {
  return (
    <MainShell>
      <ProtectedRoute allowedRoles={["customer"]}>
        <Suspense
          fallback={<LoadingSpinner label="Checking payment..." fullHeight />}
        >
          <PaymentSuccessContent />
        </Suspense>
      </ProtectedRoute>
    </MainShell>
  );
}
