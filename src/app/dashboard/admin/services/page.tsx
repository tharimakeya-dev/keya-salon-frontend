"use client";

import React, { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { Plus, Pencil, Trash2, Power, Search } from "lucide-react";
import { toast } from "sonner";
import { ProtectedRoute } from "@/components/ProtectedRoute";
import { DashboardShell } from "@/components/DashboardShell";
import { LoadingSpinner } from "@/components/LoadingSpinner";
import { StatusBadge } from "@/components/StatusBadge";
import { ConfirmDialog } from "@/components/ConfirmDialog";
import { apiRequest } from "@/lib/api";
import type { SalonService } from "@/types";

function ManageServicesContent() {
  const [services, setServices] = useState<SalonService[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");

  const [deleteTarget, setDeleteTarget] = useState<SalonService | null>(null);
  const [deleting, setDeleting] = useState(false);
  const [togglingId, setTogglingId] = useState<string | null>(null);

  const loadServices = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      const params = new URLSearchParams();
      if (search.trim()) params.set("search", search.trim());
      if (statusFilter !== "all") params.set("status", statusFilter);
      const qs = params.toString();

      const res = await apiRequest<{ success: boolean; data: SalonService[] }>(
        `/api/services/admin/all${qs ? `?${qs}` : ""}`,
        { auth: true }
      );
      setServices(res.data || []);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Failed to load salon services."
      );
    } finally {
      setLoading(false);
    }
  }, [search, statusFilter]);

  useEffect(() => {
    const timer = setTimeout(() => {
      loadServices();
    }, 200);
    return () => clearTimeout(timer);
  }, [loadServices]);

  async function handleToggleStatus(service: SalonService) {
    try {
      setTogglingId(service._id);
      const nextStatus = service.status === "active" ? "inactive" : "active";
      await apiRequest(`/api/services/${service._id}/status`, {
        method: "PATCH",
        auth: true,
        body: JSON.stringify({ status: nextStatus }),
      });
      toast.success(
        `Service ${nextStatus === "active" ? "activated" : "deactivated"}.`
      );
      await loadServices();
    } catch (err) {
      toast.error(
        err instanceof Error ? err.message : "Failed to update service status."
      );
    } finally {
      setTogglingId(null);
    }
  }

  async function handleConfirmDelete() {
    if (!deleteTarget) return;
    try {
      setDeleting(true);
      await apiRequest(`/api/services/${deleteTarget._id}`, {
        method: "DELETE",
        auth: true,
      });
      toast.success("Salon service deleted successfully.");
      setDeleteTarget(null);
      await loadServices();
    } catch (err) {
      toast.error(
        err instanceof Error ? err.message : "Failed to delete service."
      );
    } finally {
      setDeleting(false);
    }
  }

  return (
    <div>
      <div className="mb-6 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="font-display text-2xl font-bold text-[#1F1A17] sm:text-3xl">
            Manage Services
          </h1>
          <p className="mt-1 text-sm text-[#6B5E57]">
            Create, edit, activate/deactivate, or delete salon services. Only
            active services appear publicly.
          </p>
        </div>
        <Link
          href="/dashboard/admin/services/new"
          className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-[#A84A5C] px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-[#8E3B4B]"
        >
          <Plus className="h-4 w-4" />
          Add New Service
        </Link>
      </div>

      {/* Filters */}
      <div className="mb-5 flex flex-col gap-3 sm:flex-row">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#8C7D74]" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search services by name..."
            className="w-full rounded-xl border border-[#EAE3DC] bg-white py-2.5 pl-10 pr-4 text-sm text-[#1F1A17] focus:border-[#A84A5C] focus:outline-none"
          />
        </div>
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="rounded-xl border border-[#EAE3DC] bg-white px-4 py-2.5 text-sm text-[#1F1A17] focus:border-[#A84A5C] focus:outline-none"
        >
          <option value="all">All Statuses</option>
          <option value="active">Active Only</option>
          <option value="inactive">Inactive Only</option>
        </select>
      </div>

      {loading ? (
        <LoadingSpinner label="Loading salon services..." />
      ) : error ? (
        <div className="rounded-2xl border border-rose-200 bg-rose-50 p-6 text-sm text-rose-800">
          {error}
        </div>
      ) : services.length === 0 ? (
        <div className="rounded-2xl border border-[#EAE3DC] bg-white p-12 text-center">
          <p className="text-sm text-[#6B5E57]">No salon services found.</p>
          <Link
            href="/dashboard/admin/services/new"
            className="mt-4 inline-block rounded-lg bg-[#A84A5C] px-4 py-2 text-xs font-semibold text-white"
          >
            Add First Service
          </Link>
        </div>
      ) : (
        <div className="overflow-hidden rounded-2xl border border-[#EAE3DC] bg-white shadow-xs">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[760px] text-left text-sm">
              <thead className="border-b border-[#EAE3DC] bg-[#FAF8F5] text-xs uppercase text-[#6B5E57]">
                <tr>
                  <th className="px-5 py-3.5">Service</th>
                  <th className="px-4 py-3.5">Category</th>
                  <th className="px-4 py-3.5">Price</th>
                  <th className="px-4 py-3.5">Duration</th>
                  <th className="px-4 py-3.5">Status</th>
                  <th className="px-5 py-3.5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#F3ECE6]">
                {services.map((service) => (
                  <tr key={service._id} className="hover:bg-[#FCFBF9]">
                    <td className="px-5 py-4">
                      <div className="flex items-center gap-3">
                        <img
                          src={service.image}
                          alt={service.serviceName}
                          className="h-11 w-14 shrink-0 rounded-lg object-cover"
                        />
                        <div className="min-w-0">
                          <p className="font-semibold text-[#1F1A17]">
                            {service.serviceName}
                          </p>
                          <p className="max-w-xs truncate text-xs text-[#6B5E57]">
                            {service.description}
                          </p>
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-4 text-[#574C45]">
                      {service.category}
                    </td>
                    <td className="px-4 py-4 font-semibold text-[#1F1A17]">
                      ${service.price.toFixed(2)}
                    </td>
                    <td className="px-4 py-4 text-[#574C45]">
                      {service.duration} min
                    </td>
                    <td className="px-4 py-4">
                      <StatusBadge status={service.status} />
                    </td>
                    <td className="px-5 py-4">
                      <div className="flex items-center justify-end gap-2">
                        <button
                          type="button"
                          disabled={togglingId === service._id}
                          onClick={() => handleToggleStatus(service)}
                          title={
                            service.status === "active"
                              ? "Deactivate Service"
                              : "Activate Service"
                          }
                          className="inline-flex items-center gap-1 rounded-lg border border-[#EAE3DC] px-2.5 py-1.5 text-xs font-medium text-[#1F1A17] hover:bg-[#FAF8F5] disabled:opacity-50"
                        >
                          <Power className="h-3.5 w-3.5" />
                          {service.status === "active"
                            ? "Deactivate"
                            : "Activate"}
                        </button>
                        <Link
                          href={`/dashboard/admin/services/${service._id}/edit`}
                          className="inline-flex items-center gap-1 rounded-lg border border-[#EAE3DC] px-2.5 py-1.5 text-xs font-medium text-[#1F1A17] hover:bg-[#FAF8F5]"
                        >
                          <Pencil className="h-3.5 w-3.5" />
                          Edit
                        </Link>
                        <button
                          type="button"
                          onClick={() => setDeleteTarget(service)}
                          className="inline-flex items-center gap-1 rounded-lg border border-rose-200 bg-rose-50 px-2.5 py-1.5 text-xs font-semibold text-rose-700 hover:bg-rose-100"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                          Delete
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Delete Salon Service?"
        description={`Are you sure you want to permanently delete "${deleteTarget?.serviceName}"?`}
        confirmLabel="Delete Service"
        destructive
        loading={deleting}
        onConfirm={handleConfirmDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
}

export default function ManageServicesPage() {
  return (
    <ProtectedRoute allowedRoles={["admin"]}>
      <DashboardShell role="admin">
        <ManageServicesContent />
      </DashboardShell>
    </ProtectedRoute>
  );
}
