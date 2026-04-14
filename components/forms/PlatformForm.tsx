"use client";

import { useEffect } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { platformSchema, type PlatformFormData } from "@/schemas/platform.schema";
import { PlatformType, type Platform, type Shop } from "@/types/api";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import { FormField } from "@/components/ui/form-field";
import { DialogFooter } from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

interface PlatformFormProps {
  platform?: Platform | null;
  shops: Shop[];
  onSubmit: (data: PlatformFormData) => void;
  loading?: boolean;
  onCancel: () => void;
}

const PLATFORM_TYPES = Object.values(PlatformType);

export default function PlatformForm({ platform, shops, onSubmit, loading, onCancel }: PlatformFormProps) {
  const {
    register,
    handleSubmit,
    reset,
    setValue,
    watch,
    formState: { errors },
  } = useForm<PlatformFormData>({
    resolver: zodResolver(platformSchema),
    defaultValues: {
      platform_type: PlatformType.LINE,
      external_account_id: "",
      platform_name: "",
      shop_id: "",
      is_active: true,
    },
  });

  const isActive = watch("is_active");
  const platformType = watch("platform_type");
  const shopId = watch("shop_id");

  useEffect(() => {
    if (platform) {
      reset({
        platform_type: platform.platform_type,
        external_account_id: platform.external_account_id ?? "",
        platform_name: platform.platform_name ?? "",
        shop_id: platform.shop_id,
        is_active: platform.is_active,
      });
    } else {
      reset({
        platform_type: PlatformType.LINE,
        external_account_id: "",
        platform_name: "",
        shop_id: shops[0]?.shop_id ?? "",
        is_active: true,
      });
    }
  }, [platform, shops, reset]);

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
      <FormField label="ประเภท Platform" error={errors.platform_type?.message}>
        <Select value={platformType} onValueChange={(v) => setValue("platform_type", v as PlatformType)}>
          <SelectTrigger>
            <SelectValue placeholder="เลือกประเภท" />
          </SelectTrigger>
          <SelectContent>
            {PLATFORM_TYPES.map((t) => (
              <SelectItem key={t} value={t}>{t}</SelectItem>
            ))}
          </SelectContent>
        </Select>
      </FormField>

      <FormField label="ชื่อ Platform" error={errors.platform_name?.message} htmlFor="platform_name">
        <Input id="platform_name" placeholder="เช่น LINE Official" {...register("platform_name")} />
      </FormField>

      <FormField label="External Account ID" error={errors.external_account_id?.message} htmlFor="external_account_id">
        <Input id="external_account_id" placeholder="เช่น LINE destination, FB page ID" {...register("external_account_id")} />
      </FormField>

      <FormField label="Shop" error={errors.shop_id?.message}>
        <Select value={shopId} onValueChange={(v) => setValue("shop_id", v)}>
          <SelectTrigger>
            <SelectValue placeholder="เลือก Shop" />
          </SelectTrigger>
          <SelectContent>
            {shops.map((s) => (
              <SelectItem key={s.shop_id} value={s.shop_id}>{s.shop_name}</SelectItem>
            ))}
          </SelectContent>
        </Select>
      </FormField>

      <div className="flex items-center gap-3">
        <Switch checked={isActive} onCheckedChange={(v) => setValue("is_active", v)} />
        <Label>เปิดใช้งาน</Label>
      </div>

      <DialogFooter>
        <Button type="button" variant="outline" onClick={onCancel} disabled={loading}>ยกเลิก</Button>
        <Button type="submit" loading={loading}>{platform ? "บันทึก" : "สร้าง"}</Button>
      </DialogFooter>
    </form>
  );
}
