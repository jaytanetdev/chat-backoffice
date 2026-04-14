'use client';

import { useState } from 'react';
import { usePlatforms, useCreatePlatform, useUpdatePlatform, useDeletePlatform } from '@/hooks/usePlatforms';
import { useShops } from '@/hooks/useShops';
import { useUserPlatforms, useAssignUserPlatform, useUnassignUserPlatform } from '@/hooks/useUserPlatforms';
import { useUsers } from '@/hooks/useUsers';
import type { Platform } from '@/types/api';
import type { PlatformFormData } from '@/schemas/platform.schema';
import Table, { type Column } from '@/components/ui/Table';
import Badge from '@/components/ui/Badge';
import Button from '@/components/ui/Button';
import Modal from '@/components/ui/Modal';
import ConfirmDialog from '@/components/ui/ConfirmDialog';
import PlatformForm from '@/components/forms/PlatformForm';
import { useToast } from '@/components/ui/Toast';
import { getPlatformBadgeClass } from '@/lib/platform-helpers';
import { cn } from '@/lib/cn';
import { Plus, Pencil, Trash2, Users, UserPlus, UserMinus } from 'lucide-react';
import Link from 'next/link';

export default function PlatformsPage() {
  const [shopFilter, setShopFilter] = useState<string>('');
  const { data: shops } = useShops();
  const { data: platforms, isLoading } = usePlatforms(shopFilter || null);
  const { data: users } = useUsers();
  const createPlatform = useCreatePlatform();
  const updatePlatform = useUpdatePlatform();
  const deletePlatform = useDeletePlatform();
  const assignUP = useAssignUserPlatform();
  const unassignUP = useUnassignUserPlatform();
  const toast = useToast();

  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<Platform | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<Platform | null>(null);
  const [assignTarget, setAssignTarget] = useState<Platform | null>(null);

  function openCreate() { setEditing(null); setModalOpen(true); }
  function openEdit(p: Platform) { setEditing(p); setModalOpen(true); }

  async function handleSubmit(data: PlatformFormData) {
    try {
      if (editing) {
        await updatePlatform.mutateAsync({ id: editing.platforms_id, ...data });
        toast.success('อัปเดต Platform สำเร็จ');
      } else {
        await createPlatform.mutateAsync(data);
        toast.success('สร้าง Platform สำเร็จ');
      }
      setModalOpen(false);
    } catch { toast.error('เกิดข้อผิดพลาด'); }
  }

  async function handleDelete() {
    if (!deleteTarget) return;
    try {
      await deletePlatform.mutateAsync(deleteTarget.platforms_id);
      toast.success('ลบ Platform สำเร็จ');
      setDeleteTarget(null);
    } catch { toast.error('ไม่สามารถลบได้'); }
  }

  const columns: Column<Platform>[] = [
    {
      key: 'platform_name',
      header: 'ชื่อ',
      render: (p) => (
        <div>
          <span className="font-medium text-gray-900">{p.platform_name || '-'}</span>
          <span className="ml-2 text-xs text-gray-400">{p.platforms_id.slice(0, 8)}</span>
        </div>
      ),
    },
    {
      key: 'platform_type',
      header: 'ประเภท',
      render: (p) => (
        <span className={cn('inline-flex rounded-full px-2.5 py-0.5 text-xs font-medium', getPlatformBadgeClass(p.platform_type))}>
          {p.platform_type}
        </span>
      ),
    },
    {
      key: 'shop',
      header: 'Shop',
      render: (p) => p.shop?.shop_name ?? p.shop_id.slice(0, 8),
    },
    {
      key: 'external',
      header: 'External ID',
      render: (p) => (
        <span className="max-w-[160px] truncate text-xs text-gray-500" title={p.external_account_id ?? ''}>
          {p.external_account_id || '-'}
        </span>
      ),
    },
    {
      key: 'is_active',
      header: 'สถานะ',
      render: (p) => <Badge variant={p.is_active ? 'success' : 'default'}>{p.is_active ? 'Active' : 'Inactive'}</Badge>,
    },
    {
      key: 'actions',
      header: '',
      className: 'w-32 text-right',
      render: (p) => (
        <div className="flex justify-end gap-1">
          <button onClick={() => setAssignTarget(p)} className="rounded-lg p-1.5 text-gray-400 hover:bg-gray-100 hover:text-purple-600" title="Assign Users">
            <Users className="h-4 w-4" />
          </button>
          <Link href={`/credentials?platformId=${p.platforms_id}`} className="rounded-lg p-1.5 text-gray-400 hover:bg-gray-100 hover:text-orange-600" title="Manage Keys">
            <span className="text-xs font-bold">🔑</span>
          </Link>
          <button onClick={() => openEdit(p)} className="rounded-lg p-1.5 text-gray-400 hover:bg-gray-100 hover:text-blue-600">
            <Pencil className="h-4 w-4" />
          </button>
          <button onClick={() => setDeleteTarget(p)} className="rounded-lg p-1.5 text-gray-400 hover:bg-gray-100 hover:text-red-600">
            <Trash2 className="h-4 w-4" />
          </button>
        </div>
      ),
    },
  ];

  return (
    <div>
      <div className="mb-6 flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Platforms</h1>
          <p className="text-sm text-gray-500">จัดการ Platform ที่เชื่อมต่อ</p>
        </div>
        <Button onClick={openCreate}><Plus className="h-4 w-4" /> สร้าง Platform</Button>
      </div>

      <div className="mb-4">
        <select
          value={shopFilter}
          onChange={(e) => setShopFilter(e.target.value)}
          className="rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-blue-500 focus:ring-1 focus:ring-blue-500"
        >
          <option value="">ทุก Shop</option>
          {shops?.map((s) => (
            <option key={s.shop_id} value={s.shop_id}>{s.shop_name}</option>
          ))}
        </select>
      </div>

      <Table columns={columns} data={platforms ?? []} keyExtractor={(p) => p.platforms_id} loading={isLoading} />

      <Modal open={modalOpen} onClose={() => setModalOpen(false)} title={editing ? 'แก้ไข Platform' : 'สร้าง Platform ใหม่'}>
        <PlatformForm
          platform={editing}
          shops={shops ?? []}
          onSubmit={handleSubmit}
          loading={createPlatform.isPending || updatePlatform.isPending}
          onCancel={() => setModalOpen(false)}
        />
      </Modal>

      <ConfirmDialog
        open={!!deleteTarget}
        onClose={() => setDeleteTarget(null)}
        onConfirm={handleDelete}
        title="ลบ Platform"
        message={`ต้องการลบ "${deleteTarget?.platform_name || deleteTarget?.platforms_id.slice(0, 8)}" หรือไม่?`}
        loading={deletePlatform.isPending}
      />

      {assignTarget && (
        <AssignUsersModal
          platform={assignTarget}
          allUsers={users ?? []}
          onClose={() => setAssignTarget(null)}
          onAssign={async (userId) => {
            await assignUP.mutateAsync({ user_id: userId, platforms_id: assignTarget.platforms_id });
            toast.success('เพิ่มผู้ใช้สำเร็จ');
          }}
          onUnassign={async (userId) => {
            await unassignUP.mutateAsync({ userId, platformId: assignTarget.platforms_id });
            toast.success('ถอดผู้ใช้สำเร็จ');
          }}
        />
      )}
    </div>
  );
}

