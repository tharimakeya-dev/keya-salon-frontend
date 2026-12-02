"use client";

import React from "react";
import { ProtectedRoute } from "@/components/ProtectedRoute";
import { DashboardShell } from "@/components/DashboardShell";
import { ProfileForm } from "@/components/ProfileForm";

export default function AdminProfilePage() {
  return (
    <ProtectedRoute allowedRoles={["admin"]}>
      <DashboardShell role="admin">
        <ProfileForm />
      </DashboardShell>
    </ProtectedRoute>
  );
}
