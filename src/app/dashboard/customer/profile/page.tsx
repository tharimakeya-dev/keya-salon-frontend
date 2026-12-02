"use client";

import React from "react";
import { ProtectedRoute } from "@/components/ProtectedRoute";
import { DashboardShell } from "@/components/DashboardShell";
import { ProfileForm } from "@/components/ProfileForm";

export default function CustomerProfilePage() {
  return (
    <ProtectedRoute allowedRoles={["customer"]}>
      <DashboardShell role="customer">
        <ProfileForm />
      </DashboardShell>
    </ProtectedRoute>
  );
}
