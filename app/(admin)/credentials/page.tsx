'use client';

import { useState } from 'react';
import { useSearchParams } from 'next/navigation';
import { useCredentials, useCreateCredential, useUpdateCredential, useDeleteCredential } from '@/hooks/useCredentials';
import { usePlatforms } from '@/hooks/usePlatforms';
import type { Credential } from '@/types/api';
import type { CredentialFormData } from '@/schemas/credential.schema';
import Table, { type Column } from '@/components/ui/Table';
import Button from '@/components/ui/Button';
import Modal from '@/components/ui/Modal';
import ConfirmDialog from '@/components/ui/ConfirmDialog';
import CredentialForm from '@/components/forms/CredentialForm';
import { useToast } from '@/components/ui/Toast';
import { cn } from '@/lib/cn';
import { getPlatformBadgeClass } from '@/lib/platform-helpers';
import { Plus, Pencil, Trash2, Eye, EyeOff } from 'lucide-react';

function MaskedField({ value }: { value: string | null }) {
  const [visible, setVisible] = useState(false);
  if (!value) return <span className="text-gray-400">-</span>;
  return (
    <div className="flex items-center gap-1">
      <span className="max-w-[200px] truncate font-mono text-xs">
        {visible ? value : '•'.repeat(Math.min(value.length, 24))}
      </span>
      <button onClick={() => setVisible(!visible)} className="shrink-0 rounded p-0.5 text-gray-400 hover:text-gray-600">
        {visible ? <EyeOff className="h-3.5 w-3.5" /> : <Eye className="h-3.5 w-3.5" />}
      </button>
    </div>
  );
}

export default function CredentialsPage() {
  const searchParams = useSearchParams();
  const initialPlatformId = searchParams.get('platformId') ?? '';
  const [platformFilter, setPlatformFilter] = useState(initialPlatformId);

  const { data: platforms } = usePlatforms();
  const { data: credentials, isLoading } = useCredentials(platformFilter || null);
  const createCred = useCreateCredential();
  const updateCred = useUpdateCredential();
  const deleteCred = useDeleteCredential();
  const toast = useToast();

  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<Credential | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<Credential | null>(null);

  function openCreate() { setEditing(null); setModalOpen(true); }
  function openEdit(c: Credential) { setEditing(c); setModalOpen(true); }

  async function handleSubmit(data: CredentialFormData) {
    const cleaned = Object.fromEntries(
      Object.entries(data).filter(([, v]) => v !== ''),
    ) as CredentialFormData;
    try {
      if (editing) {
        await updateCred.mutateAsync({ id: editing.credential_id, ...cleaned });
        toast.success('อัปเดต Credential สำเร็จ');
      } else {
        await createCred.mutateAsync(cleaned);
        toast.success('สร้าง Credential สำเร็จ');
      }
      setModalOpen(false);
    } catch { toast.error('เกิดข้อผิดพลาด'); }
  }

  async function handleDelete() {
    if (!deleteTarget) return;
    try {
      await deleteCred.mutateAsync(deleteTarget.credential_id);
      toast.success('ลบ Credential สำเร็จ');
      setDeleteTarget(null);
    } catch { toast.error('ไม่สามารถลบได้'); }
  }

  const columns: Column<Credential>[] = [
    {
      key: 'platform',
      header: 'Platform',
      render: (c) => {
        const p = platforms?.find((p) => p.platforms_id === c.platforms_id);
        if (!p) return c.platforms_id.slice(0, 8);
        return (
          <div className="flex items-center gap-2">
            <span className={cn('inline-flex rounded-full px-2 py-0.5 text-[10px] font-medium', getPlatformBadgeClass(p.platform_type))}>
              {p.platform_type}
            </span>
            <span className="text-sm">{p.platform_name || '-'}</span>
          </div>
        );
      },
    },
    { key: 'access_token', header: 'Access Token', render: (c) => <MaskedField value={c.access_token} /> },
    { key: 'secret', header: 'Secret', render: (c) => <MaskedField value={c.secret} /> },
    { key: 'verify_token', header: 'Verify Token', render: (c) => <MaskedField value={c.verify_token} /> },
    {
      key: 'expires_at',
      header: 'หมดอายุ',
      render: (c) => c.expires_at ? new Date(c.expires_at).toLocaleDateString('th-TH') : <span className="text-gray-400">-</span>,
    },
    {
      key: 'actions',
      header: '',
      className: 'w-24 text-right',
      render: (c) => (
        <div className="flex justify-end gap-1">
          <button onClick={() => openEdit(c)} className="rounded-lg p-1.5 text-gray-400 hover:bg-gray-100 hover:text-blue-600">
            <Pencil className="h-4 w-4" />
          </button>
          <button onClick={() => setDeleteTarget(c)} className="rounded-lg p-1.5 text-gray-400 hover:bg-gray-100 hover:text-red-600">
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
          <h1 className="text-2xl font-bold text-gray-900">Credentials</h1>
          <p className="text-sm text-gray-500">จัดการ API Keys และ Tokens</p>
        </div>
        <Button onClick={openCreate}><Plus className="h-4 w-4" /> สร้าง Credential</Button>
      </div>

      <div className="mb-4">
        <select
          value={platformFilter}
          onChange={(e) => setPlatformFilter(e.target.value)}
          className="rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-blue-500 focus:ring-1 focus:ring-blue-500"
        >
          <option value="">ทุก Platform</option>
          {platforms?.map((p) => (
            <option key={p.platforms_id} value={p.platforms_id}>
              {p.platform_name || p.platform_type} ({p.platform_type})
            </option>
          ))}
        </select>
      </div>

      <Table columns={columns} data={credentials ?? []} keyExtractor={(c) => c.credential_id} loading={isLoading} />

      <Modal open={modalOpen} onClose={() => setModalOpen(false)} title={editing ? 'แก้ไข Credential' : 'สร้าง Credential ใหม่'} maxWidth="max-w-xl">
        <CredentialForm
          credential={editing}
          platforms={platforms ?? []}
          onSubmit={handleSubmit}
          loading={createCred.isPending || updateCred.isPending}
          onCancel={() => setModalOpen(false)}
        />
      </Modal>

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
