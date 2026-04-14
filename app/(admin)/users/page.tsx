'use client';

import { useState } from 'react';
import { useUsers, useCreateUser, useUpdateUser, useDeleteUser, useResetPassword } from '@/hooks/useUsers';
import { useUserPlatforms } from '@/hooks/useUserPlatforms';
import type { User } from '@/types/api';
import type { CreateUserFormData, EditUserFormData, ResetPasswordFormData } from '@/schemas/user.schema';
import Table, { type Column } from '@/components/ui/Table';
import Badge from '@/components/ui/Badge';
import Button from '@/components/ui/Button';
import Modal from '@/components/ui/Modal';
import ConfirmDialog from '@/components/ui/ConfirmDialog';
import Input from '@/components/ui/Input';
import UserForm from '@/components/forms/UserForm';
import { useToast } from '@/components/ui/Toast';
import { cn } from '@/lib/cn';
import { getPlatformBadgeClass } from '@/lib/platform-helpers';
import { Plus, Pencil, Trash2, KeyRound } from 'lucide-react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { resetPasswordSchema } from '@/schemas/user.schema';

function UserPlatformBadges({ userId }: { userId: string }) {
  const { data: assignments } = useUserPlatforms({ userId });
  if (!assignments || assignments.length === 0) return <span className="text-xs text-gray-400">-</span>;
  return (
    <div className="flex flex-wrap gap-1">
      {assignments.map((a) => (
        <span
          key={a.user_platform_id}
          className={cn('inline-flex rounded-full px-2 py-0.5 text-[10px] font-medium', getPlatformBadgeClass(a.platform?.platform_type!))}
        >
          {a.platform?.platform_name || a.platform?.platform_type || a.platforms_id.slice(0, 6)}
        </span>
      ))}
    </div>
  );
}

export default function UsersPage() {
  const { data: users, isLoading } = useUsers();
  const createUser = useCreateUser();
  const updateUser = useUpdateUser();
  const deleteUser = useDeleteUser();
  const resetPw = useResetPassword();
  const toast = useToast();

  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<User | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<User | null>(null);
  const [resetTarget, setResetTarget] = useState<User | null>(null);

  function openCreate() { setEditing(null); setModalOpen(true); }
  function openEdit(u: User) { setEditing(u); setModalOpen(true); }

  async function handleCreate(data: CreateUserFormData) {
    try {
      await createUser.mutateAsync(data);
      toast.success('สร้าง User สำเร็จ');
      setModalOpen(false);
    } catch { toast.error('เกิดข้อผิดพลาด'); }
  }

  async function handleEdit(data: EditUserFormData) {
    if (!editing) return;
    try {
      await updateUser.mutateAsync({ id: editing.user_id, ...data });
      toast.success('อัปเดต User สำเร็จ');
      setModalOpen(false);
    } catch { toast.error('เกิดข้อผิดพลาด'); }
  }

  async function handleDelete() {
    if (!deleteTarget) return;
    try {
      await deleteUser.mutateAsync(deleteTarget.user_id);
      toast.success('ลบ User สำเร็จ');
      setDeleteTarget(null);
    } catch { toast.error('ไม่สามารถลบได้'); }
  }

  const columns: Column<User>[] = [
    {
      key: 'username',
      header: 'Username',
      render: (u) => <span className="font-medium text-gray-900">{u.username ?? '-'}</span>,
    },
    {
      key: 'role',
      header: 'Role',
      render: (u) => <Badge variant={u.role === 'ADMIN' ? 'blue' : 'default'}>{u.role}</Badge>,
    },
    {
      key: 'platforms',
      header: 'Platforms',
      render: (u) => <UserPlatformBadges userId={u.user_id} />,
    },
    {
      key: 'create_at',
      header: 'สร้างเมื่อ',
      render: (u) => new Date(u.create_at).toLocaleDateString('th-TH'),
    },
    {
      key: 'actions',
      header: '',
      className: 'w-32 text-right',
      render: (u) => (
        <div className="flex justify-end gap-1">
          <button onClick={() => setResetTarget(u)} className="rounded-lg p-1.5 text-gray-400 hover:bg-gray-100 hover:text-orange-600" title="Reset Password">
            <KeyRound className="h-4 w-4" />
          </button>
          <button onClick={() => openEdit(u)} className="rounded-lg p-1.5 text-gray-400 hover:bg-gray-100 hover:text-blue-600">
            <Pencil className="h-4 w-4" />
          </button>
          <button onClick={() => setDeleteTarget(u)} className="rounded-lg p-1.5 text-gray-400 hover:bg-gray-100 hover:text-red-600">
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
          <h1 className="text-2xl font-bold text-gray-900">Users</h1>
          <p className="text-sm text-gray-500">จัดการผู้ใช้งานในระบบ</p>
        </div>
        <Button onClick={openCreate}><Plus className="h-4 w-4" /> สร้าง User</Button>
      </div>

      <Table columns={columns} data={users ?? []} keyExtractor={(u) => u.user_id} loading={isLoading} />

      <Modal open={modalOpen} onClose={() => setModalOpen(false)} title={editing ? 'แก้ไข User' : 'สร้าง User ใหม่'}>
        {editing ? (
          <UserForm mode="edit" user={editing} onSubmit={handleEdit} loading={updateUser.isPending} onCancel={() => setModalOpen(false)} />
        ) : (
          <UserForm mode="create" onSubmit={handleCreate} loading={createUser.isPending} onCancel={() => setModalOpen(false)} />
        )}
      </Modal>

      <ConfirmDialog
        open={!!deleteTarget}
        onClose={() => setDeleteTarget(null)}
        onConfirm={handleDelete}
        title="ลบ User"
        message={`ต้องการลบ "${deleteTarget?.username}" หรือไม่?`}
        loading={deleteUser.isPending}
      />

      {resetTarget && (
        <ResetPasswordModal
          user={resetTarget}
          onClose={() => setResetTarget(null)}
          onReset={async (data) => {
            await resetPw.mutateAsync({ user_id: resetTarget.user_id, ...data });
            toast.success('เปลี่ยนรหัสผ่านสำเร็จ');
            setResetTarget(null);
          }}
          loading={resetPw.isPending}
        />
      )}
    </div>
  );
}

function ResetPasswordModal({
  user, onClose, onReset, loading,
}: {
  user: User;
  onClose: () => void;
  onReset: (data: ResetPasswordFormData) => Promise<void>;
  loading: boolean;
}) {
  const { register, handleSubmit, formState: { errors } } = useForm<ResetPasswordFormData>({
    resolver: zodResolver(resetPasswordSchema),
  });

  return (
    <Modal open onClose={onClose} title={`รีเซ็ตรหัสผ่าน — ${user.username}`}>
      <form
        onSubmit={handleSubmit(async (data) => {
          try { await onReset(data); } catch { /* toast already handled */ }
        })}
        className="space-y-4"
      >
        <Input label="รหัสผ่านใหม่" type="password" placeholder="อย่างน้อย 6 ตัวอักษร" error={errors.password?.message} {...register('password')} />
        <div className="flex justify-end gap-2">
          <Button type="button" variant="secondary" onClick={onClose} disabled={loading}>ยกเลิก</Button>
          <Button type="submit" loading={loading}>เปลี่ยนรหัสผ่าน</Button>
        </div>
      </form>
    </Modal>
  );
}
