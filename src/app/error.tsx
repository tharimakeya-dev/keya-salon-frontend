"use client";

import React from "react";
import Link from "next/link";

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-[#FAF8F5] px-4 text-center">
      <div className="max-w-md rounded-2xl border border-[#EAE3DC] bg-white p-8 shadow-sm">
        <h2 className="font-display text-2xl font-bold text-[#1F1A17]">
          Something went wrong
        </h2>
        <p className="mt-2 text-sm text-[#6B5E57]">
          {error.message || "An unexpected error occurred while loading this page."}
        </p>
        <div className="mt-6 flex justify-center gap-3">
          <button
            type="button"
            onClick={reset}
            className="rounded-lg bg-[#A84A5C] px-4 py-2 text-sm font-semibold text-white transition hover:bg-[#8E3B4B]"
          >
            Try Again
          </button>
          <Link
            href="/"
            className="rounded-lg border border-[#EAE3DC] bg-white px-4 py-2 text-sm font-semibold text-[#1F1A17] transition hover:bg-[#FAF8F5]"
          >
            Go Home
          </Link>
        </div>
      </div>
    </div>
  );
}
