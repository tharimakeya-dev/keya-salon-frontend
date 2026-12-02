"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  Scissors,
  Palette,
  Sparkles,
  Heart,
  Brush,
  Hand,
  Flower2,
  CalendarCheck,
  CreditCard,
  Search,
} from "lucide-react";
import { MainShell } from "@/components/MainShell";
import { ServiceCard } from "@/components/ServiceCard";
import { LoadingSpinner } from "@/components/LoadingSpinner";
import { apiRequest } from "@/lib/api";
import {
  SERVICE_CATEGORIES,
  type CategorySummary,
  type SalonService,
} from "@/types";

const CATEGORY_ICONS: Record<string, React.ReactNode> = {
  "Haircut & Styling": <Scissors className="h-5 w-5" />,
  "Hair Coloring": <Palette className="h-5 w-5" />,
  "Hair Treatment": <Sparkles className="h-5 w-5" />,
  "Facial & Skincare": <Heart className="h-5 w-5" />,
  Makeup: <Brush className="h-5 w-5" />,
  "Manicure & Pedicure": <Hand className="h-5 w-5" />,
  "Spa & Massage": <Flower2 className="h-5 w-5" />,
};

export default function HomePage() {
  const [services, setServices] = useState<SalonService[]>([]);
  const [categories, setCategories] = useState<CategorySummary[]>(
    SERVICE_CATEGORIES.map((name) => ({ name, count: 0 }))
  );
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;

    async function loadHomeData() {
      try {
        setLoading(true);
        setError(null);

        const [servicesRes, categoriesRes] = await Promise.all([
          apiRequest<{ success: boolean; data: SalonService[] }>(
            "/api/services?limit=6"
          ),
          apiRequest<{ success: boolean; data: CategorySummary[] }>(
            "/api/services/categories"
          ),
        ]);

        if (!active) return;
        setServices(servicesRes.data || []);
        if (categoriesRes.data?.length) {
          setCategories(categoriesRes.data);
        }
      } catch (err) {
        if (!active) return;
        setError(
          err instanceof Error
            ? err.message
            : "Unable to load salon services right now."
        );
      } finally {
        if (active) setLoading(false);
      }
    }

    loadHomeData();
    return () => {
      active = false;
    };
  }, []);

  return (
    <MainShell>
      {/* Banner Section */}
      <section className="relative overflow-hidden bg-[#1F1A17]">
        <div
          className="absolute inset-0 bg-cover bg-center opacity-40"
          style={{
            backgroundImage:
              "url('https://images.unsplash.com/photo-1560066984-138dadb4c035?auto=format&fit=crop&w=1800&q=80')",
          }}
        />
        <div className="absolute inset-0 bg-gradient-to-r from-[#1F1A17]/90 via-[#1F1A17]/75 to-[#1F1A17]/40" />

        <div className="relative mx-auto max-w-7xl px-4 py-24 sm:px-6 sm:py-32 lg:px-8">
          <div className="max-w-2xl">
            <span className="inline-flex items-center rounded-full border border-white/20 bg-white/10 px-3.5 py-1 text-xs font-medium tracking-wide text-[#F7DCE1]">
              Online Salon Appointment Platform
            </span>
            <h1 className="mt-5 font-display text-4xl font-bold leading-tight text-white sm:text-5xl lg:text-6xl">
              Effortless Beauty &amp; Wellness Appointments, Booked Your Way
            </h1>
            <p className="mt-5 text-base leading-relaxed text-[#E6DDD6] sm:text-lg">
              Discover signature haircuts, luminous facials, restorative spa
              therapies, and tailored beauty treatments. Request your preferred
              time slot online and pay securely once confirmed.
            </p>
            <div className="mt-8 flex flex-wrap gap-4">
              <Link
                href="/services"
                className="inline-flex items-center gap-2 rounded-xl bg-[#A84A5C] px-6 py-3.5 text-sm font-semibold text-white shadow-sm transition hover:bg-[#8E3B4B]"
              >
                Explore Salon Services
                <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                href="/sign-up"
                className="inline-flex items-center rounded-xl border border-white/30 bg-white/10 px-6 py-3.5 text-sm font-semibold text-white backdrop-blur-xs transition hover:bg-white/20"
              >
                Create Free Account
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Dynamic Section 1: Featured Salon Services */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <p className="text-xs font-semibold uppercase tracking-widest text-[#A84A5C]">
              Curated Treatments
            </p>
            <h2 className="mt-1 font-display text-3xl font-bold text-[#1F1A17]">
              Featured Salon Services
            </h2>
          </div>
          <Link
            href="/services"
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#A84A5C] transition hover:text-[#8E3B4B]"
          >
            View All Services
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        <div className="mt-8">
          {loading ? (
            <LoadingSpinner label="Fetching featured salon services..." />
          ) : error ? (
            <div className="rounded-2xl border border-rose-200 bg-rose-50 p-6 text-center">
              <p className="text-sm font-medium text-rose-800">{error}</p>
            </div>
          ) : services.length === 0 ? (
            <div className="rounded-2xl border border-[#EAE3DC] bg-white p-10 text-center">
              <p className="text-sm text-[#6B5E57]">
                No active salon services are available yet. Please check back
                shortly.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {services.map((service) => (
                <ServiceCard key={service._id} service={service} />
              ))}
            </div>
          )}
        </div>
      </section>

      {/* Dynamic Section 2: Salon Service Categories */}
      <section className="border-y border-[#EAE3DC] bg-white py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="max-w-xl">
            <p className="text-xs font-semibold uppercase tracking-widest text-[#A84A5C]">
              Explore By Specialty
            </p>
            <h2 className="mt-1 font-display text-3xl font-bold text-[#1F1A17]">
              Salon Service Categories
            </h2>
            <p className="mt-2 text-sm text-[#6B5E57]">
              Select a category to browse available treatments tailored to your
              style and self-care goals.
            </p>
          </div>

          <div className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4">
            {categories.map((cat) => (
              <Link
                key={cat.name}
                href={`/services?category=${encodeURIComponent(cat.name)}`}
                className="group flex items-center justify-between rounded-2xl border border-[#EAE3DC] bg-[#FAF8F5] p-5 transition hover:border-[#A84A5C] hover:bg-white hover:shadow-sm"
              >
                <div className="flex items-center gap-3.5">
                  <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#F9EEF0] text-[#A84A5C] transition group-hover:bg-[#A84A5C] group-hover:text-white">
                    {CATEGORY_ICONS[cat.name] || (
                      <Sparkles className="h-5 w-5" />
                    )}
                  </span>
                  <div>
                    <h3 className="text-sm font-semibold text-[#1F1A17]">
                      {cat.name}
                    </h3>
                    <p className="mt-0.5 text-xs text-[#6B5E57]">
                      {cat.count}{" "}
                      {cat.count === 1 ? "active service" : "active services"}
                    </p>
                  </div>
                </div>
                <ArrowRight className="h-4 w-4 text-[#9C8D84] transition group-hover:translate-x-0.5 group-hover:text-[#A84A5C]" />
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* Additional Section: How Keya Salon Works */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="text-center">
          <p className="text-xs font-semibold uppercase tracking-widest text-[#A84A5C]">
            Simple Booking Process
          </p>
          <h2 className="mt-1 font-display text-3xl font-bold text-[#1F1A17]">
            How Keya Salon Works
          </h2>
          <p className="mx-auto mt-2 max-w-xl text-sm text-[#6B5E57]">
            Book your next salon visit in three transparent steps from discovery
            to confirmed checkout.
          </p>
        </div>

        <div className="mt-10 grid grid-cols-1 gap-6 md:grid-cols-3">
          <div className="rounded-2xl border border-[#EAE3DC] bg-white p-6">
            <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#F9EEF0] text-[#A84A5C]">
              <Search className="h-5 w-5" />
            </span>
            <h3 className="mt-4 font-display text-lg font-bold text-[#1F1A17]">
              1. Browse &amp; Select a Service
            </h3>
            <p className="mt-2 text-sm leading-relaxed text-[#6B5E57]">
              Explore active salon services, filter by category, compare prices
              and durations, and view full treatment details.
            </p>
          </div>

          <div className="rounded-2xl border border-[#EAE3DC] bg-white p-6">
            <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#F9EEF0] text-[#A84A5C]">
              <CalendarCheck className="h-5 w-5" />
            </span>
            <h3 className="mt-4 font-display text-lg font-bold text-[#1F1A17]">
              2. Request Your Time Slot
            </h3>
            <p className="mt-2 text-sm leading-relaxed text-[#6B5E57]">
              Pick an available date and time slot, add any optional notes, and
              submit your booking request for salon confirmation.
            </p>
          </div>

          <div className="rounded-2xl border border-[#EAE3DC] bg-white p-6">
            <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#F9EEF0] text-[#A84A5C]">
              <CreditCard className="h-5 w-5" />
            </span>
            <h3 className="mt-4 font-display text-lg font-bold text-[#1F1A17]">
              3. Pay Securely with Stripe
            </h3>
            <p className="mt-2 text-sm leading-relaxed text-[#6B5E57]">
              Once the salon confirms your appointment, complete payment
              securely via Stripe Checkout directly from your dashboard.
            </p>
          </div>
        </div>
      </section>
    </MainShell>
  );
}
