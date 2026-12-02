"use client";

import React, { useCallback, useEffect, useState } from "react";
import { CheckCircle2, XCircle, Eye, X } from "lucide-react";
import { toast } from "sonner";
import { ProtectedRoute } from "@/components/ProtectedRoute";
import { DashboardShell } from "@/components/DashboardShell";
import { LoadingSpinner } from "@/components/LoadingSpinner";
import { StatusBadge } from "@/components/StatusBadge";
import { ConfirmDialog } from "@/components/ConfirmDialog";
import { apiRequest } from "@/lib/api";
import type { Appointment } from "@/types";

function ManageAppointmentsContent() {
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [statusFilter, setStatusFilter] = useState("all");

  const [selectedDetails, setSelectedDetails] = useState<Appointment | null>(
    null
  );
  const [actionTarget, setActionTarget] = useState<{
    appointment: Appointment;
    nextStatus: "confirmed" | "cancelled";
  } | null>(null);
  const [updating, setUpdating] = useState(false);

  const loadAppointments = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      const qs = statusFilter !== "all" ? `?status=${statusFilter}` : "";
      const res = await apiRequest<{ success: boolean; data: Appointment[] }>(
        `/api/appointments${qs}`,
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
  }, [statusFilter]);

  useEffect(() => {
    loadAppointments();
  }, [loadAppointments]);

  async function handleConfirmStatusUpdate() {
    if (!actionTarget) return;
    try {
      setUpdating(true);
      await apiRequest(`/api/appointments/${actionTarget.appointment._id}/status`, {
        method: "PATCH",
        auth: true,
        body: JSON.stringify({ status: actionTarget.nextStatus }),
      });
      toast.success(
        `Appointment ${actionTarget.nextStatus} successfully.`
      );
      setActionTarget(null);
      await loadAppointments();
    } catch (err) {
      toast.error(
        err instanceof Error
          ? err.message
          : "Failed to update appointment status."
      );
    } finally {
      setUpdating(false);
    }
  }

  return (
    <div>
      <div className="mb-6 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="font-display text-2xl font-bold text-[#1F1A17] sm:text-3xl">
            Manage Appointments
          </h1>
          <p className="mt-1 text-sm text-[#6B5E57]">
            Review customer booking requests, confirm pending appointments, or
            cancel requests.
          </p>
        </div>

        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          aria-label="Filter appointments by status"
          className="rounded-xl border border-[#EAE3DC] bg-white px-4 py-2.5 text-sm text-[#1F1A17] focus:border-[#A84A5C] focus:outline-none"
        >
          <option value="all">All Statuses</option>
          <option value="pending">Pending</option>
          <option value="confirmed">Confirmed</option>
          <option value="cancelled">Cancelled</option>
        </select>
      </div>

      {loading ? (
        <LoadingSpinner label="Loading appointment requests..." />
      ) : error ? (
        <div className="rounded-2xl border border-rose-200 bg-rose-50 p-6 text-sm text-rose-800">
          {error}
        </div>
      ) : appointments.length === 0 ? (
        <div className="rounded-2xl border border-[#EAE3DC] bg-white p-12 text-center text-sm text-[#6B5E57]">
          No appointment requests found for this filter.
        </div>
      ) : (
        <div className="overflow-hidden rounded-2xl border border-[#EAE3DC] bg-white shadow-xs">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[920px] text-left text-sm">
              <thead className="border-b border-[#EAE3DC] bg-[#FAF8F5] text-xs uppercase text-[#6B5E57]">
                <tr>
                  <th className="px-5 py-3.5">Customer</th>
                  <th className="px-4 py-3.5">Service</th>
                  <th className="px-4 py-3.5">Date &amp; Time</th>
                  <th className="px-4 py-3.5">Price</th>
                  <th className="px-4 py-3.5">Status</th>
                  <th className="px-4 py-3.5">Payment</th>
                  <th className="px-4 py-3.5">Requested</th>
                  <th className="px-5 py-3.5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#F3ECE6]">
                {appointments.map((apt) => {
                  const customer =
                    typeof apt.customerId === "object" ? apt.customerId : null;
                  const service =
                    typeof apt.serviceId === "object" ? apt.serviceId : null;
                  const canConfirm = apt.status === "pending";
                  const canCancel =
                    apt.status === "pending" || apt.status === "confirmed";

                  return (
                    <tr key={apt._id} className="hover:bg-[#FCFBF9]">
                      <td className="px-5 py-4">
                        <p className="font-semibold text-[#1F1A17]">
                          {customer?.name || "Customer"}
                        </p>
                        <p className="text-xs text-[#6B5E57]">
                          {customer?.email || "—"}
                        </p>
                      </td>
                      <td className="px-4 py-4">
                        <p className="font-medium text-[#1F1A17]">
                          {service?.serviceName || "Deleted Service"}
                        </p>
                        <p className="text-xs text-[#6B5E57]">
                          {service?.category || ""}
                        </p>
                      </td>
                      <td className="px-4 py-4">
                        <p className="font-medium text-[#1F1A17]">
                          {apt.appointmentDate}
                        </p>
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

                          {canConfirm && (
                            <button
                              type="button"
                              onClick={() =>
                                setActionTarget({
                                  appointment: apt,
                                  nextStatus: "confirmed",
                                })
                              }
                              className="inline-flex items-center gap-1 rounded-lg bg-emerald-600 px-2.5 py-1.5 text-xs font-semibold text-white hover:bg-emerald-700"
                            >
                              <CheckCircle2 className="h-3.5 w-3.5" />
                              Confirm
                            </button>
                          )}

                          {canCancel && (
                            <button
                              type="button"
                              onClick={() =>
                                setActionTarget({
                                  appointment: apt,
                                  nextStatus: "cancelled",
                                })
                              }
                              className="inline-flex items-center gap-1 rounded-lg border border-rose-200 bg-rose-50 px-2.5 py-1.5 text-xs font-semibold text-rose-700 hover:bg-rose-100"
                            >
                              <XCircle className="h-3.5 w-3.5" />
                              Cancel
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
                Appointment Request Details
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
              const customer =
                typeof selectedDetails.customerId === "object"
                  ? selectedDetails.customerId
                  : null;
              const service =
                typeof selectedDetails.serviceId === "object"
                  ? selectedDetails.serviceId
                  : null;

              return (
                <div className="mt-4 space-y-4 text-sm">
                  <div className="rounded-xl bg-[#FAF8F5] p-4">
                    <p className="text-xs font-semibold uppercase tracking-wide text-[#6B5E57]">
                      Customer Information
                    </p>
                    <p className="mt-1 font-semibold text-[#1F1A17]">
                      {customer?.name || "Customer"}
                    </p>
                    <p className="text-xs text-[#6B5E57]">{customer?.email}</p>
                    {customer?.phone && (
                      <p className="mt-0.5 text-xs text-[#6B5E57]">
                        Phone: {customer.phone}
                      </p>
                    )}
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <p className="text-xs text-[#6B5E57]">Service</p>
                      <p className="font-semibold text-[#1F1A17]">
                        {service?.serviceName || "Salon Service"}
                      </p>
                    </div>
                    <div>
                      <p className="text-xs text-[#6B5E57]">Category</p>
                      <p className="font-medium text-[#1F1A17]">
                        {service?.category || "—"}
                      </p>
                    </div>
                    <div>
                      <p className="text-xs text-[#6B5E57]">Date &amp; Time</p>
                      <p className="font-medium text-[#1F1A17]">
                        {selectedDetails.appointmentDate} at{" "}
                        {selectedDetails.timeSlot}
                      </p>
                    </div>
                    <div>
                      <p className="text-xs text-[#6B5E57]">Service Price</p>
                      <p className="font-semibold text-[#1F1A17]">
                        ${selectedDetails.servicePrice.toFixed(2)}
                      </p>
                    </div>
                    <div>
                      <p className="text-xs text-[#6B5E57]">Status</p>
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
                    <div className="col-span-2">
                      <p className="text-xs text-[#6B5E57]">
                        Booking Request Date
                      </p>
                      <p className="font-medium text-[#1F1A17]">
                        {new Date(selectedDetails.createdAt).toLocaleString()}
                      </p>
                    </div>
                  </div>

                  <div className="rounded-xl bg-[#FAF8F5] p-3.5">
                    <p className="text-xs font-medium text-[#6B5E57]">
                      Customer Message
                    </p>
                    <p className="mt-1 text-sm text-[#1F1A17]">
                      {selectedDetails.message || "No additional notes provided."}
                    </p>
                  </div>
                </div>
              );
            })()}
          </div>
        </div>
      )}

      <ConfirmDialog
        open={Boolean(actionTarget)}
        title={
          actionTarget?.nextStatus === "confirmed"
            ? "Confirm Appointment Request?"
            : "Cancel Appointment?"
        }
        description={
          actionTarget?.nextStatus === "confirmed"
            ? "Confirming this appointment will allow the customer to proceed with Stripe payment."
            : "Are you sure you want to cancel this appointment?"
        }
        confirmLabel={
          actionTarget?.nextStatus === "confirmed"
            ? "Confirm Appointment"
            : "Cancel Appointment"
        }
        destructive={actionTarget?.nextStatus === "cancelled"}
        loading={updating}
        onConfirm={handleConfirmStatusUpdate}
        onCancel={() => setActionTarget(null)}
      />
    </div>
  );
}

export default function ManageAppointmentsPage() {
  return (
    <ProtectedRoute allowedRoles={["admin"]}>
      <DashboardShell role="admin">
        <ManageAppointmentsContent />
      </DashboardShell>
    </ProtectedRoute>
  );
}
