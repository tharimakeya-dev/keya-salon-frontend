"use client";

import React from "react";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { ProtectedRoute } from "@/components/ProtectedRoute";
import { DashboardShell } from "@/components/DashboardShell";
import { ServiceForm } from "@/components/ServiceForm";

export default function AddServicePage() {
  return (
    <ProtectedRoute allowedRoles={["admin"]}>
      <DashboardShell role="admin">
        <Link
          href="/dashboard/admin/services"
          className="inline-flex items-center gap-1.5 text-sm font-medium text-[#6B5E57] hover:text-[#1F1A17]"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to Manage Services
        </Link>
        <div className="mb-6 mt-3">
          <h1 className="font-display text-2xl font-bold text-[#1F1A17] sm:text-3xl">
            Add New Salon Service
          </h1>
          <p className="mt-1 text-sm text-[#6B5E57]">
            Create a new service listing with an uploaded service photo.
          </p>
        </div>
        <ServiceForm mode="create" />
      </DashboardShell>
    </ProtectedRoute>
  );
}
