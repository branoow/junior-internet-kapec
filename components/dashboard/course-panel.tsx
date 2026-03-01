"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  ChevronDown,
  Search,
  Plus,
  ArrowLeft,
  LayoutDashboard,
  CreditCard,
  Users,
  DollarSign,
  Link2,
  FileText,
  Megaphone,
  Building2,
  MoreHorizontal,
  Settings,
} from "lucide-react";
import { cn } from "@/lib/utils";

const PINNED_ITEMS = [
  { href: "/dashboard/checkout-links", label: "Checkout links", icon: Link2 },
  { href: "/dashboard/invoices", label: "Invoices", icon: FileText },
];

const ALL_TOOLS = [
  { label: "Payments", icon: CreditCard },
  { label: "Marketing", icon: Megaphone },
  { label: "Finance", icon: Building2 },
  { label: "More", icon: MoreHorizontal },
];

export function CoursePanel() {
  const pathname = usePathname();

  return (
    <aside className="flex h-screen w-56 shrink-0 flex-col border-r border-border/50 bg-white overflow-y-auto">
      {/* Horná časť – názov kurzu / business, search, + */}
      <div className="border-b border-border/50 p-3">
        <div className="flex items-center gap-2">
          <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-muted text-sm font-medium text-foreground">
            CA
          </div>
          <button
            type="button"
            className="flex flex-1 items-center gap-1 rounded-lg py-1.5 px-2 text-left text-sm font-medium text-foreground hover:bg-gray-100"
          >
            <span className="truncate">Creative Mark...</span>
            <ChevronDown className="h-4 w-4 shrink-0 text-muted-foreground" />
          </button>
          <button
            type="button"
            className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-muted-foreground hover:bg-gray-100 hover:text-foreground"
            title="Search"
          >
            <Search className="h-4 w-4" />
          </button>
          <Link
            href="/dashboard/store/new"
            className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#2563EB] text-white hover:bg-[#2563EB]/90"
            title="Create"
          >
            <Plus className="h-4 w-4" />
          </Link>
        </div>
      </div>

      {/* Open whop / späť */}
      <div className="px-3 py-2">
        <button
          type="button"
          className="flex w-full items-center gap-2 rounded-lg py-2 px-2 text-sm text-muted-foreground hover:bg-gray-100 hover:text-foreground"
        >
          <ArrowLeft className="h-4 w-4 shrink-0" />
          Open whop
        </button>
      </div>

      {/* Hlavná navigácia */}
      <nav className="flex-1 space-y-0.5 px-2 py-1">
        <Link
          href="/dashboard"
          className={cn(
            "flex items-center gap-3 rounded-lg py-2 px-3 text-sm font-medium transition-colors",
            pathname === "/dashboard"
              ? "bg-gray-100 text-foreground"
              : "text-muted-foreground hover:bg-gray-100 hover:text-foreground"
          )}
        >
          <LayoutDashboard className="h-4 w-4 shrink-0" />
          Home
        </Link>
        <Link
          href="/dashboard/payments"
          className="flex items-center gap-3 rounded-lg py-2 px-3 text-sm font-medium text-muted-foreground transition-colors hover:bg-gray-100 hover:text-foreground"
        >
          <CreditCard className="h-4 w-4 shrink-0" />
          Payments
        </Link>
        <Link
          href="/dashboard/users"
          className="flex items-center gap-3 rounded-lg py-2 px-3 text-sm font-medium text-muted-foreground transition-colors hover:bg-gray-100 hover:text-foreground"
        >
          <Users className="h-4 w-4 shrink-0" />
          Users
        </Link>
        <Link
          href="/dashboard/payouts"
          className="flex items-center gap-3 rounded-lg py-2 px-3 text-sm font-medium text-muted-foreground transition-colors hover:bg-gray-100 hover:text-foreground"
        >
          <DollarSign className="h-4 w-4 shrink-0" />
          Payouts
        </Link>

        <div className="pt-4 pb-2 px-3">
          <h3 className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
            Pinned
          </h3>
        </div>
        {PINNED_ITEMS.map((item) => {
          const isActive = pathname === item.href;
          return (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                "flex items-center gap-3 rounded-lg py-2 px-3 text-sm font-medium transition-colors",
                isActive
                  ? "bg-gray-100 text-foreground"
                  : "text-muted-foreground hover:bg-gray-100 hover:text-foreground"
              )}
            >
              <item.icon className="h-4 w-4 shrink-0" />
              {item.label}
            </Link>
          );
        })}

        <div className="pt-4 pb-2 px-3">
          <h3 className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
            All tools
          </h3>
        </div>
        {ALL_TOOLS.map((item) => (
          <button
            key={item.label}
            type="button"
            className="flex w-full items-center gap-3 rounded-lg py-2 px-3 text-sm font-medium text-muted-foreground transition-colors hover:bg-gray-100 hover:text-foreground"
          >
            <item.icon className="h-4 w-4 shrink-0" />
            {item.label}
            <ChevronDown className="ml-auto h-4 w-4 shrink-0 opacity-50" />
          </button>
        ))}

        <div className="pt-4 pb-2 px-3">
          <h3 className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
            Apps
          </h3>
        </div>
        <Link
          href="/dashboard/apps"
          className="flex items-center gap-3 rounded-lg py-2 px-3 text-sm font-medium text-muted-foreground transition-colors hover:bg-gray-100 hover:text-foreground"
        >
          <Plus className="h-4 w-4 shrink-0" />
          Add
        </Link>
      </nav>

      <div className="border-t border-border/50 p-2">
        <Link
          href="/dashboard/settings"
          className="flex items-center gap-3 rounded-lg py-2 px-3 text-sm font-medium text-muted-foreground transition-colors hover:bg-gray-100 hover:text-foreground"
        >
          <Settings className="h-4 w-4 shrink-0" />
          Settings
        </Link>
      </div>
    </aside>
  );
}
