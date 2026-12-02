"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import {
  Users,
  Sparkles,
  CalendarDays,
  Clock,
  CheckCircle2,
  CreditCard,
  Plus,
} from "lucide-react";
import { ProtectedRoute } from "@/components/ProtectedRoute";
import { DashboardShell } from "@/components/DashboardShell";
import { LoadingSpinner } from "@/components/LoadingSpinner";
import { StatusBadge } from "@/components/StatusBadge";
import { apiRequest } from "@/lib/api";
import type { AdminDashboardStats } from "@/types";

function AdminOverviewContent() {
  const [stats, setStats] = useState<AdminDashboardStats | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;

    async function loadStats() {
      try {
        setLoading(true);
        const res = await apiRequest<{
          success: boolean;
          data: AdminDashboardStats;
        }>("/api/dashboard/admin", { auth: true });
        if (!active) return;
        setStats(res.data);
      } catch (err) {
        if (!active) return;
        setError(
          err instanceof Error
            ? err.message
            : "Failed to load admin overview."
        );
      } finally {
        if (active) setLoading(false);
      }
    }

    loadStats();
    return () => {
      active = false;
    };
  }, []);

  if (loading) {
    return <LoadingSpinner label="Loading admin dashboard overview..." />;
  }

  if (error || !stats) {
    return (
      <div className="rounded-2xl border border-rose-200 bg-rose-50 p-6 text-sm text-rose-800">
        {error || "Unable to load admin statistics."}
      </div>
    );
  }

  const cards = [
    {
      label: "Total Registered Customers",
      value: stats.totalCustomers,
      icon: <Users className="h-5 w-5 text-[#A84A5C]" />,
      bg: "bg-[#F9EEF0]",
    },
    {
      label: "Total Active Services",
      value: stats.totalActiveServices,
      icon: <Sparkles className="h-5 w-5 text-indigo-700" />,
      bg: "bg-indigo-50",
    },
    {
      label: "Total Appointment Requests",
      value: stats.totalAppointments,
      icon: <CalendarDays className="h-5 w-5 text-slate-700" />,
      bg: "bg-slate-100",
    },
    {
      label: "Pending Appointments",
      value: stats.pendingAppointments,
      icon: <Clock className="h-5 w-5 text-amber-700" />,
      bg: "bg-amber-50",
    },
    {
      label: "Confirmed Appointments",
      value: stats.confirmedAppointments,
      icon: <CheckCircle2 className="h-5 w-5 text-emerald-700" />,
      bg: "bg-emerald-50",
    },
    {
      label: "Total Successful Payments",
      value: `${stats.totalSuccessfulPayments} ($${stats.totalRevenue.toFixed(2)})`,
      icon: <CreditCard className="h-5 w-5 text-emerald-700" />,
      bg: "bg-emerald-50",
    },
  ];

  return (
    <div>
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="font-display text-2xl font-bold text-[#1F1A17] sm:text-3xl">
            Admin Overview
          </h1>
          <p className="mt-1 text-sm text-[#6B5E57]">
            Monitor salon services, customer bookings, and verified Stripe
            payments.
          </p>
        </div>
        <Link
          href="/dashboard/admin/services/new"
          className="inline-flex items-center gap-1.5 rounded-xl bg-[#A84A5C] px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-[#8E3B4B]"
        >
          <Plus className="h-4 w-4" />
          Add New Service
        </Link>
      </div>

      {/* Stat Cards */}
      <div className="mt-7 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {cards.map((card) => (
          <div
            key={card.label}
            className="rounded-2xl border border-[#EAE3DC] bg-white p-5 shadow-xs"
          >
            <span
              className={`inline-flex h-10 w-10 items-center justify-center rounded-xl ${card.bg}`}
            >
              {card.icon}
            </span>
            <p className="mt-4 text-2xl font-bold text-[#1F1A17]">
              {card.value}
            </p>
            <p className="mt-1 text-xs font-medium text-[#6B5E57]">
              {card.label}
            </p>
          </div>
        ))}
      </div>

      {/* Recent Appointments */}
      <div className="mt-8 rounded-2xl border border-[#EAE3DC] bg-white p-6 shadow-xs">
        <div className="flex items-center justify-between">
          <h2 className="font-display text-lg font-bold text-[#1F1A17]">
            Recent Appointment Requests
          </h2>
          <Link
            href="/dashboard/admin/appointments"
            className="text-xs font-semibold text-[#A84A5C] hover:underline"
          >
            Manage All
          </Link>
        </div>

        {stats.recentAppointments.length === 0 ? (
          <p className="py-8 text-center text-sm text-[#6B5E57]">
            No appointment requests submitted yet.
          </p>
        ) : (
          <div className="mt-4 overflow-x-auto">
            <table className="w-full min-w-[640px] text-left text-sm">
              <thead className="border-b border-[#EAE3DC] text-xs uppercase text-[#6B5E57]">
                <tr>
                  <th className="py-3 pr-4">Customer</th>
                  <th className="px-4 py-3">Service</th>
                  <th className="px-4 py-3">Schedule</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="py-3 pl-4">Payment</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#F3ECE6]">
                {stats.recentAppointments.map((apt) => {
                  const customer =
                    typeof apt.customerId === "object" ? apt.customerId : null;
                  const service =
                    typeof apt.serviceId === "object" ? apt.serviceId : null;
                  return (
                    <tr key={apt._id}>
                      <td className="py-3.5 pr-4">
                        <p className="font-medium text-[#1F1A17]">
                          {customer?.name || "Customer"}
                        </p>
                        <p className="text-xs text-[#6B5E57]">
                          {customer?.email || ""}
                        </p>
                      </td>
                      <td className="px-4 py-3.5 font-medium text-[#1F1A17]">
                        {service?.serviceName || "Salon Service"}
                      </td>
                      <td className="px-4 py-3.5 text-[#574C45]">
                        {apt.appointmentDate} · {apt.timeSlot}
                      </td>
                      <td className="px-4 py-3.5">
                        <StatusBadge status={apt.status} />
                      </td>
                      <td className="py-3.5 pl-4">
                        <StatusBadge status={apt.paymentStatus} />
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}

export default function AdminOverviewPage() {
  return (
    <ProtectedRoute allowedRoles={["admin"]}>
      <DashboardShell role="admin">
        <AdminOverviewContent />
      </DashboardShell>
    </ProtectedRoute>
  );
}
