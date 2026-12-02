"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { ProtectedRoute } from "@/components/ProtectedRoute";
import { DashboardShell } from "@/components/DashboardShell";
import { ServiceForm } from "@/components/ServiceForm";
import { LoadingSpinner } from "@/components/LoadingSpinner";
import { apiRequest } from "@/lib/api";
import type { SalonService } from "@/types";

function EditServiceContent() {
  const params = useParams();
  const id = typeof params?.id === "string" ? params.id : "";

  const [service, setService] = useState<SalonService | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;

    async function loadService() {
      try {
        setLoading(true);
        const res = await apiRequest<{ success: boolean; data: SalonService }>(
          `/api/services/${encodeURIComponent(id)}`,
          { auth: true }
        );
        if (!active) return;
        setService(res.data);
      } catch (err) {
        if (!active) return;
        setError(
          err instanceof Error ? err.message : "Failed to load salon service."
        );
      } finally {
        if (active) setLoading(false);
      }
    }

    if (id) loadService();
    return () => {
      active = false;
    };
  }, [id]);

  return (
    <div>
      <Link
        href="/dashboard/admin/services"
        className="inline-flex items-center gap-1.5 text-sm font-medium text-[#6B5E57] hover:text-[#1F1A17]"
      >
        <ArrowLeft className="h-4 w-4" />
        Back to Manage Services
      </Link>
      <div className="mb-6 mt-3">
        <h1 className="font-display text-2xl font-bold text-[#1F1A17] sm:text-3xl">
          Update Salon Service
        </h1>
        <p className="mt-1 text-sm text-[#6B5E57]">
          Modify service pricing, details, image, or active status.
        </p>
      </div>

      {loading ? (
        <LoadingSpinner label="Loading service details..." />
      ) : error || !service ? (
        <div className="rounded-2xl border border-rose-200 bg-rose-50 p-6 text-sm text-rose-800">
          {error || "Service not found."}
        </div>
      ) : (
        <ServiceForm mode="edit" initialData={service} />
      )}
    </div>
  );
}

export default function EditServicePage() {
  return (
    <ProtectedRoute allowedRoles={["admin"]}>
      <DashboardShell role="admin">
        <EditServiceContent />
      </DashboardShell>
    </ProtectedRoute>
  );
}
