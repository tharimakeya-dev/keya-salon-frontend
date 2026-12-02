"use client";

import React, { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { CreditCard, Eye, XCircle, Loader2, X } from "lucide-react";
import { toast } from "sonner";
import { ProtectedRoute } from "@/components/ProtectedRoute";
import { DashboardShell } from "@/components/DashboardShell";
import { LoadingSpinner } from "@/components/LoadingSpinner";
import { StatusBadge } from "@/components/StatusBadge";
import { ConfirmDialog } from "@/components/ConfirmDialog";
import { apiRequest } from "@/lib/api";
import type { Appointment } from "@/types";

function CustomerAppointmentsContent() {
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [selectedDetails, setSelectedDetails] = useState<Appointment | null>(
    null
  );
  const [cancelTarget, setCancelTarget] = useState<Appointment | null>(null);
  const [cancelling, setCancelling] = useState(false);
  const [payingId, setPayingId] = useState<string | null>(null);

  const loadAppointments = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      const res = await apiRequest<{ success: boolean; data: Appointment[] }>(
        "/api/appointments/my",
        { auth: true }
      );
      setAppointments(res.data || []);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Failed to load appointments."
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadAppointments();
  }, [loadAppointments]);

  async function handleConfirmCancel() {
    if (!cancelTarget) return;
    try {
      setCancelling(true);
      await apiRequest(`/api/appointments/${cancelTarget._id}/cancel`, {
        method: "PATCH",
        auth: true,
      });
      toast.success("Appointment request cancelled.");
      setCancelTarget(null);
      await loadAppointments();
    } catch (err) {
      toast.error(
        err instanceof Error ? err.message : "Failed to cancel appointment."
      );
    } finally {
      setCancelling(false);
    }
  }

  async function handlePayNow(appointmentId: string) {
    try {
      setPayingId(appointmentId);
      const res = await apiRequest<{
        success: boolean;
        data: { url: string; sessionId: string };
      }>("/api/payments/create-checkout-session", {
        method: "POST",
        auth: true,
        body: JSON.stringify({ appointmentId }),
      });

      if (res.data?.url) {
        window.location.href = res.data.url;
      } else {
        toast.error("Could not start Stripe Checkout session.");
        setPayingId(null);
      }
    } catch (err) {
      toast.error(
        err instanceof Error ? err.message : "Unable to initiate payment."
      );
      setPayingId(null);
    }
  }

  return (
    <div>
      <div className="mb-6 flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
        <div>
          <h1 className="font-display text-2xl font-bold text-[#1F1A17] sm:text-3xl">
            My Appointments
          </h1>
          <p className="mt-1 text-sm text-[#6B5E57]">
            Manage your appointment requests, cancel pending bookings, and pay
            for confirmed appointments.
          </p>
        </div>
        <Link
          href="/services"
          className="inline-flex items-center justify-center rounded-xl bg-[#A84A5C] px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-[#8E3B4B]"
        >
          Book New Service
        </Link>
      </div>

      {loading ? (
        <LoadingSpinner label="Loading your appointments..." />
      ) : error ? (
        <div className="rounded-2xl border border-rose-200 bg-rose-50 p-6 text-sm text-rose-800">
          {error}
        </div>
      ) : appointments.length === 0 ? (
        <div className="rounded-2xl border border-[#EAE3DC] bg-white p-12 text-center">
          <h3 className="font-display text-lg font-semibold text-[#1F1A17]">
            No Appointments Yet
          </h3>
          <p className="mt-1.5 text-sm text-[#6B5E57]">
            Browse our salon menu and submit your first appointment request.
          </p>
          <Link
            href="/services"
            className="mt-4 inline-block rounded-lg bg-[#A84A5C] px-4 py-2 text-xs font-semibold text-white hover:bg-[#8E3B4B]"
          >
            Explore Services
          </Link>
        </div>
      ) : (
        <div className="overflow-hidden rounded-2xl border border-[#EAE3DC] bg-white shadow-xs">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[820px] text-left text-sm">
              <thead className="border-b border-[#EAE3DC] bg-[#FAF8F5] text-xs uppercase text-[#6B5E57]">
                <tr>
                  <th className="px-5 py-3.5">Service</th>
                  <th className="px-4 py-3.5">Appointment Date &amp; Time</th>
                  <th className="px-4 py-3.5">Price</th>
                  <th className="px-4 py-3.5">Status</th>
                  <th className="px-4 py-3.5">Payment</th>
                  <th className="px-4 py-3.5">Requested On</th>
                  <th className="px-5 py-3.5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#F3ECE6]">
                {appointments.map((apt) => {
                  const svc =
                    typeof apt.serviceId === "object" ? apt.serviceId : null;
                  const canCancel = apt.status === "pending";
                  const canPay =
                    apt.status === "confirmed" &&
                    apt.paymentStatus === "unpaid";

                  return (
                    <tr key={apt._id} className="hover:bg-[#FCFBF9]">
                      <td className="px-5 py-4">
                        <div className="flex items-center gap-3">
                          {svc?.image && (
                            <img
                              src={svc.image}
                              alt={svc.serviceName}
                              className="h-11 w-14 shrink-0 rounded-lg object-cover"
                            />
                          )}
                          <div>
                            <p className="font-semibold text-[#1F1A17]">
                              {svc?.serviceName || "Deleted Service"}
                            </p>
                            <p className="text-xs text-[#6B5E57]">
                              {svc?.category || "Salon Service"}
                            </p>
                          </div>
                        </div>
                      </td>
                      <td className="px-4 py-4 text-[#3E3530]">
                        <p className="font-medium">{apt.appointmentDate}</p>
                        <p className="text-xs text-[#6B5E57]">{apt.timeSlot}</p>
                      </td>
                      <td className="px-4 py-4 font-semibold text-[#1F1A17]">
                        ${apt.servicePrice.toFixed(2)}
                      </td>
                      <td className="px-4 py-4">
                        <StatusBadge status={apt.status} />
                      </td>
                      <td className="px-4 py-4">
                        <StatusBadge status={apt.paymentStatus} />
                      </td>
                      <td className="px-4 py-4 text-xs text-[#6B5E57]">
                        {new Date(apt.createdAt).toLocaleDateString()}
                      </td>
                      <td className="px-5 py-4">
                        <div className="flex items-center justify-end gap-2">
                          <button
                            type="button"
                            onClick={() => setSelectedDetails(apt)}
                            className="inline-flex items-center gap-1 rounded-lg border border-[#EAE3DC] px-2.5 py-1.5 text-xs font-medium text-[#1F1A17] hover:bg-[#FAF8F5]"
                          >
                            <Eye className="h-3.5 w-3.5" />
                            Details
                          </button>

                          {canCancel && (
                            <button
                              type="button"
                              onClick={() => setCancelTarget(apt)}
                              className="inline-flex items-center gap-1 rounded-lg border border-rose-200 bg-rose-50 px-2.5 py-1.5 text-xs font-semibold text-rose-700 hover:bg-rose-100"
                            >
                              <XCircle className="h-3.5 w-3.5" />
                              Cancel
                            </button>
                          )}

                          {canPay && (
                            <button
                              type="button"
                              disabled={payingId === apt._id}
                              onClick={() => handlePayNow(apt._id)}
                              className="inline-flex items-center gap-1 rounded-lg bg-[#A84A5C] px-3 py-1.5 text-xs font-semibold text-white transition hover:bg-[#8E3B4B] disabled:opacity-60"
                            >
                              {payingId === apt._id ? (
                                <>
                                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                                  Redirecting...
                                </>
                              ) : (
                                <>
                                  <CreditCard className="h-3.5 w-3.5" />
                                  Pay Now
                                </>
                              )}
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Details Modal */}
      {selectedDetails && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-xs">
          <div className="w-full max-w-lg rounded-2xl border border-[#EAE3DC] bg-white p-6 shadow-xl">
            <div className="flex items-center justify-between border-b border-[#F1EAE3] pb-4">
              <h3 className="font-display text-xl font-bold text-[#1F1A17]">
                Appointment Details
              </h3>
              <button
                type="button"
                onClick={() => setSelectedDetails(null)}
                className="rounded-lg p-1 text-[#6B5E57] hover:bg-[#FAF8F5]"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {(() => {
              const svc =
                typeof selectedDetails.serviceId === "object"
                  ? selectedDetails.serviceId
                  : null;
              return (
                <div className="mt-4 space-y-3 text-sm">
                  {svc?.image && (
                    <img
                      src={svc.image}
                      alt={svc.serviceName}
                      className="h-44 w-full rounded-xl object-cover"
                    />
                  )}
                  <div className="grid grid-cols-2 gap-3 pt-1">
                    <div>
                      <p className="text-xs text-[#6B5E57]">Service</p>
                      <p className="font-semibold text-[#1F1A17]">
                        {svc?.serviceName || "Salon Service"}
                      </p>
                    </div>
                    <div>
                      <p className="text-xs text-[#6B5E57]">Category</p>
                      <p className="font-medium text-[#1F1A17]">
                        {svc?.category || "—"}
                      </p>
                    </div>
                    <div>
                      <p className="text-xs text-[#6B5E57]">Appointment Date</p>
                      <p className="font-medium text-[#1F1A17]">
                        {selectedDetails.appointmentDate}
                      </p>
                    </div>
                    <div>
                      <p className="text-xs text-[#6B5E57]">Time Slot</p>
                      <p className="font-medium text-[#1F1A17]">
                        {selectedDetails.timeSlot}
                      </p>
                    </div>
                    <div>
                      <p className="text-xs text-[#6B5E57]">Price</p>
                      <p className="font-semibold text-[#1F1A17]">
                        ${selectedDetails.servicePrice.toFixed(2)}
                      </p>
                    </div>
                    <div>
                      <p className="text-xs text-[#6B5E57]">Requested On</p>
                      <p className="font-medium text-[#1F1A17]">
                        {new Date(selectedDetails.createdAt).toLocaleString()}
                      </p>
                    </div>
                    <div>
                      <p className="text-xs text-[#6B5E57]">
                        Appointment Status
                      </p>
                      <div className="mt-1">
                        <StatusBadge status={selectedDetails.status} />
                      </div>
                    </div>
                    <div>
                      <p className="text-xs text-[#6B5E57]">Payment Status</p>
                      <div className="mt-1">
                        <StatusBadge status={selectedDetails.paymentStatus} />
                      </div>
                    </div>
                  </div>
                  {selectedDetails.message && (
                    <div className="rounded-xl bg-[#FAF8F5] p-3">
                      <p className="text-xs font-medium text-[#6B5E57]">
                        Your Message
                      </p>
                      <p className="mt-1 text-sm text-[#1F1A17]">
                        {selectedDetails.message}
                      </p>
                    </div>
                  )}
                </div>
              );
            })()}
          </div>
        </div>
      )}

      {/* Cancel Confirmation Dialog */}
      <ConfirmDialog
        open={Boolean(cancelTarget)}
        title="Cancel Appointment Request?"
        description="Are you sure you want to cancel this pending appointment request? This action cannot be undone."
        confirmLabel="Yes, Cancel Request"
        destructive
        loading={cancelling}
        onConfirm={handleConfirmCancel}
        onCancel={() => setCancelTarget(null)}
      />
    </div>
  );
}

export default function CustomerAppointmentsPage() {
  return (
    <ProtectedRoute allowedRoles={["customer"]}>
      <DashboardShell role="customer">
        <CustomerAppointmentsContent />
      </DashboardShell>
    </ProtectedRoute>
  );
}
