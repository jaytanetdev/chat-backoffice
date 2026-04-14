'use client';

import { useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { credentialSchema, type CredentialFormData } from '@/schemas/credential.schema';
import type { Credential, Platform } from '@/types/api';
import Input from '@/components/ui/Input';
import Select from '@/components/ui/Select';
import Button from '@/components/ui/Button';

interface CredentialFormProps {
  credential?: Credential | null;
  platforms: Platform[];
  onSubmit: (data: CredentialFormData) => void;
  loading?: boolean;
  onCancel: () => void;
}

export default function CredentialForm({ credential, platforms, onSubmit, loading, onCancel }: CredentialFormProps) {
  const { register, handleSubmit, reset, formState: { errors } } = useForm<CredentialFormData>({
    resolver: zodResolver(credentialSchema),
    defaultValues: {
      platforms_id: '',
      api_key: '',
      access_token: '',
      secret: '',
      verify_token: '',
      refresh_token: '',
      expires_at: '',
    },
  });

  useEffect(() => {
    if (credential) {
      reset({
        platforms_id: credential.platforms_id,
        api_key: credential.api_key ?? '',
        access_token: credential.access_token ?? '',
        secret: credential.secret ?? '',
        verify_token: credential.verify_token ?? '',
        refresh_token: credential.refresh_token ?? '',
        expires_at: credential.expires_at ? credential.expires_at.split('T')[0] : '',
      });
    } else {
      reset({
        platforms_id: platforms[0]?.platforms_id ?? '',
        api_key: '',
        access_token: '',
        secret: '',
        verify_token: '',
        refresh_token: '',
        expires_at: '',
      });
    }
  }, [credential, platforms, reset]);

  const platformOptions = platforms.map((p) => ({
    value: p.platforms_id,
    label: `${p.platform_name || p.platform_type} (${p.platform_type})`,
  }));

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
      <Select
        label="Platform"
        options={platformOptions}
        placeholder="เลือก Platform"
        error={errors.platforms_id?.message}
        {...register('platforms_id')}
      />

      <Input label="API Key" placeholder="API Key (ถ้ามี)" error={errors.api_key?.message} {...register('api_key')} />
      <Input label="Access Token" placeholder="Access Token" error={errors.access_token?.message} {...register('access_token')} />
      <Input label="Secret" placeholder="Channel Secret / App Secret" error={errors.secret?.message} {...register('secret')} />
      <Input label="Verify Token" placeholder="Webhook Verify Token" error={errors.verify_token?.message} {...register('verify_token')} />
      <Input label="Refresh Token" placeholder="Refresh Token (ถ้ามี)" error={errors.refresh_token?.message} {...register('refresh_token')} />
      <Input label="หมดอายุ" type="date" error={errors.expires_at?.message} {...register('expires_at')} />

      <div className="flex justify-end gap-2 pt-2">
        <Button type="button" variant="secondary" onClick={onCancel} disabled={loading}>ยกเลิก</Button>
        <Button type="submit" loading={loading}>{credential ? 'บันทึก' : 'สร้าง'}</Button>
      </div>
    </form>
  );
}
