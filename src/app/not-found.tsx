import React from "react";
import Link from "next/link";
import { MainShell } from "@/components/MainShell";

export default function NotFound() {
  return (
    <MainShell>
      <div className="mx-auto flex min-h-[65vh] max-w-xl flex-col items-center justify-center px-4 text-center">
        <p className="text-sm font-semibold uppercase tracking-widest text-[#A84A5C]">
          404 Error
        </p>
        <h1 className="mt-2 font-display text-4xl font-bold text-[#1F1A17]">
          Page Not Found
        </h1>
        <p className="mt-3 text-sm leading-relaxed text-[#6B5E57]">
          The page you are looking for does not exist or may have been moved.
        </p>
        <div className="mt-6 flex flex-wrap justify-center gap-3">
          <Link
            href="/"
            className="rounded-lg bg-[#A84A5C] px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-[#8E3B4B]"
          >
            Back to Home
          </Link>
          <Link
            href="/services"
            className="rounded-lg border border-[#EAE3DC] bg-white px-5 py-2.5 text-sm font-semibold text-[#1F1A17] transition hover:bg-[#FAF8F5]"
          >
            Browse Services
          </Link>
        </div>
      </div>
    </MainShell>
  );
}
