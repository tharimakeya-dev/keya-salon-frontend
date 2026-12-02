import React from "react";
import { Loader2 } from "lucide-react";

export function LoadingSpinner({
  label = "Loading...",
  fullHeight = false,
}: {
  label?: string;
  fullHeight?: boolean;
}) {
  return (
    <div
      className={`flex flex-col items-center justify-center gap-3 text-[#6B5E57] ${
        fullHeight ? "min-h-[60vh]" : "py-14"
      }`}
    >
      <Loader2 className="h-8 w-8 animate-spin text-[#A84A5C]" />
      <p className="text-sm font-medium">{label}</p>
    </div>
  );
}
