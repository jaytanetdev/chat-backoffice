"use client";

import { useState } from "react";
import { useUsers, useCreateUser, useUpdateUser, useDeleteUser, useResetPassword } from "@/hooks/useUsers";
import { useUserPlatforms } from "@/hooks/useUserPlatforms";
import type { User } from "@/types/api";
import type { CreateUserFormData, EditUserFormData, ResetPasswordFormData } from "@/schemas/user.schema";
import DataTable, { type Column } from "@/components/ui/data-table";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { FormField } from "@/components/ui/form-field";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import ConfirmDialog from "@/components/ui/confirm-dialog";
import UserForm from "@/components/forms/UserForm";
import { toast } from "sonner";
import { cn } from "@/lib/cn";
import { getPlatformBadgeClass } from "@/lib/platform-helpers";
import { Plus, Pencil, Trash2, KeyRound, UserIcon } from "lucide-react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { resetPasswordSchema } from "@/schemas/user.schema";

function UserPlatformBadges({ userId }: { userId: string }) {
  const { data: assignments } = useUserPlatforms({ userId });
  if (!assignments || assignments.length === 0) return <span className="text-xs text-muted-foreground">-</span>;
  return (
    <div className="flex flex-wrap gap-1">
      {assignments.map((a) => (
        <span
          key={a.user_platform_id}
          className={cn("inline-flex rounded-lg px-2 py-0.5 text-[10px] font-bold shadow-sm", getPlatformBadgeClass(a.platform?.platform_type!))}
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

  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<User | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<User | null>(null);
  const [resetTarget, setResetTarget] = useState<User | null>(null);

  function openCreate() { setEditing(null); setModalOpen(true); }
  function openEdit(u: User) { setEditing(u); setModalOpen(true); }

  async function handleCreate(data: CreateUserFormData) {
    try {
      await createUser.mutateAsync(data);
      toast.success("สร้าง User สำเร็จ");
      setModalOpen(false);
    } catch { toast.error("เกิดข้อผิดพลาด"); }
  }

  async function handleEdit(data: EditUserFormData) {
    if (!editing) return;
    try {
      await updateUser.mutateAsync({ id: editing.user_id, ...data });
      toast.success("อัปเดต User สำเร็จ");
      setModalOpen(false);
    } catch { toast.error("เกิดข้อผิดพลาด"); }
  }

  async function handleDelete() {
    if (!deleteTarget) return;
    try {
      await deleteUser.mutateAsync(deleteTarget.user_id);
      toast.success("ลบ User สำเร็จ");
      setDeleteTarget(null);
    } catch { toast.error("ไม่สามารถลบได้"); }
  }

  const columns: Column<User>[] = [
    {
      key: "username",
      header: "Username",
      render: (u) => (
        <div className="flex items-center gap-3">
          <div className="flex size-8 items-center justify-center rounded-lg bg-gradient-to-br from-orange-100 to-amber-50">
            <UserIcon className="size-4 text-orange-600" />
          </div>
          <span className="font-semibold">{u.username ?? "-"}</span>
        </div>
      ),
    },
    {
      key: "role",
      header: "Role",
      render: (u) => <Badge variant={u.role === "ADMIN" ? "default" : "secondary"}>{u.role}</Badge>,
    },
    {
      key: "platforms",
      header: "Platforms",
      render: (u) => <UserPlatformBadges userId={u.user_id} />,
    },
    {
      key: "create_at",
      header: "สร้างเมื่อ",
      render: (u) => <span className="text-muted-foreground">{new Date(u.create_at).toLocaleDateString("th-TH")}</span>,
    },
    {
      key: "actions",
      header: "",
      className: "w-32 text-right",
      render: (u) => (
        <div className="flex justify-end gap-1">
          <button onClick={() => setResetTarget(u)} className="rounded-xl p-2 text-muted-foreground transition-all hover:bg-amber-50 hover:text-amber-600 hover:shadow-sm" title="Reset Password">
            <KeyRound className="size-4" />
          </button>
          <button onClick={() => openEdit(u)} className="rounded-xl p-2 text-muted-foreground transition-all hover:bg-orange-50 hover:text-orange-600 hover:shadow-sm">
            <Pencil className="size-4" />
          </button>
          <button onClick={() => setDeleteTarget(u)} className="rounded-xl p-2 text-muted-foreground transition-all hover:bg-red-50 hover:text-red-600 hover:shadow-sm">
            <Trash2 className="size-4" />
          </button>
        </div>
      ),
    },
  ];

  return (
    <div>
      <div className="mb-6 flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">
            <span className="text-gradient-orange">Users</span>
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">จัดการผู้ใช้งานในระบบ</p>
        </div>
        <Button onClick={openCreate}><Plus className="size-4" /> สร้าง User</Button>
      </div>

      <DataTable columns={columns} data={users ?? []} keyExtractor={(u) => u.user_id} loading={isLoading} />

      <Dialog open={modalOpen} onOpenChange={(v) => !v && setModalOpen(false)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{editing ? "แก้ไข User" : "สร้าง User ใหม่"}</DialogTitle>
          </DialogHeader>
          {editing ? (
            <UserForm mode="edit" user={editing} onSubmit={handleEdit} loading={updateUser.isPending} onCancel={() => setModalOpen(false)} />
          ) : (
            <UserForm mode="create" onSubmit={handleCreate} loading={createUser.isPending} onCancel={() => setModalOpen(false)} />
          )}
        </DialogContent>
      </Dialog>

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
            toast.success("เปลี่ยนรหัสผ่านสำเร็จ");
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
    <Dialog open onOpenChange={(v) => !v && onClose()}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>รีเซ็ตรหัสผ่าน — {user.username}</DialogTitle>
        </DialogHeader>
        <form
          onSubmit={handleSubmit(async (data) => {
            try { await onReset(data); } catch { /* handled */ }
          })}
          className="space-y-4"
        >
          <FormField label="รหัสผ่านใหม่" error={errors.password?.message} htmlFor="new-password">
            <Input id="new-password" type="password" placeholder="อย่างน้อย 6 ตัวอักษร" {...register("password")} />
          </FormField>
          <DialogFooter>
            <Button type="button" variant="outline" onClick={onClose} disabled={loading}>ยกเลิก</Button>
            <Button type="submit" loading={loading}>เปลี่ยนรหัสผ่าน</Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