function AssignUsersModal({
  platform, allUsers, onClose, onAssign, onUnassign,
}: {
  platform: Platform;
  allUsers: { user_id: string; username: string | null; role: string }[];
  onClose: () => void;
  onAssign: (userId: string) => Promise<void>;
  onUnassign: (userId: string) => Promise<void>;
}) {
  const { data: assignments, isLoading } = useUserPlatforms({ platformId: platform.platforms_id });
  const assignedIds = new Set(assignments?.map((a) => a.user_id) ?? []);

  return (
    <Modal open onClose={onClose} title={`จัดการผู้ใช้ — ${platform.platform_name || platform.platform_type}`}>
      {isLoading ? (
        <div className="flex justify-center py-8">
          <div className="h-6 w-6 animate-spin rounded-full border-2 border-gray-200 border-t-blue-600" />
        </div>
      ) : (
        <div className="max-h-80 space-y-1 overflow-y-auto">
          {allUsers.map((u) => {
            const assigned = assignedIds.has(u.user_id);
            return (
              <div key={u.user_id} className="flex items-center justify-between rounded-lg px-3 py-2 hover:bg-gray-50">
                <div className="flex items-center gap-2">
                  <span className="text-sm font-medium text-gray-800">{u.username ?? u.user_id.slice(0, 8)}</span>
                  <Badge variant={u.role === 'ADMIN' ? 'blue' : 'default'}>{u.role}</Badge>
                </div>
                {assigned ? (
                  <button
                    onClick={() => onUnassign(u.user_id)}
                    className="flex items-center gap-1 rounded-lg px-2 py-1 text-xs text-red-600 hover:bg-red-50"
                  >
                    <UserMinus className="h-3.5 w-3.5" /> ถอด
                  </button>
                ) : (
                  <button
                    onClick={() => onAssign(u.user_id)}
                    className="flex items-center gap-1 rounded-lg px-2 py-1 text-xs text-blue-600 hover:bg-blue-50"
                  >
                    <UserPlus className="h-3.5 w-3.5" /> เพิ่ม
                  </button>
                )}
              </div>
            );
          })}
          {allUsers.length === 0 && <p className="py-4 text-center text-sm text-gray-400">ไม่มี User ในระบบ</p>}
        </div>
      )}
    </Modal>
  );
}
