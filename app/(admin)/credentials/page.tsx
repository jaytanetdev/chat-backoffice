"use client";

import { useState } from "react";
import { useSearchParams } from "next/navigation";
import { useCredentials, useCreateCredential, useUpdateCredential, useDeleteCredential } from "@/hooks/useCredentials";
import { usePlatforms } from "@/hooks/usePlatforms";
import type { Credential } from "@/types/api";
import type { CredentialFormData } from "@/schemas/credential.schema";
import DataTable, { type Column } from "@/components/ui/data-table";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import ConfirmDialog from "@/components/ui/confirm-dialog";
import CredentialForm from "@/components/forms/CredentialForm";
import { toast } from "sonner";
import { cn } from "@/lib/cn";
import { getPlatformBadgeClass } from "@/lib/platform-helpers";
import { Plus, Pencil, Trash2, Eye, EyeOff, KeyRound } from "lucide-react";

function MaskedField({ value }: { value: string | null }) {
  const [visible, setVisible] = useState(false);
  if (!value) return <span className="text-muted-foreground">-</span>;
  return (
    <div className="flex items-center gap-1.5">
      <span className="max-w-[180px] truncate font-mono text-xs">
        {visible ? value : "•".repeat(Math.min(value.length, 20))}
      </span>
      <button
        onClick={() => setVisible(!visible)}
        className="shrink-0 rounded-lg p-1 text-muted-foreground transition-all hover:bg-orange-50 hover:text-orange-600"
      >
        {visible ? <EyeOff className="size-3.5" /> : <Eye className="size-3.5" />}
      </button>
    </div>
  );
}

export default function CredentialsPage() {
  const searchParams = useSearchParams();
  const initialPlatformId = searchParams.get("platformId") ?? "";
  const [platformFilter, setPlatformFilter] = useState(initialPlatformId || "all");

  const { data: platforms } = usePlatforms();
  const { data: credentials, isLoading } = useCredentials(platformFilter === "all" ? null : platformFilter);
  const createCred = useCreateCredential();
  const updateCred = useUpdateCredential();
  const deleteCred = useDeleteCredential();

  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<Credential | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<Credential | null>(null);

  function openCreate() { setEditing(null); setModalOpen(true); }
  function openEdit(c: Credential) { setEditing(c); setModalOpen(true); }

  async function handleSubmit(data: CredentialFormData) {
    const cleaned = Object.fromEntries(
      Object.entries(data).filter(([, v]) => v !== ""),
    ) as CredentialFormData;
    try {
      if (editing) {
        await updateCred.mutateAsync({ id: editing.credential_id, ...cleaned });
        toast.success("อัปเดต Credential สำเร็จ");
      } else {
        await createCred.mutateAsync(cleaned);
        toast.success("สร้าง Credential สำเร็จ");
      }
      setModalOpen(false);
    } catch { toast.error("เกิดข้อผิดพลาด"); }
  }

  async function handleDelete() {
    if (!deleteTarget) return;
    try {
      await deleteCred.mutateAsync(deleteTarget.credential_id);
      toast.success("ลบ Credential สำเร็จ");
      setDeleteTarget(null);
    } catch { toast.error("ไม่สามารถลบได้"); }
  }

  const columns: Column<Credential>[] = [
    {
      key: "platform",
      header: "Platform",
      render: (c) => {
        const p = platforms?.find((p) => p.platforms_id === c.platforms_id);
        if (!p) return c.platforms_id.slice(0, 8);
        return (
          <div className="flex items-center gap-2.5">
            <div className="flex size-8 items-center justify-center rounded-lg bg-gradient-to-br from-orange-100 to-amber-50">
              <KeyRound className="size-4 text-orange-600" />
            </div>
            <div>
              <span className={cn("inline-flex rounded-lg px-2 py-0.5 text-[10px] font-bold shadow-sm", getPlatformBadgeClass(p.platform_type))}>
                {p.platform_type}
              </span>
              <p className="mt-0.5 text-sm font-medium">{p.platform_name || "-"}</p>
            </div>
          </div>
        );
      },
    },
    { key: "access_token", header: "Access Token", render: (c) => <MaskedField value={c.access_token} /> },
    { key: "secret", header: "Secret", render: (c) => <MaskedField value={c.secret} /> },
    { key: "verify_token", header: "Verify Token", render: (c) => <MaskedField value={c.verify_token} /> },
    {
      key: "expires_at",
      header: "หมดอายุ",
      render: (c) => c.expires_at
        ? <span className="text-muted-foreground">{new Date(c.expires_at).toLocaleDateString("th-TH")}</span>
        : <span className="text-muted-foreground">-</span>,
    },
    {
      key: "actions",
      header: "",
      className: "w-24 text-right",
      render: (c) => (
        <div className="flex justify-end gap-1">
          <button onClick={() => openEdit(c)} className="rounded-xl p-2 text-muted-foreground transition-all hover:bg-orange-50 hover:text-orange-600 hover:shadow-sm">
            <Pencil className="size-4" />
          </button>
          <button onClick={() => setDeleteTarget(c)} className="rounded-xl p-2 text-muted-foreground transition-all hover:bg-red-50 hover:text-red-600 hover:shadow-sm">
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
            <span className="text-gradient-orange">Credentials</span>
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">จัดการ API Keys และ Tokens</p>
        </div>
        <Button onClick={openCreate}><Plus className="size-4" /> สร้าง Credential</Button>
      </div>

      <div className="mb-4">
        <Select value={platformFilter} onValueChange={setPlatformFilter}>
          <SelectTrigger className="w-[260px] rounded-xl border-2">
            <SelectValue placeholder="ทุก Platform" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">ทุก Platform</SelectItem>
            {platforms?.map((p) => (
              <SelectItem key={p.platforms_id} value={p.platforms_id}>
                {p.platform_name || p.platform_type} ({p.platform_type})
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      <DataTable columns={columns} data={credentials ?? []} keyExtractor={(c) => c.credential_id} loading={isLoading} />

      <Dialog open={modalOpen} onOpenChange={(v) => !v && setModalOpen(false)}>
        <DialogContent className="max-w-xl">
          <DialogHeader>
            <DialogTitle>{editing ? "แก้ไข Credential" : "สร้าง Credential ใหม่"}</DialogTitle>
          </DialogHeader>
          <CredentialForm
            credential={editing}
            platforms={platforms ?? []}
            onSubmit={handleSubmit}
            loading={createCred.isPending || updateCred.isPending}
            onCancel={() => setModalOpen(false)}
          />
        </DialogContent>
      </Dialog>

      <ConfirmDialog
        open={!!deleteTarget}
        onClose={() => setDeleteTarget(null)}
        onConfirm={handleDelete}
        title="ลบ Credential"
        message="ต้องการลบ Credential นี้หรือไม่? การลบจะไม่สามารถย้อนกลับได้"
        loading={deleteCred.isPending}
      />
    </div>
  );
}
