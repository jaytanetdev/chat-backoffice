'use client';

import { useShops } from '@/hooks/useShops';
import { usePlatforms } from '@/hooks/usePlatforms';
import { useUsers } from '@/hooks/useUsers';
import { Store, Server, Users, KeyRound } from 'lucide-react';
import { useCredentials } from '@/hooks/useCredentials';

interface StatCardProps {
  label: string;
  value: number | undefined;
  icon: React.ReactNode;
  color: string;
  loading: boolean;
}

function StatCard({ label, value, icon, color, loading }: StatCardProps) {
  return (
    <div className="flex items-center gap-4 rounded-xl border border-gray-200 bg-white p-5 shadow-sm">
      <div className={`flex h-12 w-12 items-center justify-center rounded-xl ${color}`}>
        {icon}
      </div>
      <div>
        <p className="text-sm text-gray-500">{label}</p>
        {loading ? (
          <div className="mt-1 h-7 w-12 animate-pulse rounded bg-gray-200" />
        ) : (
          <p className="text-2xl font-bold text-gray-900">{value ?? 0}</p>
        )}
      </div>
    </div>
  );
}

export default function DashboardPage() {
  const { data: shops, isLoading: loadingShops } = useShops();
  const { data: platforms, isLoading: loadingPlatforms } = usePlatforms();
  const { data: users, isLoading: loadingUsers } = useUsers();
  const { data: credentials, isLoading: loadingCreds } = useCredentials();

  return (
    <div>
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-900">Dashboard</h1>
        <p className="text-sm text-gray-500">ภาพรวมระบบ Chat</p>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard
          label="Shops"
          value={shops?.length}
          icon={<Store className="h-6 w-6 text-blue-600" />}
          color="bg-blue-50"
          loading={loadingShops}
        />
        <StatCard
          label="Platforms"
          value={platforms?.length}
          icon={<Server className="h-6 w-6 text-green-600" />}
          color="bg-green-50"
          loading={loadingPlatforms}
        />
        <StatCard
          label="Users"
          value={users?.length}
          icon={<Users className="h-6 w-6 text-purple-600" />}
          color="bg-purple-50"
          loading={loadingUsers}
        />
        <StatCard
          label="Credentials"
          value={credentials?.length}
          icon={<KeyRound className="h-6 w-6 text-orange-600" />}
          color="bg-orange-50"
          loading={loadingCreds}
        />
      </div>
    </div>
  );
}
