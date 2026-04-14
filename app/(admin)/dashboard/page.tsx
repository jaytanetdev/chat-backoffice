"use client";

import { useShops } from "@/hooks/useShops";
import { usePlatforms } from "@/hooks/usePlatforms";
import { useUsers } from "@/hooks/useUsers";
import { useCredentials } from "@/hooks/useCredentials";
import { Store, Server, Users, KeyRound, ArrowUpRight } from "lucide-react";
import Link from "next/link";

interface StatCardProps {
  label: string;
  value: number | undefined;
  icon: React.ReactNode;
  gradient: string;
  href: string;
  loading: boolean;
}

function StatCard({ label, value, icon, gradient, href, loading }: StatCardProps) {
  return (
    <Link href={href} className="group block">
      <div className={`relative overflow-hidden rounded-2xl p-5 ${gradient} transition-all duration-300 hover:scale-[1.02] hover:shadow-xl`}>
        <div className="absolute -right-4 -top-4 size-24 rounded-full bg-white/10" />
        <div className="absolute -right-1 -bottom-6 size-16 rounded-full bg-white/5" />

        <div className="relative">
          <div className="flex items-center justify-between">
            <div className="flex size-11 items-center justify-center rounded-xl bg-white/20 backdrop-blur-sm">
              {icon}
            </div>
            <ArrowUpRight className="size-4 text-white/50 transition-all duration-200 group-hover:text-white group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
          </div>
          <div className="mt-4">
            <p className="text-sm font-medium text-white/70">{label}</p>
            {loading ? (
              <div className="mt-1.5 h-8 w-16 animate-pulse rounded-lg bg-white/20" />
            ) : (
              <p className="text-3xl font-bold text-white">{value ?? 0}</p>
            )}
          </div>
        </div>
      </div>
    </Link>
  );
}

export default function DashboardPage() {
  const { data: shops, isLoading: loadingShops } = useShops();
  const { data: platforms, isLoading: loadingPlatforms } = usePlatforms();
  const { data: users, isLoading: loadingUsers } = useUsers();
  const { data: credentials, isLoading: loadingCreds } = useCredentials();

  return (
    <div>
      <div className="mb-8">
        <h1 className="text-2xl font-bold tracking-tight">
          <span className="text-gradient-orange">Dashboard</span>
        </h1>
        <p className="mt-1 text-sm text-muted-foreground">ภาพรวมระบบ Chat</p>
      </div>

      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard
          label="Shops"
          value={shops?.length}
          icon={<Store className="size-5 text-white" />}
          gradient="bg-gradient-to-br from-orange-500 to-orange-600 shadow-orange-lg"
          href="/shops"
          loading={loadingShops}
        />
        <StatCard
          label="Platforms"
          value={platforms?.length}
          icon={<Server className="size-5 text-white" />}
          gradient="bg-gradient-to-br from-emerald-500 to-teal-600 shadow-lg shadow-emerald-200"
          href="/platforms"
          loading={loadingPlatforms}
        />
        <StatCard
          label="Users"
          value={users?.length}
          icon={<Users className="size-5 text-white" />}
          gradient="bg-gradient-to-br from-violet-500 to-purple-600 shadow-lg shadow-violet-200"
          href="/users"
          loading={loadingUsers}
        />
        <StatCard
          label="Credentials"
          value={credentials?.length}
          icon={<KeyRound className="size-5 text-white" />}
          gradient="bg-gradient-to-br from-amber-500 to-orange-500 shadow-lg shadow-amber-200"
          href="/credentials"
          loading={loadingCreds}
        />
      </div>
    </div>
  );
}
