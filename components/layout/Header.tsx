'use client';

import { useAuthStore } from '@/stores/auth.store';
import { User } from 'lucide-react';
import Badge from '@/components/ui/Badge';

export default function Header() {
  const username = useAuthStore((s) => s.username);
  const role = useAuthStore((s) => s.role);

  return (
    <header className="flex h-16 items-center justify-between border-b border-gray-200 bg-white px-6">
      <div />
      <div className="flex items-center gap-3">
        <Badge variant={role === 'ADMIN' ? 'blue' : 'default'}>{role}</Badge>
        <div className="flex items-center gap-2 text-sm text-gray-700">
          <div className="flex h-8 w-8 items-center justify-center rounded-full bg-gray-100">
            <User className="h-4 w-4 text-gray-500" />
          </div>
          {username}
        </div>
      </div>
    </header>
  );
}
