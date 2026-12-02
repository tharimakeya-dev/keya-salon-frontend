"use client";

import React, { Suspense, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Loader2, Eye, EyeOff } from "lucide-react";
import { toast } from "sonner";
import { MainShell } from "@/components/MainShell";
import { LoadingSpinner } from "@/components/LoadingSpinner";
import { authClient } from "@/lib/auth-client";
import { useAuth } from "@/context/AuthContext";

function SignInForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { refreshUser, signOutUser } = useAuth();

  const callbackUrl = searchParams.get("callbackUrl");

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [googleLoading, setGoogleLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();

    try {
      setSubmitting(true);
      const result = await authClient.signIn.email({
        email: email.trim().toLowerCase(),
        password,
      });

      if (result.error) {
        toast.error(result.error.message || "Invalid email or password.");
        return;
      }

      const profile = await refreshUser();

      if (profile?.isBlocked) {
        await signOutUser();
        toast.error(
          "Your account has been blocked by the administrator. Access denied."
        );
        return;
      }

      toast.success(`Welcome back${profile?.name ? `, ${profile.name}` : ""}!`);

      if (profile?.role === "admin") {
        router.replace("/dashboard/admin");
      } else if (callbackUrl && callbackUrl.startsWith("/")) {
        router.replace(callbackUrl);
      } else {
        router.replace("/dashboard/customer");
      }
    } catch (err) {
      toast.error(
        err instanceof Error ? err.message : "Failed to sign in."
      );
    } finally {
      setSubmitting(false);
    }
  }

  async function handleGoogleSignIn() {
    try {
      setGoogleLoading(true);
      const target =
        callbackUrl && callbackUrl.startsWith("/") ? callbackUrl : "/dashboard";
      const result = await authClient.signIn.social({
        provider: "google",
        callbackURL: target,
      });
      if (result?.error) {
        toast.error(result.error.message || "Google sign in failed.");
        setGoogleLoading(false);
      }
    } catch (err) {
      toast.error(
        err instanceof Error
          ? err.message
          : "Google authentication could not be started."
      );
      setGoogleLoading(false);
    }
  }

  return (
    <div className="mx-auto flex max-w-md flex-col justify-center px-4 py-14 sm:px-6">
      <div className="rounded-2xl border border-[#EAE3DC] bg-white p-7 shadow-xs sm:p-8">
        <div className="text-center">
          <h1 className="font-display text-3xl font-bold text-[#1F1A17]">
            Welcome Back
          </h1>
          <p className="mt-2 text-sm text-[#6B5E57]">
            Sign in to access your Keya Salon dashboard and appointments.
          </p>
        </div>

        <button
          type="button"
          disabled={googleLoading || submitting}
          onClick={handleGoogleSignIn}
          className="mt-6 flex w-full items-center justify-center gap-2.5 rounded-xl border border-[#EAE3DC] bg-white px-4 py-2.5 text-sm font-semibold text-[#1F1A17] transition hover:bg-[#FAF8F5] disabled:opacity-60"
        >
          {googleLoading ? (
            <Loader2 className="h-4 w-4 animate-spin" />
          ) : (
            <svg className="h-4 w-4" viewBox="0 0 24 24">
              <path
                fill="#4285F4"
                d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
              />
              <path
                fill="#34A853"
                d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
              />
              <path
                fill="#FBBC05"
                d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
              />
              <path
                fill="#EA4335"
                d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
              />
            </svg>
          )}
          Continue with Google
        </button>

        <div className="my-6 flex items-center gap-3">
          <div className="h-px flex-1 bg-[#EAE3DC]" />
          <span className="text-xs font-medium text-[#8C7D74]">
            or sign in with email
          </span>
          <div className="h-px flex-1 bg-[#EAE3DC]" />
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label
              htmlFor="email"
              className="block text-sm font-medium text-[#1F1A17]"
            >
              Email Address
            </label>
            <input
              id="email"
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.com"
              className="mt-1.5 w-full rounded-xl border border-[#EAE3DC] px-3.5 py-2.5 text-sm text-[#1F1A17] focus:border-[#A84A5C] focus:outline-none focus:ring-2 focus:ring-[#A84A5C]/15"
            />
          </div>

          <div>
            <label
              htmlFor="password"
              className="block text-sm font-medium text-[#1F1A17]"
            >
              Password
            </label>
            <div className="relative mt-1.5">
              <input
                id="password"
                type={showPassword ? "text" : "password"}
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter your password"
                className="w-full rounded-xl border border-[#EAE3DC] py-2.5 pl-3.5 pr-10 text-sm text-[#1F1A17] focus:border-[#A84A5C] focus:outline-none focus:ring-2 focus:ring-[#A84A5C]/15"
              />
              <button
                type="button"
                onClick={() => setShowPassword((prev) => !prev)}
                aria-label="Toggle password visibility"
                className="absolute right-3 top-1/2 -translate-y-1/2 text-[#6B5E57]"
              >
                {showPassword ? (
                  <EyeOff className="h-4 w-4" />
                ) : (
                  <Eye className="h-4 w-4" />
                )}
              </button>
            </div>
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="mt-2 flex w-full items-center justify-center gap-2 rounded-xl bg-[#A84A5C] px-4 py-3 text-sm font-semibold text-white transition hover:bg-[#8E3B4B] disabled:opacity-60"
          >
            {submitting ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                Signing In...
              </>
            ) : (
              "Sign In"
            )}
          </button>
        </form>

        <p className="mt-6 text-center text-sm text-[#6B5E57]">
          Don&apos;t have an account?{" "}
          <Link
            href="/sign-up"
            className="font-semibold text-[#A84A5C] hover:underline"
          >
            Sign Up
          </Link>
        </p>
      </div>
    </div>
  );
}

export default function SignInPage() {
  return (
    <MainShell>
      <Suspense fallback={<LoadingSpinner label="Loading sign in..." fullHeight />}>
        <SignInForm />
      </Suspense>
    </MainShell>
  );
}
