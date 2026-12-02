"use client";

import React, { useEffect } from "react";
import { usePathname, useRouter } from "next/navigation";
import { ShieldAlert } from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import { LoadingSpinner } from "./LoadingSpinner";

interface ProtectedRouteProps {
  children: React.ReactNode;
  allowedRoles?: Array<"customer" | "admin">;
}

export function ProtectedRoute({
  children,
  allowedRoles,
}: ProtectedRouteProps) {
  const { user, loading, isAuthenticated, isBlocked, signOutUser } = useAuth();
  const router = useRouter();
  const pathname = usePathname();

  useEffect(() => {
    if (loading) return;

    if (!isAuthenticated) {
      const callbackUrl = encodeURIComponent(pathname || "/");
      router.replace(`/sign-in?callbackUrl=${callbackUrl}`);
      return;
    }

    if (
      user &&
      !isBlocked &&
      allowedRoles &&
      !allowedRoles.includes(user.role)
    ) {
      const target =
        user.role === "admin" ? "/dashboard/admin" : "/dashboard/customer";
      router.replace(target);
    }
  }, [loading, isAuthenticated, isBlocked, user, allowedRoles, router, pathname]);

  if (loading) {
    return <LoadingSpinner label="Verifying your session..." fullHeight />;
  }

  if (!isAuthenticated) {
    return <LoadingSpinner label="Redirecting to Sign In..." fullHeight />;
  }

  if (isBlocked) {
    return (
      <div className="flex min-h-[70vh] items-center justify-center px-4">
        <div className="max-w-md rounded-2xl border border-rose-200 bg-white p-8 text-center shadow-sm">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-rose-100 text-rose-700">
            <ShieldAlert className="h-6 w-6" />
          </div>
          <h2 className="mt-4 font-display text-2xl font-bold text-[#1F1A17]">
            Account Blocked
          </h2>
          <p className="mt-2 text-sm leading-relaxed text-[#6B5E57]">
            Your account has been restricted by an administrator. You cannot
            access protected Keya Salon features while blocked.
          </p>
          <button
            type="button"
            onClick={async () => {
              await signOutUser();
              router.replace("/sign-in");
            }}
            className="mt-6 rounded-lg bg-[#A84A5C] px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-[#8E3B4B]"
          >
            Sign Out
          </button>
        </div>
      </div>
    );
  }

  if (user && allowedRoles && !allowedRoles.includes(user.role)) {
    return <LoadingSpinner label="Redirecting to your dashboard..." fullHeight />;
  }

  return <>{children}</>;
}
