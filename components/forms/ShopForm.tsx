"use client";

import { useEffect } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { shopSchema, type ShopFormData } from "@/schemas/shop.schema";
import type { Shop } from "@/types/api";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { FormField } from "@/components/ui/form-field";
import { DialogFooter } from "@/components/ui/dialog";

interface ShopFormProps {
  shop?: Shop | null;
  onSubmit: (data: ShopFormData) => void;
  loading?: boolean;
  onCancel: () => void;
}

export default function ShopForm({ shop, onSubmit, loading, onCancel }: ShopFormProps) {
  const {
    register,
    handleSubmit,
    reset,
    setValue,
    watch,
    formState: { errors },
  } = useForm<ShopFormData>({
    resolver: zodResolver(shopSchema),
    defaultValues: { shop_name: "", is_active: true },
  });

  const isActive = watch("is_active");

  useEffect(() => {
    if (shop) {
      reset({ shop_name: shop.shop_name, is_active: shop.is_active });
    } else {
      reset({ shop_name: "", is_active: true });
    }
  }, [shop, reset]);

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
      <FormField label="ชื่อร้าน" error={errors.shop_name?.message} htmlFor="shop_name">
        <Input id="shop_name" placeholder="กรอกชื่อร้าน" {...register("shop_name")} />
      </FormField>

      <div className="flex items-center gap-3">
        <Switch
          checked={isActive}
          onCheckedChange={(v) => setValue("is_active", v)}
        />
        <Label>เปิดใช้งาน</Label>
      </div>

      <DialogFooter>
        <Button type="button" variant="outline" onClick={onCancel} disabled={loading}>
          ยกเลิก
        </Button>
        <Button type="submit" loading={loading}>
          {shop ? "บันทึก" : "สร้าง"}
        </Button>
      </DialogFooter>
    </form>
  );
}
