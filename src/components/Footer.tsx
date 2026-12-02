import React from "react";
import Link from "next/link";
import {
  Scissors,
  Phone,
  Mail,
  MapPin,
  Clock,
  Instagram,
  Facebook,
  Twitter,
} from "lucide-react";

export function Footer() {
  const currentYear = new Date().getFullYear();

  return (
    <footer className="border-t border-[#EAE3DC] bg-[#1F1A17] text-[#E6DDD6]">
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-10 md:grid-cols-2 lg:grid-cols-4">
          {/* Brand */}
          <div>
            <Link href="/" className="flex items-center gap-2.5">
              <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#A84A5C] text-white">
                <Scissors className="h-5 w-5" />
              </span>
              <span className="font-display text-xl font-bold text-white">
                Keya Salon
              </span>
            </Link>
            <p className="mt-4 text-sm leading-relaxed text-[#BFB3AA]">
              Your trusted salon appointment booking platform. Discover curated
              hair, skincare, nail, and spa services and book with confidence.
            </p>
            <div className="mt-5 flex items-center gap-3">
              <a
                href="https://instagram.com"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Instagram"
                className="flex h-9 w-9 items-center justify-center rounded-full bg-white/10 text-[#E6DDD6] transition hover:bg-[#A84A5C] hover:text-white"
              >
                <Instagram className="h-4 w-4" />
              </a>
              <a
                href="https://facebook.com"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Facebook"
                className="flex h-9 w-9 items-center justify-center rounded-full bg-white/10 text-[#E6DDD6] transition hover:bg-[#A84A5C] hover:text-white"
              >
                <Facebook className="h-4 w-4" />
              </a>
              <a
                href="https://twitter.com"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Twitter"
                className="flex h-9 w-9 items-center justify-center rounded-full bg-white/10 text-[#E6DDD6] transition hover:bg-[#A84A5C] hover:text-white"
              >
                <Twitter className="h-4 w-4" />
              </a>
            </div>
          </div>

          {/* Navigation Links */}
          <div>
            <h3 className="text-sm font-semibold uppercase tracking-wider text-white">
              Quick Links
            </h3>
            <ul className="mt-4 space-y-2.5 text-sm">
              <li>
                <Link href="/" className="transition hover:text-white">
                  Home
                </Link>
              </li>
              <li>
                <Link href="/services" className="transition hover:text-white">
                  Browse Services
                </Link>
              </li>
              <li>
                <Link href="/sign-in" className="transition hover:text-white">
                  Sign In
                </Link>
              </li>
              <li>
                <Link href="/sign-up" className="transition hover:text-white">
                  Create Account
                </Link>
              </li>
            </ul>
          </div>

          {/* Contact Info */}
          <div>
            <h3 className="text-sm font-semibold uppercase tracking-wider text-white">
              Contact Us
            </h3>
            <ul className="mt-4 space-y-3 text-sm text-[#BFB3AA]">
              <li className="flex items-start gap-2.5">
                <Phone className="mt-0.5 h-4 w-4 shrink-0 text-[#D98293]" />
                <span>+1 (555) 234-8910</span>
              </li>
              <li className="flex items-start gap-2.5">
                <Mail className="mt-0.5 h-4 w-4 shrink-0 text-[#D98293]" />
                <span>hello@keyasalon.com</span>
              </li>
              <li className="flex items-start gap-2.5">
                <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-[#D98293]" />
                <span>420 Blossom Avenue, Suite 200, New York, NY 10012</span>
              </li>
            </ul>
          </div>

          {/* Opening Hours */}
          <div>
            <h3 className="text-sm font-semibold uppercase tracking-wider text-white">
              Opening Hours
            </h3>
            <ul className="mt-4 space-y-2.5 text-sm text-[#BFB3AA]">
              <li className="flex items-start gap-2.5">
                <Clock className="mt-0.5 h-4 w-4 shrink-0 text-[#D98293]" />
                <div>
                  <p className="font-medium text-white">Monday – Friday</p>
                  <p>9:00 AM – 7:00 PM</p>
                </div>
              </li>
              <li className="flex items-start gap-2.5">
                <Clock className="mt-0.5 h-4 w-4 shrink-0 text-[#D98293]" />
                <div>
                  <p className="font-medium text-white">Saturday – Sunday</p>
                  <p>10:00 AM – 6:00 PM</p>
                </div>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-10 border-t border-white/10 pt-6 text-center text-xs text-[#9D9188]">
          &copy; {currentYear} Keya Salon. All rights reserved.
        </div>
      </div>
    </footer>
  );
}
