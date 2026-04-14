"use client";

import { useState } from "react";
import { useShops, useCreateShop, useUpdateShop, useDeleteShop } from "@/hooks/useShops";
import type { Shop } from "@/types/api";
import type { ShopFormData } from "@/schemas/shop.schema";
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
import ShopForm from "@/components/forms/ShopForm";
import { toast } from "sonner";
import { Plus, Pencil, Trash2, Store } from "lucide-react";

export default function ShopsPage() {
  const { data: shops, isLoading } = useShops();
  const createShop = useCreateShop();
  const updateShop = useUpdateShop();
  const deleteShop = useDeleteShop();

  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<Shop | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<Shop | null>(null);

  function openCreate() { setEditing(null); setModalOpen(true); }
  function openEdit(shop: Shop) { setEditing(shop); setModalOpen(true); }

  async function handleSubmit(data: ShopFormData) {
    try {
      if (editing) {
        await updateShop.mutateAsync({ id: editing.shop_id, ...data });
        toast.success("อัปเดต Shop สำเร็จ");
      } else {
        await createShop.mutateAsync(data);
        toast.success("สร้าง Shop สำเร็จ");
      }
      setModalOpen(false);
    } catch {
      toast.error("เกิดข้อผิดพลาด กรุณาลองใหม่");
    }
  }

  async function handleDelete() {
    if (!deleteTarget) return;
    try {
      await deleteShop.mutateAsync(deleteTarget.shop_id);
      toast.success("ลบ Shop สำเร็จ");
      setDeleteTarget(null);
    } catch {
      toast.error("ไม่สามารถลบได้ อาจมีข้อมูลที่เชื่อมโยงอยู่");
    }
  }

  const columns: Column<Shop>[] = [
    {
      key: "shop_name",
      header: "ชื่อร้าน",
      render: (s) => (
        <div className="flex items-center gap-3">
          <div className="flex size-8 items-center justify-center rounded-lg bg-gradient-to-br from-orange-100 to-amber-50">
            <Store className="size-4 text-orange-600" />
          </div>
          <span className="font-semibold text-foreground">{s.shop_name}</span>
        </div>
      ),
    },
    {
      key: "is_active",
      header: "สถานะ",
      render: (s) => (
        <Badge variant={s.is_active ? "success" : "secondary"}>
          {s.is_active ? "Active" : "Inactive"}
        </Badge>
      ),
    },
    {
      key: "create_at",
      header: "สร้างเมื่อ",
      render: (s) => (
        <span className="text-muted-foreground">{new Date(s.create_at).toLocaleDateString("th-TH")}</span>
      ),
    },
    {
      key: "actions",
      header: "",
      className: "w-24 text-right",
      render: (s) => (
        <div className="flex justify-end gap-1">
          <button
            onClick={() => openEdit(s)}
            className="rounded-xl p-2 text-muted-foreground transition-all hover:bg-orange-50 hover:text-orange-600 hover:shadow-sm"
          >
            <Pencil className="size-4" />
          </button>
          <button
            onClick={() => setDeleteTarget(s)}
            className="rounded-xl p-2 text-muted-foreground transition-all hover:bg-red-50 hover:text-red-600 hover:shadow-sm"
          >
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
            <span className="text-gradient-orange">Shops</span>
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">จัดการร้านค้าในระบบ</p>
        </div>
        <Button onClick={openCreate}>
          <Plus className="size-4" /> สร้าง Shop
        </Button>
      </div>

      <DataTable columns={columns} data={shops ?? []} keyExtractor={(s) => s.shop_id} loading={isLoading} />

      <Dialog open={modalOpen} onOpenChange={(v) => !v && setModalOpen(false)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{editing ? "แก้ไข Shop" : "สร้าง Shop ใหม่"}</DialogTitle>
          </DialogHeader>
          <ShopForm
            shop={editing}
            onSubmit={handleSubmit}
            loading={createShop.isPending || updateShop.isPending}
            onCancel={() => setModalOpen(false)}
          />
        </DialogContent>
      </Dialog>

      <ConfirmDialog
        open={!!deleteTarget}
        onClose={() => setDeleteTarget(null)}
        onConfirm={handleDelete}
        title="ลบ Shop"
        message={`ต้องการลบร้าน "${deleteTarget?.shop_name}" หรือไม่? การลบจะไม่สามารถย้อนกลับได้`}
        loading={deleteShop.isPending}
      />
    </div>
  );
}
