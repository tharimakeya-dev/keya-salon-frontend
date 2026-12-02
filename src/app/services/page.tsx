"use client";

import React, { Suspense, useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { Search, SlidersHorizontal, ArrowUpDown, X } from "lucide-react";
import { MainShell } from "@/components/MainShell";
import { ServiceCard } from "@/components/ServiceCard";
import { LoadingSpinner } from "@/components/LoadingSpinner";
import { apiRequest } from "@/lib/api";
import { SERVICE_CATEGORIES, type SalonService } from "@/types";

function BrowseServicesContent() {
  const searchParams = useSearchParams();
  const router = useRouter();

  const initialCategory = searchParams.get("category") || "all";
  const initialSearch = searchParams.get("search") || "";
  const initialSort = searchParams.get("sort") || "newest";

  const [search, setSearch] = useState(initialSearch);
  const [debouncedSearch, setDebouncedSearch] = useState(initialSearch);
  const [category, setCategory] = useState(initialCategory);
  const [sort, setSort] = useState(initialSort);

  const [services, setServices] = useState<SalonService[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Sync URL category param changes (e.g. clicking links from Home)
  useEffect(() => {
    const paramCat = searchParams.get("category") || "all";
    setCategory(paramCat);
  }, [searchParams]);

  // Debounce search input
  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(search.trim());
    }, 300);
    return () => clearTimeout(timer);
  }, [search]);

  useEffect(() => {
    let active = true;

    async function fetchServices() {
      try {
        setLoading(true);
        setError(null);

        const params = new URLSearchParams();
        if (debouncedSearch) params.set("search", debouncedSearch);
        if (category && category !== "all") params.set("category", category);
        if (sort && sort !== "newest") params.set("sort", sort);

        const qs = params.toString();
        const res = await apiRequest<{ success: boolean; data: SalonService[] }>(
          `/api/services${qs ? `?${qs}` : ""}`
        );

        if (!active) return;
        setServices(res.data || []);
      } catch (err) {
        if (!active) return;
        setError(
          err instanceof Error
            ? err.message
            : "Failed to load salon services."
        );
      } finally {
        if (active) setLoading(false);
      }
    }

    fetchServices();
    return () => {
      active = false;
    };
  }, [debouncedSearch, category, sort]);

  function handleCategoryChange(nextCategory: string) {
    setCategory(nextCategory);
    const params = new URLSearchParams();
    if (nextCategory !== "all") params.set("category", nextCategory);
    const qs = params.toString();
    router.replace(`/services${qs ? `?${qs}` : ""}`, { scroll: false });
  }

  function clearFilters() {
    setSearch("");
    setDebouncedSearch("");
    setCategory("all");
    setSort("newest");
    router.replace("/services", { scroll: false });
  }

  const hasActiveFilters =
    Boolean(debouncedSearch) || category !== "all" || sort !== "newest";

  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
      {/* Header */}
      <div className="border-b border-[#EAE3DC] pb-8">
        <p className="text-xs font-semibold uppercase tracking-widest text-[#A84A5C]">
          Salon Menu
        </p>
        <h1 className="mt-1 font-display text-3xl font-bold text-[#1F1A17] sm:text-4xl">
          Browse Salon Services
        </h1>
        <p className="mt-2 max-w-2xl text-sm text-[#6B5E57]">
          Explore all active salon services. Search by name, filter by category,
          or sort by price to find the perfect treatment.
        </p>

        {/* Search, Filter & Sort Controls */}
        <div className="mt-6 grid grid-cols-1 gap-3 md:grid-cols-12">
          {/* Search by Name */}
          <div className="relative md:col-span-5">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#8C7D74]" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search services by name..."
              className="w-full rounded-xl border border-[#EAE3DC] bg-white py-2.5 pl-10 pr-4 text-sm text-[#1F1A17] placeholder:text-[#9A8C83] focus:border-[#A84A5C] focus:outline-none focus:ring-2 focus:ring-[#A84A5C]/15"
            />
          </div>

          {/* Category Filter */}
          <div className="relative md:col-span-4">
            <SlidersHorizontal className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#8C7D74]" />
            <select
              value={category}
              onChange={(e) => handleCategoryChange(e.target.value)}
              aria-label="Filter by category"
              className="w-full appearance-none rounded-xl border border-[#EAE3DC] bg-white py-2.5 pl-10 pr-8 text-sm text-[#1F1A17] focus:border-[#A84A5C] focus:outline-none focus:ring-2 focus:ring-[#A84A5C]/15"
            >
              <option value="all">All Categories</option>
              {SERVICE_CATEGORIES.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>
          </div>

          {/* Price Sort */}
          <div className="relative md:col-span-3">
            <ArrowUpDown className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#8C7D74]" />
            <select
              value={sort}
              onChange={(e) => setSort(e.target.value)}
              aria-label="Sort services by price"
              className="w-full appearance-none rounded-xl border border-[#EAE3DC] bg-white py-2.5 pl-10 pr-8 text-sm text-[#1F1A17] focus:border-[#A84A5C] focus:outline-none focus:ring-2 focus:ring-[#A84A5C]/15"
            >
              <option value="newest">Sort: Featured</option>
              <option value="price_asc">Price: Low to High</option>
              <option value="price_desc">Price: High to Low</option>
            </select>
          </div>
        </div>

        {hasActiveFilters && (
          <div className="mt-4 flex items-center justify-between">
            <p className="text-xs text-[#6B5E57]">
              Showing {services.length}{" "}
              {services.length === 1 ? "service" : "services"}
            </p>
            <button
              type="button"
              onClick={clearFilters}
              className="inline-flex items-center gap-1 text-xs font-semibold text-[#A84A5C] hover:underline"
            >
              <X className="h-3.5 w-3.5" />
              Reset Filters
            </button>
          </div>
        )}
      </div>

      {/* Results */}
      <div className="mt-8">
        {loading ? (
          <LoadingSpinner label="Fetching salon services..." />
        ) : error ? (
          <div className="rounded-2xl border border-rose-200 bg-rose-50 p-6 text-center">
            <p className="text-sm font-medium text-rose-800">{error}</p>
          </div>
        ) : services.length === 0 ? (
          <div className="rounded-2xl border border-[#EAE3DC] bg-white p-12 text-center">
            <h3 className="font-display text-lg font-semibold text-[#1F1A17]">
              No matching services found
            </h3>
            <p className="mt-1.5 text-sm text-[#6B5E57]">
              Try adjusting your search keywords or selecting a different
              category.
            </p>
            {hasActiveFilters && (
              <button
                type="button"
                onClick={clearFilters}
                className="mt-4 rounded-lg bg-[#A84A5C] px-4 py-2 text-xs font-semibold text-white hover:bg-[#8E3B4B]"
              >
                Show All Services
              </button>
            )}
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {services.map((service) => (
              <ServiceCard key={service._id} service={service} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

export default function BrowseServicesPage() {
  return (
    <MainShell>
      <Suspense fallback={<LoadingSpinner label="Loading services..." fullHeight />}>
        <BrowseServicesContent />
      </Suspense>
    </MainShell>
  );
}
