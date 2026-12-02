"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { Loader2, Upload, Image as ImageIcon, Save } from "lucide-react";
import { toast } from "sonner";
import { apiRequest, uploadImageFile } from "@/lib/api";
import { SERVICE_CATEGORIES, type SalonService } from "@/types";

interface ServiceFormProps {
  mode: "create" | "edit";
  initialData?: SalonService;
}

export function ServiceForm({ mode, initialData }: ServiceFormProps) {
  const router = useRouter();

  const [serviceName, setServiceName] = useState(
    initialData?.serviceName || ""
  );
  const [category, setCategory] = useState(
    initialData?.category || SERVICE_CATEGORIES[0]
  );
  const [description, setDescription] = useState(
    initialData?.description || ""
  );
  const [price, setPrice] = useState(
    initialData?.price ? String(initialData.price) : ""
  );
  const [duration, setDuration] = useState(
    initialData?.duration ? String(initialData.duration) : ""
  );
  const [image, setImage] = useState(initialData?.image || "");
  const [status, setStatus] = useState<"active" | "inactive">(
    initialData?.status || "active"
  );

  const [uploading, setUploading] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  async function handleImageUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;

    try {
      setUploading(true);
      const uploadedUrl = await uploadImageFile(file);
      setImage(uploadedUrl);
      toast.success("Service image uploaded successfully.");
    } catch (err) {
      toast.error(
        err instanceof Error ? err.message : "Failed to upload service image."
      );
    } finally {
      setUploading(false);
    }
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();

    const parsedPrice = Number(price);
    const parsedDuration = Number(duration);

    if (serviceName.trim().length < 2) {
      toast.error("Service name must be at least 2 characters.");
      return;
    }

    if (description.trim().length < 10) {
      toast.error("Description must be at least 10 characters.");
      return;
    }

    if (Number.isNaN(parsedPrice) || parsedPrice <= 0) {
      toast.error("Price must be a positive number.");
      return;
    }

    if (Number.isNaN(parsedDuration) || parsedDuration <= 0) {
      toast.error("Estimated duration must be a positive number.");
      return;
    }

    if (!image) {
      toast.error("Please upload a service image before submitting.");
      return;
    }

    try {
      setSubmitting(true);
      const payload = {
        serviceName: serviceName.trim(),
        category,
        description: description.trim(),
        price: parsedPrice,
        duration: Math.round(parsedDuration),
        image,
        status,
      };

      if (mode === "create") {
        await apiRequest("/api/services", {
          method: "POST",
          auth: true,
          body: JSON.stringify(payload),
        });
        toast.success("Salon service added successfully.");
      } else if (initialData?._id) {
        await apiRequest(`/api/services/${initialData._id}`, {
          method: "PATCH",
          auth: true,
          body: JSON.stringify(payload),
        });
        toast.success("Salon service updated successfully.");
      }

      router.push("/dashboard/admin/services");
    } catch (err) {
      toast.error(
        err instanceof Error ? err.message : "Failed to save salon service."
      );
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="max-w-3xl rounded-2xl border border-[#EAE3DC] bg-white p-6 shadow-xs sm:p-8">
      <form onSubmit={handleSubmit} className="space-y-5">
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
          <div className="sm:col-span-2">
            <label
              htmlFor="serviceName"
              className="block text-sm font-medium text-[#1F1A17]"
            >
              Service Name
            </label>
            <input
              id="serviceName"
              type="text"
              required
              value={serviceName}
              onChange={(e) => setServiceName(e.target.value)}
              placeholder="e.g. Signature Precision Haircut"
              className="mt-1.5 w-full rounded-xl border border-[#EAE3DC] px-3.5 py-2.5 text-sm text-[#1F1A17] focus:border-[#A84A5C] focus:outline-none focus:ring-2 focus:ring-[#A84A5C]/15"
            />
          </div>

          <div>
            <label
              htmlFor="category"
              className="block text-sm font-medium text-[#1F1A17]"
            >
              Service Category
            </label>
            <select
              id="category"
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className="mt-1.5 w-full rounded-xl border border-[#EAE3DC] bg-white px-3.5 py-2.5 text-sm text-[#1F1A17] focus:border-[#A84A5C] focus:outline-none focus:ring-2 focus:ring-[#A84A5C]/15"
            >
              {SERVICE_CATEGORIES.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label
              htmlFor="status"
              className="block text-sm font-medium text-[#1F1A17]"
            >
              Service Status
            </label>
            <select
              id="status"
              value={status}
              onChange={(e) =>
                setStatus(e.target.value as "active" | "inactive")
              }
              className="mt-1.5 w-full rounded-xl border border-[#EAE3DC] bg-white px-3.5 py-2.5 text-sm text-[#1F1A17] focus:border-[#A84A5C] focus:outline-none focus:ring-2 focus:ring-[#A84A5C]/15"
            >
              <option value="active">Active</option>
              <option value="inactive">Inactive</option>
            </select>
          </div>

          <div>
            <label
              htmlFor="price"
              className="block text-sm font-medium text-[#1F1A17]"
            >
              Price (USD)
            </label>
            <input
              id="price"
              type="number"
              step="0.01"
              min="1"
              required
              value={price}
              onChange={(e) => setPrice(e.target.value)}
              placeholder="e.g. 65"
              className="mt-1.5 w-full rounded-xl border border-[#EAE3DC] px-3.5 py-2.5 text-sm text-[#1F1A17] focus:border-[#A84A5C] focus:outline-none focus:ring-2 focus:ring-[#A84A5C]/15"
            />
          </div>

          <div>
            <label
              htmlFor="duration"
              className="block text-sm font-medium text-[#1F1A17]"
            >
              Estimated Duration (minutes)
            </label>
            <input
              id="duration"
              type="number"
              min="5"
              step="5"
              required
              value={duration}
              onChange={(e) => setDuration(e.target.value)}
              placeholder="e.g. 60"
              className="mt-1.5 w-full rounded-xl border border-[#EAE3DC] px-3.5 py-2.5 text-sm text-[#1F1A17] focus:border-[#A84A5C] focus:outline-none focus:ring-2 focus:ring-[#A84A5C]/15"
            />
          </div>
        </div>

        <div>
          <label
            htmlFor="description"
            className="block text-sm font-medium text-[#1F1A17]"
          >
            Description
          </label>
          <textarea
            id="description"
            rows={4}
            required
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Describe what is included in this salon service..."
            className="mt-1.5 w-full rounded-xl border border-[#EAE3DC] px-3.5 py-2.5 text-sm text-[#1F1A17] focus:border-[#A84A5C] focus:outline-none focus:ring-2 focus:ring-[#A84A5C]/15"
          />
        </div>

        {/* Service Image Upload ONLY (No URL input per requirements) */}
        <div>
          <label className="block text-sm font-medium text-[#1F1A17]">
            Service Image (Upload via ImgBB)
          </label>
          <div className="mt-2 rounded-xl border border-dashed border-[#D5C9BE] bg-[#FAF8F5] p-5">
            {image ? (
              <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
                <img
                  src={image}
                  alt="Service preview"
                  className="h-28 w-40 rounded-xl border border-[#EAE3DC] object-cover"
                />
                <div className="flex-1">
                  <p className="text-sm font-medium text-[#1F1A17]">
                    Image uploaded
                  </p>
                  <p className="mt-0.5 text-xs text-[#6B5E57]">
                    Upload a new image file to replace the current photo.
                  </p>
                  <label className="mt-3 inline-flex cursor-pointer items-center gap-2 rounded-lg border border-[#EAE3DC] bg-white px-3.5 py-2 text-xs font-semibold text-[#1F1A17] transition hover:bg-[#FAF8F5]">
                    <Upload className="h-3.5 w-3.5 text-[#A84A5C]" />
                    {uploading ? "Uploading..." : "Replace Image"}
                    <input
                      type="file"
                      accept="image/jpeg,image/png,image/webp,image/gif"
                      onChange={handleImageUpload}
                      disabled={uploading}
                      className="hidden"
                    />
                  </label>
                </div>
              </div>
            ) : (
              <div className="flex flex-col items-center justify-center py-4 text-center">
                <ImageIcon className="h-9 w-9 text-[#A89A90]" />
                <p className="mt-2 text-sm font-medium text-[#1F1A17]">
                  Upload a service photo
                </p>
                <p className="mt-0.5 text-xs text-[#6B5E57]">
                  PNG, JPG, WebP, or GIF up to 5MB
                </p>
                <label className="mt-4 inline-flex cursor-pointer items-center gap-2 rounded-xl bg-[#A84A5C] px-4 py-2 text-xs font-semibold text-white transition hover:bg-[#8E3B4B]">
                  {uploading ? (
                    <>
                      <Loader2 className="h-3.5 w-3.5 animate-spin" />
                      Uploading Image...
                    </>
                  ) : (
                    <>
                      <Upload className="h-3.5 w-3.5" />
                      Choose Image File
                    </>
                  )}
                  <input
                    type="file"
                    accept="image/jpeg,image/png,image/webp,image/gif"
                    onChange={handleImageUpload}
                    disabled={uploading}
                    className="hidden"
                  />
                </label>
              </div>
            )}
          </div>
        </div>

        <div className="flex items-center justify-end gap-3 border-t border-[#F1EAE3] pt-5">
          <button
            type="button"
            disabled={submitting}
            onClick={() => router.push("/dashboard/admin/services")}
            className="rounded-xl border border-[#EAE3DC] px-4 py-2.5 text-sm font-medium text-[#1F1A17] hover:bg-[#FAF8F5]"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={submitting || uploading}
            className="inline-flex items-center gap-2 rounded-xl bg-[#A84A5C] px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-[#8E3B4B] disabled:opacity-60"
          >
            {submitting ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                Saving...
              </>
            ) : (
              <>
                <Save className="h-4 w-4" />
                {mode === "create" ? "Add Service" : "Update Service"}
              </>
            )}
          </button>
        </div>
      </form>
    </div>
  );
}
