"use client";

import React, { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import {
  ArrowLeft,
  Calendar,
  Clock,
  DollarSign,
  Info,
  Loader2,
  CheckCircle2,
  AlertCircle,
} from "lucide-react";
import { toast } from "sonner";
import { MainShell } from "@/components/MainShell";
import { ProtectedRoute } from "@/components/ProtectedRoute";
import { LoadingSpinner } from "@/components/LoadingSpinner";
import { StatusBadge } from "@/components/StatusBadge";
import { useAuth } from "@/context/AuthContext";
import { apiRequest } from "@/lib/api";
import { TIME_SLOTS, type SalonService } from "@/types";

function getTodayDateString() {
  const now = new Date();
  const yyyy = now.getFullYear();
  const mm = String(now.getMonth() + 1).padStart(2, "0");
  const dd = String(now.getDate()).padStart(2, "0");
  return `${yyyy}-${mm}-${dd}`;
}

function ServiceDetailsContent() {
  const params = useParams();
  const router = useRouter();
  const { user } = useAuth();
  const serviceId = typeof params?.id === "string" ? params.id : "";

  const [service, setService] = useState<SalonService | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Booking form state
  const [showBookingForm, setShowBookingForm] = useState(false);
  const [appointmentDate, setAppointmentDate] = useState(getTodayDateString());
  const [timeSlot, setTimeSlot] = useState("");
  const [message, setMessage] = useState("");
  const [bookedSlots, setBookedSlots] = useState<string[]>([]);
  const [slotsLoading, setSlotsLoading] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const minDate = useMemo(() => getTodayDateString(), []);

  useEffect(() => {
    let active = true;

    async function loadService() {
      if (!serviceId) {
        setError("Invalid service ID.");
        setLoading(false);
        return;
      }

      try {
        setLoading(true);
        setError(null);
        const res = await apiRequest<{ success: boolean; data: SalonService }>(
          `/api/services/${encodeURIComponent(serviceId)}`,
          { auth: true }
        );

        if (!active) return;
        setService(res.data);
      } catch (err) {
        if (!active) return;
        setError(
          err instanceof Error
            ? err.message
            : "Could not load this salon service."
        );
      } finally {
        if (active) setLoading(false);
      }
    }

    loadService();
    return () => {
      active = false;
    };
  }, [serviceId]);

  // Fetch booked slots whenever the booking form is open and date changes
  useEffect(() => {
    if (!showBookingForm || !appointmentDate) return;

    let active = true;
    async function loadSlots() {
      try {
        setSlotsLoading(true);
        const res = await apiRequest<{
          success: boolean;
          data: { allSlots: string[]; bookedSlots: string[] };
        }>(`/api/appointments/slots?date=${encodeURIComponent(appointmentDate)}`, {
          auth: true,
        });

        if (!active) return;
        const booked = res.data?.bookedSlots || [];
        setBookedSlots(booked);
        if (booked.includes(timeSlot)) {
          setTimeSlot("");
        }
      } catch {
        if (!active) return;
        setBookedSlots([]);
      } finally {
        if (active) setSlotsLoading(false);
      }
    }

    loadSlots();
    return () => {
      active = false;
    };
  }, [showBookingForm, appointmentDate]);

  async function handleBookingSubmit(e: React.FormEvent) {
    e.preventDefault();

    if (!service || service.status !== "active") {
      toast.error("This service is currently inactive and cannot be booked.");
      return;
    }

    if (user?.role !== "customer") {
      toast.error("Only customers can submit appointment requests.");
      return;
    }

    if (!appointmentDate) {
      toast.error("Please select an appointment date.");
      return;
    }

    if (!timeSlot) {
      toast.error("Please select an available time slot.");
      return;
    }

    try {
      setSubmitting(true);
      await apiRequest("/api/appointments", {
        method: "POST",
        auth: true,
        body: JSON.stringify({
          serviceId: service._id,
          appointmentDate,
          timeSlot,
          message: message.trim(),
        }),
      });

      toast.success(
        "Appointment request submitted! Track its status in My Appointments."
      );
      router.push("/dashboard/customer/appointments");
    } catch (err) {
      toast.error(
        err instanceof Error
          ? err.message
          : "Failed to submit appointment request."
      );
    } finally {
      setSubmitting(false);
    }
  }

  if (loading) {
    return <LoadingSpinner label="Loading service details..." fullHeight />;
  }

  if (error || !service) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-20 text-center">
        <div className="rounded-2xl border border-rose-200 bg-white p-8 shadow-xs">
          <AlertCircle className="mx-auto h-10 w-10 text-rose-600" />
          <h1 className="mt-4 font-display text-2xl font-bold text-[#1F1A17]">
            Service Unavailable
          </h1>
          <p className="mt-2 text-sm text-[#6B5E57]">
            {error || "The requested salon service could not be found."}
          </p>
          <Link
            href="/services"
            className="mt-6 inline-flex items-center gap-2 rounded-lg bg-[#A84A5C] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#8E3B4B]"
          >
            <ArrowLeft className="h-4 w-4" />
            Back to Browse Services
          </Link>
        </div>
      </div>
    );
  }

  const isAdmin = user?.role === "admin";
  const isActiveService = service.status === "active";

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 lg:px-8">
      <Link
        href="/services"
        className="inline-flex items-center gap-1.5 text-sm font-medium text-[#6B5E57] transition hover:text-[#1F1A17]"
      >
        <ArrowLeft className="h-4 w-4" />
        Back to Browse Services
      </Link>

      <div className="mt-6 grid grid-cols-1 gap-8 lg:grid-cols-12">
        {/* Service Image & Info */}
        <div className="lg:col-span-7">
          <div className="overflow-hidden rounded-2xl border border-[#EAE3DC] bg-white shadow-xs">
            <div className="relative h-80 w-full bg-[#F2ECE6] sm:h-96">
              <img
                src={service.image}
                alt={service.serviceName}
                className="h-full w-full object-cover"
              />
            </div>

            <div className="p-6 sm:p-8">
              <div className="flex flex-wrap items-center gap-2.5">
                <span className="rounded-full bg-[#F9EEF0] px-3 py-1 text-xs font-semibold text-[#A84A5C]">
                  {service.category}
                </span>
                <StatusBadge status={service.status} />
              </div>

              <h1 className="mt-3 font-display text-3xl font-bold text-[#1F1A17]">
                {service.serviceName}
              </h1>

              <div className="mt-5 flex flex-wrap gap-6 border-y border-[#F1EAE3] py-4">
                <div className="flex items-center gap-2">
                  <DollarSign className="h-5 w-5 text-[#A84A5C]" />
                  <div>
                    <p className="text-xs text-[#6B5E57]">Price</p>
                    <p className="text-lg font-bold text-[#1F1A17]">
                      ${service.price.toFixed(2)}
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <Clock className="h-5 w-5 text-[#A84A5C]" />
                  <div>
                    <p className="text-xs text-[#6B5E57]">Estimated Duration</p>
                    <p className="text-lg font-bold text-[#1F1A17]">
                      {service.duration} minutes
                    </p>
                  </div>
                </div>
              </div>

              <div className="mt-5">
                <h2 className="text-sm font-semibold uppercase tracking-wider text-[#6B5E57]">
                  Service Description
                </h2>
                <p className="mt-2 whitespace-pre-line text-sm leading-relaxed text-[#3E3530]">
                  {service.description}
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Appointment Booking Panel */}
        <div className="lg:col-span-5">
          <div className="sticky top-24 rounded-2xl border border-[#EAE3DC] bg-white p-6 shadow-xs sm:p-7">
            <h2 className="font-display text-xl font-bold text-[#1F1A17]">
              Book Appointment
            </h2>
            <p className="mt-1 text-sm text-[#6B5E57]">
              Submit your preferred date and time slot. Once confirmed by our
              salon team, you can complete payment securely online.
            </p>

            {isAdmin ? (
              <div className="mt-5 flex items-start gap-3 rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-900">
                <Info className="mt-0.5 h-5 w-5 shrink-0 text-amber-700" />
                <div>
                  <p className="font-semibold">Admin Account Notice</p>
                  <p className="mt-1 text-xs leading-relaxed">
                    Administrators cannot submit customer appointment requests.
                    You can manage this service from the Admin Dashboard.
                  </p>
                </div>
              </div>
            ) : !isActiveService ? (
              <div className="mt-5 flex items-start gap-3 rounded-xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-900">
                <AlertCircle className="mt-0.5 h-5 w-5 shrink-0 text-rose-700" />
                <div>
                  <p className="font-semibold">Service Currently Inactive</p>
                  <p className="mt-1 text-xs leading-relaxed">
                    This service is temporarily unavailable for appointment
                    booking.
                  </p>
                </div>
              </div>
            ) : !showBookingForm ? (
              <div className="mt-6">
                <div className="rounded-xl bg-[#FAF8F5] p-4 text-sm">
                  <div className="flex items-center justify-between">
                    <span className="text-[#6B5E57]">Service Total</span>
                    <span className="font-bold text-[#1F1A17]">
                      ${service.price.toFixed(2)}
                    </span>
                  </div>
                  <div className="mt-2 flex items-center justify-between">
                    <span className="text-[#6B5E57]">Estimated Time</span>
                    <span className="font-medium text-[#1F1A17]">
                      {service.duration} mins
                    </span>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => setShowBookingForm(true)}
                  className="mt-5 flex w-full items-center justify-center gap-2 rounded-xl bg-[#A84A5C] px-5 py-3 text-sm font-semibold text-white transition hover:bg-[#8E3B4B]"
                >
                  <Calendar className="h-4 w-4" />
                  Request Appointment
                </button>
              </div>
            ) : (
              <form onSubmit={handleBookingSubmit} className="mt-6 space-y-5">
                {/* Date */}
                <div>
                  <label
                    htmlFor="appointmentDate"
                    className="block text-sm font-medium text-[#1F1A17]"
                  >
                    Appointment Date
                  </label>
                  <input
                    id="appointmentDate"
                    type="date"
                    min={minDate}
                    required
                    value={appointmentDate}
                    onChange={(e) => setAppointmentDate(e.target.value)}
                    className="mt-1.5 w-full rounded-xl border border-[#EAE3DC] bg-white px-3.5 py-2.5 text-sm text-[#1F1A17] focus:border-[#A84A5C] focus:outline-none focus:ring-2 focus:ring-[#A84A5C]/15"
                  />
                </div>

                {/* Time Slot */}
                <div>
                  <div className="flex items-center justify-between">
                    <label className="block text-sm font-medium text-[#1F1A17]">
                      Available Time Slot
                    </label>
                    {slotsLoading && (
                      <span className="flex items-center gap-1 text-xs text-[#6B5E57]">
                        <Loader2 className="h-3 w-3 animate-spin" />
                        Checking slots...
                      </span>
                    )}
                  </div>

                  <div className="mt-2 grid grid-cols-3 gap-2">
                    {TIME_SLOTS.map((slot) => {
                      const isBooked = bookedSlots.includes(slot);
                      const isSelected = timeSlot === slot;

                      return (
                        <button
                          key={slot}
                          type="button"
                          disabled={isBooked || slotsLoading}
                          onClick={() => setTimeSlot(slot)}
                          className={`rounded-lg border px-2 py-2 text-xs font-medium transition ${
                            isBooked
                              ? "cursor-not-allowed border-[#EAE3DC] bg-[#F5F1ED] text-[#B0A39A] line-through"
                              : isSelected
                              ? "border-[#A84A5C] bg-[#A84A5C] text-white"
                              : "border-[#EAE3DC] bg-white text-[#1F1A17] hover:border-[#A84A5C] hover:bg-[#F9EEF0]"
                          }`}
                        >
                          {slot}
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Additional Message */}
                <div>
                  <label
                    htmlFor="message"
                    className="block text-sm font-medium text-[#1F1A17]"
                  >
                    Additional Message{" "}
                    <span className="font-normal text-[#6B5E57]">
                      (Optional)
                    </span>
                  </label>
                  <textarea
                    id="message"
                    rows={3}
                    maxLength={500}
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    placeholder="Any preferences, stylist requests, or notes..."
                    className="mt-1.5 w-full rounded-xl border border-[#EAE3DC] bg-white px-3.5 py-2.5 text-sm text-[#1F1A17] placeholder:text-[#9A8C83] focus:border-[#A84A5C] focus:outline-none focus:ring-2 focus:ring-[#A84A5C]/15"
                  />
                </div>

                <div className="flex gap-3 pt-1">
                  <button
                    type="button"
                    disabled={submitting}
                    onClick={() => setShowBookingForm(false)}
                    className="rounded-xl border border-[#EAE3DC] px-4 py-2.5 text-sm font-medium text-[#1F1A17] hover:bg-[#FAF8F5] disabled:opacity-50"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={submitting || !timeSlot}
                    className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-[#A84A5C] px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-[#8E3B4B] disabled:opacity-60"
                  >
                    {submitting ? (
                      <>
                        <Loader2 className="h-4 w-4 animate-spin" />
                        Submitting Request...
                      </>
                    ) : (
                      <>
                        <CheckCircle2 className="h-4 w-4" />
                        Submit Appointment
                      </>
                    )}
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

export default function ServiceDetailsPage() {
  return (
    <MainShell>
      <ProtectedRoute>
        <ServiceDetailsContent />
      </ProtectedRoute>
    </MainShell>
  );
}
