"use client";

import { useState } from "react";
import { usePlatforms, useCreatePlatform, useUpdatePlatform, useDeletePlatform } from "@/hooks/usePlatforms";
import { useShops } from "@/hooks/useShops";
import { useUserPlatforms, useAssignUserPlatform, useUnassignUserPlatform } from "@/hooks/useUserPlatforms";
import { useUsers } from "@/hooks/useUsers";
import type { Platform } from "@/types/api";
import type { PlatformFormData } from "@/schemas/platform.schema";
import DataTable, { type Column } from "@/components/ui/data-table";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import ConfirmDialog from "@/components/ui/confirm-dialog";
import PlatformForm from "@/components/forms/PlatformForm";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { toast } from "sonner";
import { getPlatformBadgeClass } from "@/lib/platform-helpers";
import { cn } from "@/lib/cn";
import { Plus, Pencil, Trash2, Users, UserPlus, UserMinus, Server } from "lucide-react";
import Link from "next/link";

export default function PlatformsPage() {
  const [shopFilter, setShopFilter] = useState<string>("all");
  const { data: shops } = useShops();
  const { data: platforms, isLoading } = usePlatforms(shopFilter === "all" ? null : shopFilter);
  const { data: users } = useUsers();
  const createPlatform = useCreatePlatform();
  const updatePlatform = useUpdatePlatform();
  const deletePlatform = useDeletePlatform();
  const assignUP = useAssignUserPlatform();
  const unassignUP = useUnassignUserPlatform();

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
        toast.success("อัปเดต Platform สำเร็จ");
      } else {
        await createPlatform.mutateAsync(data);
        toast.success("สร้าง Platform สำเร็จ");
      }
      setModalOpen(false);
    } catch { toast.error("เกิดข้อผิดพลาด"); }
  }

  async function handleDelete() {
    if (!deleteTarget) return;
    try {
      await deletePlatform.mutateAsync(deleteTarget.platforms_id);
      toast.success("ลบ Platform สำเร็จ");
      setDeleteTarget(null);
    } catch { toast.error("ไม่สามารถลบได้"); }
  }

  const columns: Column<Platform>[] = [
    {
      key: "platform_name",
      header: "ชื่อ",
      render: (p) => (
        <div className="flex items-center gap-3">
          <div className="flex size-8 items-center justify-center rounded-lg bg-gradient-to-br from-orange-100 to-amber-50">
            <Server className="size-4 text-orange-600" />
          </div>
          <div>
            <span className="font-semibold text-foreground">{p.platform_name || "-"}</span>
            <p className="text-[11px] text-muted-foreground">{p.platforms_id.slice(0, 8)}</p>
          </div>
        </div>
      ),
    },
    {
      key: "platform_type",
      header: "ประเภท",
      render: (p) => (
        <span className={cn("inline-flex rounded-lg px-2.5 py-1 text-xs font-bold shadow-sm", getPlatformBadgeClass(p.platform_type))}>
          {p.platform_type}
        </span>
      ),
    },
    {
      key: "shop",
      header: "Shop",
      render: (p) => <span className="text-muted-foreground">{p.shop?.shop_name ?? p.shop_id.slice(0, 8)}</span>,
    },
    {
      key: "external",
      header: "External ID",
      render: (p) => (
        <span className="max-w-[160px] truncate text-xs text-muted-foreground font-mono" title={p.external_account_id ?? ""}>
          {p.external_account_id || "-"}
        </span>
      ),
    },
    {
      key: "is_active",
      header: "สถานะ",
      render: (p) => <Badge variant={p.is_active ? "success" : "secondary"}>{p.is_active ? "Active" : "Inactive"}</Badge>,
    },
    {
      key: "actions",
      header: "",
      className: "w-36 text-right",
      render: (p) => (
        <div className="flex justify-end gap-1">
          <button onClick={() => setAssignTarget(p)} className="rounded-xl p-2 text-muted-foreground transition-all hover:bg-violet-50 hover:text-violet-600 hover:shadow-sm" title="Assign Users">
            <Users className="size-4" />
          </button>
          <Link href={`/credentials?platformId=${p.platforms_id}`} className="rounded-xl p-2 text-muted-foreground transition-all hover:bg-amber-50 hover:text-amber-600 hover:shadow-sm" title="Manage Keys">
            <span className="text-xs font-bold">🔑</span>
          </Link>
          <button onClick={() => openEdit(p)} className="rounded-xl p-2 text-muted-foreground transition-all hover:bg-orange-50 hover:text-orange-600 hover:shadow-sm">
            <Pencil className="size-4" />
          </button>
          <button onClick={() => setDeleteTarget(p)} className="rounded-xl p-2 text-muted-foreground transition-all hover:bg-red-50 hover:text-red-600 hover:shadow-sm">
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
            <span className="text-gradient-orange">Platforms</span>
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">จัดการ Platform ที่เชื่อมต่อ</p>
        </div>
        <Button onClick={openCreate}><Plus className="size-4" /> สร้าง Platform</Button>
      </div>

      <div className="mb-4">
        <Select value={shopFilter} onValueChange={setShopFilter}>
          <SelectTrigger className="w-[220px] rounded-xl border-2">
            <SelectValue placeholder="ทุก Shop" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">ทุก Shop</SelectItem>
            {shops?.map((s) => (
              <SelectItem key={s.shop_id} value={s.shop_id}>{s.shop_name}</SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      <DataTable columns={columns} data={platforms ?? []} keyExtractor={(p) => p.platforms_id} loading={isLoading} />

      <Dialog open={modalOpen} onOpenChange={(v) => !v && setModalOpen(false)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{editing ? "แก้ไข Platform" : "สร้าง Platform ใหม่"}</DialogTitle>
          </DialogHeader>
          <PlatformForm
            platform={editing}
            shops={shops ?? []}
            onSubmit={handleSubmit}
            loading={createPlatform.isPending || updatePlatform.isPending}
            onCancel={() => setModalOpen(false)}
          />
        </DialogContent>
      </Dialog>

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
            toast.success("เพิ่มผู้ใช้สำเร็จ");
          }}
          onUnassign={async (userId) => {
            await unassignUP.mutateAsync({ userId, platformId: assignTarget.platforms_id });
            toast.success("ถอดผู้ใช้สำเร็จ");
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
    <Dialog open onOpenChange={(v) => !v && onClose()}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>จัดการผู้ใช้ — {platform.platform_name || platform.platform_type}</DialogTitle>
        </DialogHeader>
        {isLoading ? (
          <div className="flex justify-center py-8">
            <div className="size-6 animate-spin rounded-full border-2 border-orange-200 border-t-orange-600" />
          </div>
        ) : (
          <div className="max-h-80 space-y-1 overflow-y-auto">
            {allUsers.map((u) => {
              const assigned = assignedIds.has(u.user_id);
              return (
                <div key={u.user_id} className="flex items-center justify-between rounded-xl px-3 py-2.5 transition-colors hover:bg-orange-50/50">
                  <div className="flex items-center gap-2">
                    <span className="text-sm font-semibold">{u.username ?? u.user_id.slice(0, 8)}</span>
                    <Badge variant={u.role === "ADMIN" ? "default" : "secondary"} className="text-[10px]">{u.role}</Badge>
                  </div>
                  {assigned ? (
                    <button onClick={() => onUnassign(u.user_id)} className="flex items-center gap-1 rounded-lg px-3 py-1.5 text-xs font-semibold text-red-600 transition-all hover:bg-red-50">
                      <UserMinus className="size-3.5" /> ถอด
                    </button>
                  ) : (
                    <button onClick={() => onAssign(u.user_id)} className="flex items-center gap-1 rounded-lg px-3 py-1.5 text-xs font-semibold text-orange-600 transition-all hover:bg-orange-50">
                      <UserPlus className="size-3.5" /> เพิ่ม
                    </button>
                  )}
                </div>
              );
            })}
            {allUsers.length === 0 && <p className="py-4 text-center text-sm text-muted-foreground">ไม่มี User ในระบบ</p>}
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}
