"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Loader2, Upload, Link2, Eye, EyeOff } from "lucide-react";
import { toast } from "sonner";
import { MainShell } from "@/components/MainShell";
import { authClient } from "@/lib/auth-client";
import { uploadImageFile } from "@/lib/api";
import { useAuth } from "@/context/AuthContext";

function validatePassword(password: string): string | null {
  if (password.length < 6) {
    return "Password must be at least 6 characters long.";
  }
  if (!/[A-Z]/.test(password)) {
    return "Password must include at least one uppercase letter.";
  }
  if (!/[a-z]/.test(password)) {
    return "Password must include at least one lowercase letter.";
  }
  return null;
}

export default function SignUpPage() {
  const router = useRouter();
  const { refreshUser } = useAuth();

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);

  const [imageMode, setImageMode] = useState<"upload" | "url">("upload");
  const [imageUrl, setImageUrl] = useState("");
  const [uploadingImage, setUploadingImage] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [googleLoading, setGoogleLoading] = useState(false);

  async function handleFileChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;

    try {
      setUploadingImage(true);
      const uploadedUrl = await uploadImageFile(file);
      setImageUrl(uploadedUrl);
      toast.success("Profile photo uploaded successfully.");
    } catch (err) {
      toast.error(
        err instanceof Error ? err.message : "Failed to upload profile image."
      );
    } finally {
      setUploadingImage(false);
    }
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();

    if (name.trim().length < 2) {
      toast.error("Please enter your full name (at least 2 characters).");
      return;
    }

    const passwordError = validatePassword(password);
    if (passwordError) {
      toast.error(passwordError);
      return;
    }

    try {
      setSubmitting(true);
      const result = await authClient.signUp.email({
        name: name.trim(),
        email: email.trim().toLowerCase(),
        password,
        image: imageUrl.trim() || undefined,
      });

      if (result.error) {
        toast.error(
          result.error.message || "Registration failed. Please try again."
        );
        return;
      }

      const profile = await refreshUser();
      toast.success("Account created successfully! Welcome to Keya Salon.");

      if (profile?.role === "admin") {
        router.replace("/dashboard/admin");
      } else {
        router.replace("/dashboard/customer");
      }
    } catch (err) {
      toast.error(
        err instanceof Error ? err.message : "Unable to create account."
      );
    } finally {
      setSubmitting(false);
    }
  }

  async function handleGoogleSignUp() {
    try {
      setGoogleLoading(true);
      const result = await authClient.signIn.social({
        provider: "google",
        callbackURL: "/dashboard",
      });
      if (result?.error) {
        toast.error(
          result.error.message || "Google authentication failed."
        );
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
    <MainShell>
      <div className="mx-auto flex max-w-md flex-col justify-center px-4 py-14 sm:px-6">
        <div className="rounded-2xl border border-[#EAE3DC] bg-white p-7 shadow-xs sm:p-8">
          <div className="text-center">
            <h1 className="font-display text-3xl font-bold text-[#1F1A17]">
              Create Your Account
            </h1>
            <p className="mt-2 text-sm text-[#6B5E57]">
              Join Keya Salon to request and manage your salon appointments
              online.
            </p>
          </div>

          <button
            type="button"
            disabled={googleLoading || submitting}
            onClick={handleGoogleSignUp}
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
              or register with email
            </span>
            <div className="h-px flex-1 bg-[#EAE3DC]" />
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label
                htmlFor="name"
                className="block text-sm font-medium text-[#1F1A17]"
              >
                Full Name
              </label>
              <input
                id="name"
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Jane Doe"
                className="mt-1.5 w-full rounded-xl border border-[#EAE3DC] px-3.5 py-2.5 text-sm text-[#1F1A17] focus:border-[#A84A5C] focus:outline-none focus:ring-2 focus:ring-[#A84A5C]/15"
              />
            </div>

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
                placeholder="jane@example.com"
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
                  placeholder="Min. 6 chars, 1 uppercase & 1 lowercase"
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
              <p className="mt-1 text-xs text-[#6B5E57]">
                Must be at least 6 characters with one uppercase and one
                lowercase letter.
              </p>
            </div>

            {/* Profile Image: Upload or Image URL */}
            <div>
              <div className="flex items-center justify-between">
                <label className="block text-sm font-medium text-[#1F1A17]">
                  Profile Image{" "}
                  <span className="font-normal text-[#6B5E57]">(Optional)</span>
                </label>
                <div className="inline-flex rounded-lg border border-[#EAE3DC] p-0.5 text-xs">
                  <button
                    type="button"
                    onClick={() => setImageMode("upload")}
                    className={`inline-flex items-center gap-1 rounded-md px-2 py-1 font-medium ${
                      imageMode === "upload"
                        ? "bg-[#F9EEF0] text-[#A84A5C]"
                        : "text-[#6B5E57]"
                    }`}
                  >
                    <Upload className="h-3 w-3" />
                    Upload
                  </button>
                  <button
                    type="button"
                    onClick={() => setImageMode("url")}
                    className={`inline-flex items-center gap-1 rounded-md px-2 py-1 font-medium ${
                      imageMode === "url"
                        ? "bg-[#F9EEF0] text-[#A84A5C]"
                        : "text-[#6B5E57]"
                    }`}
                  >
                    <Link2 className="h-3 w-3" />
                    URL
                  </button>
                </div>
              </div>

              {imageMode === "upload" ? (
                <div className="mt-1.5">
                  <input
                    type="file"
                    accept="image/jpeg,image/png,image/webp,image/gif"
                    onChange={handleFileChange}
                    disabled={uploadingImage}
                    className="block w-full cursor-pointer rounded-xl border border-[#EAE3DC] bg-[#FAF8F5] text-xs text-[#6B5E57] file:mr-3 file:border-0 file:bg-[#F9EEF0] file:px-3.5 file:py-2.5 file:text-xs file:font-semibold file:text-[#A84A5C] hover:file:bg-[#F3DCE1]"
                  />
                  {uploadingImage && (
                    <p className="mt-1.5 flex items-center gap-1.5 text-xs text-[#6B5E57]">
                      <Loader2 className="h-3.5 w-3.5 animate-spin text-[#A84A5C]" />
                      Uploading image...
                    </p>
                  )}
                </div>
              ) : (
                <input
                  type="url"
                  value={imageUrl}
                  onChange={(e) => setImageUrl(e.target.value)}
                  placeholder="https://example.com/avatar.jpg"
                  className="mt-1.5 w-full rounded-xl border border-[#EAE3DC] px-3.5 py-2.5 text-sm text-[#1F1A17] focus:border-[#A84A5C] focus:outline-none focus:ring-2 focus:ring-[#A84A5C]/15"
                />
              )}

              {imageUrl && (
                <div className="mt-2.5 flex items-center gap-3">
                  <img
                    src={imageUrl}
                    alt="Profile preview"
                    className="h-11 w-11 rounded-full border border-[#EAE3DC] object-cover"
                  />
                  <button
                    type="button"
                    onClick={() => setImageUrl("")}
                    className="text-xs font-medium text-rose-700 hover:underline"
                  >
                    Remove image
                  </button>
                </div>
              )}
            </div>

            <button
              type="submit"
              disabled={submitting || uploadingImage}
              className="mt-2 flex w-full items-center justify-center gap-2 rounded-xl bg-[#A84A5C] px-4 py-3 text-sm font-semibold text-white transition hover:bg-[#8E3B4B] disabled:opacity-60"
            >
              {submitting ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Creating Account...
                </>
              ) : (
                "Sign Up"
              )}
            </button>
          </form>

          <p className="mt-6 text-center text-sm text-[#6B5E57]">
            Already have an account?{" "}
            <Link
              href="/sign-in"
              className="font-semibold text-[#A84A5C] hover:underline"
            >
              Sign In
            </Link>
          </p>
        </div>
      </div>
    </MainShell>
  );
}
