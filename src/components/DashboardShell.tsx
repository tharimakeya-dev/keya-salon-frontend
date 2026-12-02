"use client";

import React, { useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  Scissors,
  LayoutDashboard,
  CalendarDays,
  UserCircle,
  Sparkles,
  PlusCircle,
  Users,
  Receipt,
  LogOut,
  Home,
  Menu,
  X,
} from "lucide-react";
import { toast } from "sonner";
import { useAuth } from "@/context/AuthContext";

interface NavItem {
  label: string;
  href: string;
  icon: React.ReactNode;
}

const CUSTOMER_NAV: NavItem[] = [
  {
    label: "Overview",
    href: "/dashboard/customer",
    icon: <LayoutDashboard className="h-4 w-4" />,
  },
  {
    label: "My Appointments",
    href: "/dashboard/customer/appointments",
    icon: <CalendarDays className="h-4 w-4" />,
  },
  {
    label: "My Profile",
    href: "/dashboard/customer/profile",
    icon: <UserCircle className="h-4 w-4" />,
  },
];

const ADMIN_NAV: NavItem[] = [
  {
    label: "Overview",
    href: "/dashboard/admin",
    icon: <LayoutDashboard className="h-4 w-4" />,
  },
  {
    label: "Manage Services",
    href: "/dashboard/admin/services",
    icon: <Sparkles className="h-4 w-4" />,
  },
  {
    label: "Add Service",
    href: "/dashboard/admin/services/new",
    icon: <PlusCircle className="h-4 w-4" />,
  },
  {
    label: "Manage Appointments",
    href: "/dashboard/admin/appointments",
    icon: <CalendarDays className="h-4 w-4" />,
  },
  {
    label: "Manage Users",
    href: "/dashboard/admin/users",
    icon: <Users className="h-4 w-4" />,
  },
  {
    label: "Transactions",
    href: "/dashboard/admin/transactions",
    icon: <Receipt className="h-4 w-4" />,
  },
  {
    label: "My Profile",
    href: "/dashboard/admin/profile",
    icon: <UserCircle className="h-4 w-4" />,
  },
];

export function DashboardShell({
  role,
  children,
}: {
  role: "customer" | "admin";
  children: React.ReactNode;
}) {
  const { user, signOutUser } = useAuth();
  const pathname = usePathname();
  const router = useRouter();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const navItems = role === "admin" ? ADMIN_NAV : CUSTOMER_NAV;

  const isActive = (href: string) => {
    if (
      href === "/dashboard/customer" ||
      href === "/dashboard/admin" ||
      href === "/dashboard/admin/services"
    ) {
      return pathname === href;
    }
    return pathname.startsWith(href);
  };

  async function handleLogout() {
    await signOutUser();
    toast.success("Logged out successfully.");
    router.push("/");
  }

  const SidebarContent = (
    <div className="flex h-full flex-col bg-white">
      <div className="flex h-16 items-center justify-between border-b border-[#EAE3DC] px-5">
        <Link href="/" className="flex items-center gap-2.5">
          <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#A84A5C] text-white">
            <Scissors className="h-4 w-4" />
          </span>
          <span className="font-display text-lg font-bold text-[#1F1A17]">
            Keya Salon
          </span>
        </Link>
        <button
          type="button"
          onClick={() => setSidebarOpen(false)}
          className="rounded-lg p-1.5 text-[#6B5E57] hover:bg-[#FAF8F5] lg:hidden"
        >
          <X className="h-5 w-5" />
        </button>
      </div>

      {/* Role label + user card */}
      <div className="border-b border-[#F1EAE3] px-5 py-4">
        <div className="flex items-center gap-3">
          {user?.image ? (
            <img
              src={user.image}
              alt={user.name}
              className="h-10 w-10 rounded-full border border-[#EAE3DC] object-cover"
            />
          ) : (
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#F9EEF0] text-sm font-bold text-[#A84A5C]">
              {user?.name?.charAt(0)?.toUpperCase() || "U"}
            </span>
          )}
          <div className="min-w-0">
            <p className="truncate text-sm font-semibold text-[#1F1A17]">
              {user?.name}
            </p>
            <p className="text-xs font-medium capitalize text-[#A84A5C]">
              {role} Dashboard
            </p>
          </div>
        </div>
      </div>

      {/* Navigation Links */}
      <nav className="flex-1 space-y-1 overflow-y-auto px-3 py-4">
        {navItems.map((item) => {
          const active = isActive(item.href);
          return (
            <Link
              key={item.href}
              href={item.href}
              onClick={() => setSidebarOpen(false)}
              className={`flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium transition ${
                active
                  ? "bg-[#A84A5C] text-white shadow-xs"
                  : "text-[#574C45] hover:bg-[#FAF8F5] hover:text-[#1F1A17]"
              }`}
            >
              {item.icon}
              <span>{item.label}</span>
            </Link>
          );
        })}
      </nav>

      {/* Bottom Actions */}
      <div className="space-y-1 border-t border-[#EAE3DC] p-3">
        <Link
          href="/"
          className="flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium text-[#574C45] transition hover:bg-[#FAF8F5] hover:text-[#1F1A17]"
        >
          <Home className="h-4 w-4" />
          Back to Home
        </Link>
        <button
          type="button"
          onClick={handleLogout}
          className="flex w-full items-center gap-3 rounded-xl px-3.5 py-2.5 text-left text-sm font-medium text-rose-700 transition hover:bg-rose-50"
        >
          <LogOut className="h-4 w-4" />
          Logout
        </button>
      </div>
    </div>
  );

  return (
    <div className="flex min-h-screen bg-[#FAF8F5]">
      {/* Desktop Sidebar */}
      <aside className="hidden w-64 shrink-0 border-r border-[#EAE3DC] lg:block">
        <div className="sticky top-0 h-screen">{SidebarContent}</div>
      </aside>

      {/* Mobile Drawer */}
      {sidebarOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div
            className="fixed inset-0 bg-black/40"
            onClick={() => setSidebarOpen(false)}
          />
          <aside className="relative z-10 w-64 max-w-[80vw] shadow-xl">
            {SidebarContent}
          </aside>
        </div>
      )}

      {/* Main Content Area */}
      <div className="flex min-w-0 flex-1 flex-col">
        {/* Mobile Top Bar */}
        <header className="sticky top-0 z-30 flex h-16 items-center justify-between border-b border-[#EAE3DC] bg-white px-4 lg:hidden">
          <button
            type="button"
            onClick={() => setSidebarOpen(true)}
            aria-label="Open Dashboard Menu"
            className="rounded-lg p-2 text-[#1F1A17] hover:bg-[#FAF8F5]"
          >
            <Menu className="h-5 w-5" />
          </button>
          <span className="font-display text-lg font-bold text-[#1F1A17]">
            Keya Salon
          </span>
          <Link
            href="/services"
            className="text-xs font-semibold text-[#A84A5C]"
          >
            Services
          </Link>
        </header>

        <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-8 sm:px-6 lg:px-8">
          {children}
        </main>
      </div>
    </div>
  );
}
