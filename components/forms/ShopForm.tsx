'use client';

import { useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { shopSchema, type ShopFormData } from '@/schemas/shop.schema';
import type { Shop } from '@/types/api';
import Input from '@/components/ui/Input';
import Button from '@/components/ui/Button';

interface ShopFormProps {
  shop?: Shop | null;
  onSubmit: (data: ShopFormData) => void;
  loading?: boolean;
  onCancel: () => void;
}

export default function ShopForm({ shop, onSubmit, loading, onCancel }: ShopFormProps) {
  const { register, handleSubmit, reset, formState: { errors } } = useForm<ShopFormData>({
    resolver: zodResolver(shopSchema),
    defaultValues: { shop_name: '', is_active: true },
  });

  useEffect(() => {
    if (shop) {
      reset({ shop_name: shop.shop_name, is_active: shop.is_active });
    } else {
      reset({ shop_name: '', is_active: true });
    }
  }, [shop, reset]);

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
      <Input
        label="ชื่อร้าน"
        placeholder="กรอกชื่อร้าน"
        error={errors.shop_name?.message}
        {...register('shop_name')}
      />

      <label className="flex items-center gap-2 text-sm">
        <input type="checkbox" {...register('is_active')} className="h-4 w-4 rounded border-gray-300" />
        เปิดใช้งาน
      </label>

      <div className="flex justify-end gap-2 pt-2">
        <Button type="button" variant="secondary" onClick={onCancel} disabled={loading}>
          ยกเลิก
        </Button>
        <Button type="submit" loading={loading}>
          {shop ? 'บันทึก' : 'สร้าง'}
        </Button>
      </div>
    </form>
  );
}
