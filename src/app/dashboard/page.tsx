"use client";

import React, { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/context/AuthContext";
import { LoadingSpinner } from "@/components/LoadingSpinner";
import { MainShell } from "@/components/MainShell";

export default function DashboardRedirectPage() {
  const { user, loading, isAuthenticated } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (loading) return;
    if (!isAuthenticated || !user) {
      router.replace("/sign-in");
      return;
    }

    router.replace(
      user.role === "admin" ? "/dashboard/admin" : "/dashboard/customer"
    );
  }, [loading, isAuthenticated, user, router]);

  return (
    <MainShell>
      <LoadingSpinner label="Redirecting to your dashboard..." fullHeight />
    </MainShell>
  );
}
