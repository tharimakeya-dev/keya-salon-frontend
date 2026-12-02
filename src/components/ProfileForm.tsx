"use client";

import React, { useEffect, useState } from "react";
import { Loader2, Upload, Link2, Save, User } from "lucide-react";
import { toast } from "sonner";
import { apiRequest, uploadImageFile } from "@/lib/api";
import { useAuth } from "@/context/AuthContext";
import type { UserProfile } from "@/types";

export function ProfileForm() {
  const { user, refreshUser } = useAuth();

  const [name, setName] = useState(user?.name || "");
  const [phone, setPhone] = useState(user?.phone || "");
  const [image, setImage] = useState(user?.image || "");
  const [imageMode, setImageMode] = useState<"upload" | "url">("upload");
  const [uploading, setUploading] = useState(false);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (user) {
      setName(user.name || "");
      setPhone(user.phone || "");
      setImage(user.image || "");
    }
  }, [user]);

  async function handleFileUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;

    try {
      setUploading(true);
      const url = await uploadImageFile(file);
      setImage(url);
      toast.success("Profile image uploaded.");
    } catch (err) {
      toast.error(
        err instanceof Error ? err.message : "Failed to upload image."
      );
    } finally {
      setUploading(false);
    }
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();

    if (name.trim().length < 2) {
      toast.error("Name must be at least 2 characters.");
      return;
    }

    try {
      setSaving(true);
      await apiRequest<{ success: boolean; data: UserProfile }>("/api/users/me", {
        method: "PATCH",
        auth: true,
        body: JSON.stringify({
          name: name.trim(),
          image: image.trim(),
          phone: phone.trim(),
        }),
      });

      await refreshUser();
      toast.success("Profile updated successfully.");
    } catch (err) {
      toast.error(
        err instanceof Error ? err.message : "Failed to update profile."
      );
    } finally {
      setSaving(false);
    }
  }

  return (
    <div>
      <div className="mb-6">
        <h1 className="font-display text-2xl font-bold text-[#1F1A17] sm:text-3xl">
          My Profile
        </h1>
        <p className="mt-1 text-sm text-[#6B5E57]">
          Update your personal details and profile picture.
        </p>
      </div>

      <div className="max-w-2xl rounded-2xl border border-[#EAE3DC] bg-white p-6 shadow-xs sm:p-8">
        {/* Profile Header Preview */}
        <div className="flex items-center gap-4 border-b border-[#F1EAE3] pb-6">
          {image ? (
            <img
              src={image}
              alt={name || "Profile"}
              className="h-16 w-16 rounded-full border border-[#EAE3DC] object-cover"
            />
          ) : (
            <span className="flex h-16 w-16 items-center justify-center rounded-full bg-[#F9EEF0] text-[#A84A5C]">
              <User className="h-7 w-7" />
            </span>
          )}
          <div>
            <p className="font-display text-lg font-bold text-[#1F1A17]">
              {name || user?.name}
            </p>
            <p className="text-sm text-[#6B5E57]">{user?.email}</p>
            <span className="mt-1 inline-block rounded-full bg-[#F9EEF0] px-2.5 py-0.5 text-xs font-semibold capitalize text-[#A84A5C]">
              {user?.role}
            </span>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="mt-6 space-y-5">
          <div>
            <label
              htmlFor="profile-name"
              className="block text-sm font-medium text-[#1F1A17]"
            >
              Full Name
            </label>
            <input
              id="profile-name"
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="mt-1.5 w-full rounded-xl border border-[#EAE3DC] px-3.5 py-2.5 text-sm text-[#1F1A17] focus:border-[#A84A5C] focus:outline-none focus:ring-2 focus:ring-[#A84A5C]/15"
            />
          </div>

          <div>
            <label
              htmlFor="profile-email"
              className="block text-sm font-medium text-[#1F1A17]"
            >
              Email Address
            </label>
            <input
              id="profile-email"
              type="email"
              disabled
              value={user?.email || ""}
              className="mt-1.5 w-full cursor-not-allowed rounded-xl border border-[#EAE3DC] bg-[#FAF8F5] px-3.5 py-2.5 text-sm text-[#6B5E57]"
            />
          </div>

          <div>
            <label
              htmlFor="profile-phone"
              className="block text-sm font-medium text-[#1F1A17]"
            >
              Phone Number
            </label>
            <input
              id="profile-phone"
              type="tel"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder="+1 (555) 123-4567"
              className="mt-1.5 w-full rounded-xl border border-[#EAE3DC] px-3.5 py-2.5 text-sm text-[#1F1A17] focus:border-[#A84A5C] focus:outline-none focus:ring-2 focus:ring-[#A84A5C]/15"
            />
          </div>

          <div>
            <div className="flex items-center justify-between">
              <label className="block text-sm font-medium text-[#1F1A17]">
                Profile Image
              </label>
              <div className="inline-flex rounded-lg border border-[#EAE3DC] p-0.5 text-xs">
                <button
                  type="button"
                  onClick={() => setImageMode("upload")}
                  className={`inline-flex items-center gap-1 rounded-md px-2.5 py-1 font-medium ${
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
                  className={`inline-flex items-center gap-1 rounded-md px-2.5 py-1 font-medium ${
                    imageMode === "url"
                      ? "bg-[#F9EEF0] text-[#A84A5C]"
                      : "text-[#6B5E57]"
                  }`}
                >
                  <Link2 className="h-3 w-3" />
                  Image URL
                </button>
              </div>
            </div>

            {imageMode === "upload" ? (
              <div className="mt-1.5">
                <input
                  type="file"
                  accept="image/jpeg,image/png,image/webp,image/gif"
                  onChange={handleFileUpload}
                  disabled={uploading}
                  className="block w-full cursor-pointer rounded-xl border border-[#EAE3DC] bg-[#FAF8F5] text-xs text-[#6B5E57] file:mr-3 file:border-0 file:bg-[#F9EEF0] file:px-3.5 file:py-2.5 file:text-xs file:font-semibold file:text-[#A84A5C] hover:file:bg-[#F3DCE1]"
                />
                {uploading && (
                  <p className="mt-1.5 flex items-center gap-1.5 text-xs text-[#6B5E57]">
                    <Loader2 className="h-3.5 w-3.5 animate-spin text-[#A84A5C]" />
                    Uploading to ImgBB...
                  </p>
                )}
              </div>
            ) : (
              <input
                type="url"
                value={image}
                onChange={(e) => setImage(e.target.value)}
                placeholder="https://example.com/profile.jpg"
                className="mt-1.5 w-full rounded-xl border border-[#EAE3DC] px-3.5 py-2.5 text-sm text-[#1F1A17] focus:border-[#A84A5C] focus:outline-none focus:ring-2 focus:ring-[#A84A5C]/15"
              />
            )}
          </div>

          <div className="pt-2">
            <button
              type="submit"
              disabled={saving || uploading}
              className="inline-flex items-center gap-2 rounded-xl bg-[#A84A5C] px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-[#8E3B4B] disabled:opacity-60"
            >
              {saving ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Saving Changes...
                </>
              ) : (
                <>
                  <Save className="h-4 w-4" />
                  Save Changes
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
