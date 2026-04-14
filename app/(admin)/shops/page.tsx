'use client';

import { useState } from 'react';
import { useShops, useCreateShop, useUpdateShop, useDeleteShop } from '@/hooks/useShops';
import type { Shop } from '@/types/api';
import type { ShopFormData } from '@/schemas/shop.schema';
import Table, { type Column } from '@/components/ui/Table';
import Badge from '@/components/ui/Badge';
import Button from '@/components/ui/Button';
import Modal from '@/components/ui/Modal';
import ConfirmDialog from '@/components/ui/ConfirmDialog';
import ShopForm from '@/components/forms/ShopForm';
import { useToast } from '@/components/ui/Toast';
import { Plus, Pencil, Trash2 } from 'lucide-react';

export default function ShopsPage() {
  const { data: shops, isLoading } = useShops();
  const createShop = useCreateShop();
  const updateShop = useUpdateShop();
  const deleteShop = useDeleteShop();
  const toast = useToast();

  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<Shop | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<Shop | null>(null);

  function openCreate() {
    setEditing(null);
    setModalOpen(true);
  }

  function openEdit(shop: Shop) {
    setEditing(shop);
    setModalOpen(true);
  }

  async function handleSubmit(data: ShopFormData) {
    try {
      if (editing) {
        await updateShop.mutateAsync({ id: editing.shop_id, ...data });
        toast.success('อัปเดต Shop สำเร็จ');
      } else {
        await createShop.mutateAsync(data);
        toast.success('สร้าง Shop สำเร็จ');
      }
      setModalOpen(false);
    } catch {
      toast.error('เกิดข้อผิดพลาด กรุณาลองใหม่');
    }
  }

  async function handleDelete() {
    if (!deleteTarget) return;
    try {
      await deleteShop.mutateAsync(deleteTarget.shop_id);
      toast.success('ลบ Shop สำเร็จ');
      setDeleteTarget(null);
    } catch {
      toast.error('ไม่สามารถลบได้ อาจมีข้อมูลที่เชื่อมโยงอยู่');
    }
  }

  const columns: Column<Shop>[] = [
    {
      key: 'shop_name',
      header: 'ชื่อร้าน',
      render: (s) => <span className="font-medium text-gray-900">{s.shop_name}</span>,
    },
    {
      key: 'is_active',
      header: 'สถานะ',
      render: (s) => (
        <Badge variant={s.is_active ? 'success' : 'default'}>
          {s.is_active ? 'Active' : 'Inactive'}
        </Badge>
      ),
    },
    {
      key: 'create_at',
      header: 'สร้างเมื่อ',
      render: (s) => new Date(s.create_at).toLocaleDateString('th-TH'),
    },
    {
      key: 'actions',
      header: '',
      className: 'w-24 text-right',
      render: (s) => (
        <div className="flex justify-end gap-1">
          <button onClick={() => openEdit(s)} className="rounded-lg p-1.5 text-gray-400 hover:bg-gray-100 hover:text-blue-600">
            <Pencil className="h-4 w-4" />
          </button>
          <button onClick={() => setDeleteTarget(s)} className="rounded-lg p-1.5 text-gray-400 hover:bg-gray-100 hover:text-red-600">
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
          <h1 className="text-2xl font-bold text-gray-900">Shops</h1>
          <p className="text-sm text-gray-500">จัดการร้านค้าในระบบ</p>
        </div>
        <Button onClick={openCreate}>
          <Plus className="h-4 w-4" /> สร้าง Shop
        </Button>
      </div>

      <Table columns={columns} data={shops ?? []} keyExtractor={(s) => s.shop_id} loading={isLoading} />

      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editing ? 'แก้ไข Shop' : 'สร้าง Shop ใหม่'}
      >
        <ShopForm
          shop={editing}
          onSubmit={handleSubmit}
          loading={createShop.isPending || updateShop.isPending}
          onCancel={() => setModalOpen(false)}
        />
      </Modal>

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
