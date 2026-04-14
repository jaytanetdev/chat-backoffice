"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  LayoutDashboard,
  Store,
  Server,
  Users,
  KeyRound,
  LogOut,
  MessageSquare,
} from "lucide-react";
import { cn } from "@/lib/cn";
import { useAuthStore } from "@/stores/auth.store";

const NAV_ITEMS = [
  { href: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { href: "/shops", label: "Shops", icon: Store },
  { href: "/platforms", label: "Platforms", icon: Server },
  { href: "/users", label: "Users", icon: Users },
  { href: "/credentials", label: "Credentials", icon: KeyRound },
];

export default function Sidebar() {
  const pathname = usePathname();
  const logout = useAuthStore((s) => s.logout);

  return (
    <aside className="flex h-full w-[260px] flex-col gradient-sidebar">
      <div className="flex h-16 items-center gap-3 px-5">
        <div className="flex size-10 items-center justify-center rounded-xl bg-gradient-to-br from-orange-400 to-orange-600 shadow-orange">
          <MessageSquare className="size-5 text-white" />
        </div>
        <div>
          <p className="text-[15px] font-bold text-white">Chat Backoffice</p>
          <p className="text-[11px] text-sidebar-muted">Admin Panel</p>
        </div>
      </div>

      <div className="mx-4 my-2 h-px bg-sidebar-border" />

      <nav className="flex-1 space-y-1 px-3 py-2">
        <p className="mb-2 px-3 text-[10px] font-semibold uppercase tracking-widest text-sidebar-muted">
          เมนูหลัก
        </p>
        {NAV_ITEMS.map(({ href, label, icon: Icon }) => {
          const active = pathname.startsWith(href);
          return (
            <Link
              key={href}
              href={href}
              className={cn(
                "group flex items-center gap-3 rounded-xl px-3 py-2.5 text-[13px] font-medium transition-all duration-200",
                active
                  ? "bg-gradient-to-r from-orange-500 to-orange-600 text-white shadow-orange"
                  : "text-sidebar-foreground/70 hover:bg-sidebar-accent hover:text-white"
              )}
            >
              <Icon
                className={cn(
                  "size-[18px] transition-transform duration-200 group-hover:scale-110",
                  active && "drop-shadow-sm"
                )}
              />
              {label}
              {active && (
                <div className="ml-auto size-1.5 rounded-full bg-white/80" />
              )}
            </Link>
          );
        })}
      </nav>

      <div className="mx-4 my-1 h-px bg-sidebar-border" />

      <div className="px-3 py-3">
        <button
          onClick={logout}
          className="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-[13px] font-medium text-sidebar-foreground/60 transition-all duration-200 hover:bg-red-500/20 hover:text-red-300"
        >
          <LogOut className="size-[18px]" />
          ออกจากระบบ
        </button>
      </div>
    </aside>
  );
}
