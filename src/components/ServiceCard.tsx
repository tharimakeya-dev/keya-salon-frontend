import React from "react";
import Link from "next/link";
import { Clock, ArrowRight } from "lucide-react";
import type { SalonService } from "@/types";

export function ServiceCard({ service }: { service: SalonService }) {
  return (
    <div className="group flex flex-col overflow-hidden rounded-2xl border border-[#EAE3DC] bg-white shadow-xs transition hover:border-[#D7C7BA] hover:shadow-md">
      <div className="relative h-52 w-full overflow-hidden bg-[#F2ECE6]">
        <img
          src={service.image}
          alt={service.serviceName}
          className="h-full w-full object-cover transition duration-300 group-hover:scale-105"
        />
        <span className="absolute left-3 top-3 rounded-full bg-white/95 px-3 py-1 text-xs font-medium text-[#A84A5C] shadow-xs">
          {service.category}
        </span>
      </div>

      <div className="flex flex-1 flex-col p-5">
        <div className="flex items-start justify-between gap-2">
          <h3 className="font-display text-lg font-semibold leading-snug text-[#1F1A17]">
            {service.serviceName}
          </h3>
        </div>

        <p className="mt-2 line-clamp-2 flex-1 text-sm leading-relaxed text-[#6B5E57]">
          {service.description}
        </p>

        <div className="mt-4 flex items-center justify-between border-t border-[#F3ECE6] pt-4">
          <div className="flex items-center gap-3">
            <span className="text-lg font-bold text-[#1F1A17]">
              ${service.price.toFixed(2)}
            </span>
            <span className="flex items-center gap-1 text-xs font-medium text-[#6B5E57]">
              <Clock className="h-3.5 w-3.5" />
              {service.duration} min
            </span>
          </div>

          <Link
            href={`/services/${service._id}`}
            className="inline-flex items-center gap-1.5 rounded-lg bg-[#A84A5C] px-3.5 py-2 text-xs font-semibold text-white transition hover:bg-[#8E3B4B]"
          >
            View Details
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>
      </div>
    </div>
  );
}
