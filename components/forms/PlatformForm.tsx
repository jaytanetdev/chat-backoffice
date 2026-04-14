'use client';

import { useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { platformSchema, type PlatformFormData } from '@/schemas/platform.schema';
import { PlatformType, type Platform, type Shop } from '@/types/api';
import Input from '@/components/ui/Input';
import Select from '@/components/ui/Select';
import Button from '@/components/ui/Button';

interface PlatformFormProps {
  platform?: Platform | null;
  shops: Shop[];
  onSubmit: (data: PlatformFormData) => void;
  loading?: boolean;
  onCancel: () => void;
}

const PLATFORM_TYPE_OPTIONS = Object.values(PlatformType).map((t) => ({ value: t, label: t }));

export default function PlatformForm({ platform, shops, onSubmit, loading, onCancel }: PlatformFormProps) {
  const { register, handleSubmit, reset, formState: { errors } } = useForm<PlatformFormData>({
    resolver: zodResolver(platformSchema),
    defaultValues: {
      platform_type: PlatformType.LINE,
      external_account_id: '',
      platform_name: '',
      shop_id: '',
      is_active: true,
    },
  });

  useEffect(() => {
    if (platform) {
      reset({
        platform_type: platform.platform_type,
        external_account_id: platform.external_account_id ?? '',
        platform_name: platform.platform_name ?? '',
        shop_id: platform.shop_id,
        is_active: platform.is_active,
      });
    } else {
      reset({
        platform_type: PlatformType.LINE,
        external_account_id: '',
        platform_name: '',
        shop_id: shops[0]?.shop_id ?? '',
        is_active: true,
      });
    }
  }, [platform, shops, reset]);

  const shopOptions = shops.map((s) => ({ value: s.shop_id, label: s.shop_name }));

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
      <Select
        label="ประเภท Platform"
        options={PLATFORM_TYPE_OPTIONS}
        error={errors.platform_type?.message}
        {...register('platform_type')}
      />

      <Input
        label="ชื่อ Platform"
        placeholder="เช่น LINE Official"
        error={errors.platform_name?.message}
        {...register('platform_name')}
      />

      <Input
        label="External Account ID"
        placeholder="เช่น LINE destination, FB page ID"
        error={errors.external_account_id?.message}
        {...register('external_account_id')}
      />

      <Select
        label="Shop"
        options={shopOptions}
        placeholder="เลือก Shop"
        error={errors.shop_id?.message}
        {...register('shop_id')}
      />

      <label className="flex items-center gap-2 text-sm">
        <input type="checkbox" {...register('is_active')} className="h-4 w-4 rounded border-gray-300" />
        เปิดใช้งาน
      </label>

      <div className="flex justify-end gap-2 pt-2">
        <Button type="button" variant="secondary" onClick={onCancel} disabled={loading}>ยกเลิก</Button>
        <Button type="submit" loading={loading}>{platform ? 'บันทึก' : 'สร้าง'}</Button>
      </div>
    </form>
  );
}
