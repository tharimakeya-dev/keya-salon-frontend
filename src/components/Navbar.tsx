"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  Scissors,
  Menu,
  X,
  ChevronDown,
  LayoutDashboard,
  LogOut,
  User,
} from "lucide-react";
import { toast } from "sonner";
import { useAuth } from "@/context/AuthContext";

export function Navbar() {
  const { user, loading, isAuthenticated, signOutUser } = useAuth();
  const pathname = usePathname();
  const router = useRouter();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  const dashboardHref =
    user?.role === "admin" ? "/dashboard/admin" : "/dashboard/customer";

  useEffect(() => {
    function handleOutsideClick(event: MouseEvent) {
      if (
        dropdownRef.current &&
        !dropdownRef.current.contains(event.target as Node)
      ) {
        setDropdownOpen(false);
      }
    }
    document.addEventListener("mousedown", handleOutsideClick);
    return () => document.removeEventListener("mousedown", handleOutsideClick);
  }, []);

  useEffect(() => {
    setMobileOpen(false);
    setDropdownOpen(false);
  }, [pathname]);

  async function handleLogout() {
    await signOutUser();
    toast.success("You have been logged out.");
    router.push("/");
  }

  const isActive = (href: string) => {
    if (href === "/") return pathname === "/";
    return pathname.startsWith(href);
  };

  return (
    <header className="sticky top-0 z-40 border-b border-[#EAE3DC] bg-white/95 backdrop-blur">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        {/* Logo */}
        <Link href="/" className="flex items-center gap-2.5">
          <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#A84A5C] text-white">
            <Scissors className="h-5 w-5" />
          </span>
          <span className="font-display text-xl font-bold tracking-tight text-[#1F1A17]">
            Keya Salon
          </span>
        </Link>

        {/* Desktop Nav */}
        <nav className="hidden items-center gap-6 md:flex">
          <Link
            href="/"
            className={`text-sm font-medium transition-colors ${
              isActive("/")
                ? "text-[#A84A5C]"
                : "text-[#574C45] hover:text-[#1F1A17]"
            }`}
          >
            Home
          </Link>
          <Link
            href="/services"
            className={`text-sm font-medium transition-colors ${
              isActive("/services")
                ? "text-[#A84A5C]"
                : "text-[#574C45] hover:text-[#1F1A17]"
            }`}
          >
            Browse Services
          </Link>
          {isAuthenticated && (
            <Link
              href={dashboardHref}
              className={`text-sm font-medium transition-colors ${
                isActive("/dashboard")
                  ? "text-[#A84A5C]"
                  : "text-[#574C45] hover:text-[#1F1A17]"
              }`}
            >
              Dashboard
            </Link>
          )}
        </nav>

        {/* Desktop Auth Area */}
        <div className="hidden items-center gap-3 md:flex">
          {loading ? (
            <div className="h-9 w-28 animate-pulse rounded-lg bg-[#F1EAE3]" />
          ) : isAuthenticated && user ? (
            <div className="relative" ref={dropdownRef}>
              <button
                type="button"
                onClick={() => setDropdownOpen((prev) => !prev)}
                className="flex items-center gap-2.5 rounded-full border border-[#EAE3DC] bg-[#FAF8F5] py-1 pl-1.5 pr-3 text-sm font-medium text-[#1F1A17] transition hover:border-[#D5C9BE]"
              >
                {user.image ? (
                  <img
                    src={user.image}
                    alt={user.name}
                    className="h-7 w-7 rounded-full object-cover"
                  />
                ) : (
                  <span className="flex h-7 w-7 items-center justify-center rounded-full bg-[#A84A5C] text-xs font-semibold text-white">
                    {user.name?.charAt(0)?.toUpperCase() || (
                      <User className="h-3.5 w-3.5" />
                    )}
                  </span>
                )}
                <span className="max-w-[130px] truncate">{user.name}</span>
                <ChevronDown className="h-4 w-4 text-[#6B5E57]" />
              </button>

              {dropdownOpen && (
                <div className="absolute right-0 mt-2 w-56 rounded-xl border border-[#EAE3DC] bg-white py-2 shadow-lg">
                  <div className="border-b border-[#F1EAE3] px-4 py-2.5">
                    <p className="truncate text-sm font-semibold text-[#1F1A17]">
                      {user.name}
                    </p>
                    <p className="truncate text-xs text-[#6B5E57]">
                      {user.email}
                    </p>
                    <span className="mt-1 inline-block rounded-full bg-[#F9EEF0] px-2 py-0.5 text-[11px] font-medium capitalize text-[#A84A5C]">
                      {user.role}
                    </span>
                  </div>
                  <Link
                    href={dashboardHref}
                    className="flex items-center gap-2.5 px-4 py-2.5 text-sm text-[#1F1A17] transition hover:bg-[#FAF8F5]"
                  >
                    <LayoutDashboard className="h-4 w-4 text-[#6B5E57]" />
                    Dashboard
                  </Link>
                  <button
                    type="button"
                    onClick={handleLogout}
                    className="flex w-full items-center gap-2.5 px-4 py-2.5 text-left text-sm text-rose-700 transition hover:bg-rose-50"
                  >
                    <LogOut className="h-4 w-4" />
                    Logout
                  </button>
                </div>
              )}
            </div>
          ) : (
            <>
              <Link
                href="/sign-in"
                className="rounded-lg px-4 py-2 text-sm font-medium text-[#1F1A17] transition hover:bg-[#F5EFE9]"
              >
                Sign In
              </Link>
              <Link
                href="/sign-up"
                className="rounded-lg bg-[#A84A5C] px-4 py-2 text-sm font-medium text-white transition hover:bg-[#8E3B4B]"
              >
                Sign Up
              </Link>
            </>
          )}
        </div>

        {/* Mobile menu button */}
        <button
          type="button"
          onClick={() => setMobileOpen((prev) => !prev)}
          aria-label="Toggle Menu"
          className="inline-flex items-center justify-center rounded-lg p-2 text-[#1F1A17] hover:bg-[#F5EFE9] md:hidden"
        >
          {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>

      {/* Mobile Nav Drawer */}
      {mobileOpen && (
        <div className="border-t border-[#EAE3DC] bg-white px-4 py-4 md:hidden">
          <div className="flex flex-col space-y-2">
            <Link
              href="/"
              className={`rounded-lg px-3 py-2 text-sm font-medium ${
                isActive("/")
                  ? "bg-[#F9EEF0] text-[#A84A5C]"
                  : "text-[#1F1A17] hover:bg-[#FAF8F5]"
              }`}
            >
              Home
            </Link>
            <Link
              href="/services"
              className={`rounded-lg px-3 py-2 text-sm font-medium ${
                isActive("/services")
                  ? "bg-[#F9EEF0] text-[#A84A5C]"
                  : "text-[#1F1A17] hover:bg-[#FAF8F5]"
              }`}
            >
              Browse Services
            </Link>

            {isAuthenticated && user ? (
              <>
                <Link
                  href={dashboardHref}
                  className={`rounded-lg px-3 py-2 text-sm font-medium ${
                    isActive("/dashboard")
                      ? "bg-[#F9EEF0] text-[#A84A5C]"
                      : "text-[#1F1A17] hover:bg-[#FAF8F5]"
                  }`}
                >
                  Dashboard
                </Link>
                <div className="mt-2 border-t border-[#EAE3DC] pt-3">
                  <div className="mb-2 flex items-center gap-2.5 px-3">
                    {user.image ? (
                      <img
                        src={user.image}
                        alt={user.name}
                        className="h-8 w-8 rounded-full object-cover"
                      />
                    ) : (
                      <span className="flex h-8 w-8 items-center justify-center rounded-full bg-[#A84A5C] text-xs font-semibold text-white">
                        {user.name?.charAt(0)?.toUpperCase()}
                      </span>
                    )}
                    <div className="min-w-0">
                      <p className="truncate text-sm font-semibold text-[#1F1A17]">
                        {user.name}
                      </p>
                      <p className="truncate text-xs text-[#6B5E57]">
                        {user.email}
                      </p>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={handleLogout}
                    className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium text-rose-700 hover:bg-rose-50"
                  >
                    <LogOut className="h-4 w-4" />
                    Logout
                  </button>
                </div>
              </>
            ) : (
              <div className="mt-2 flex flex-col gap-2 border-t border-[#EAE3DC] pt-3">
                <Link
                  href="/sign-in"
                  className="rounded-lg border border-[#EAE3DC] px-3 py-2 text-center text-sm font-medium text-[#1F1A17]"
                >
                  Sign In
                </Link>
                <Link
                  href="/sign-up"
                  className="rounded-lg bg-[#A84A5C] px-3 py-2 text-center text-sm font-medium text-white"
                >
                  Sign Up
                </Link>
              </div>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
