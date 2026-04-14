"use client";

import { useEffect } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { credentialSchema, type CredentialFormData } from "@/schemas/credential.schema";
import type { Credential, Platform } from "@/types/api";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { FormField } from "@/components/ui/form-field";
import { DialogFooter } from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

interface CredentialFormProps {
  credential?: Credential | null;
  platforms: Platform[];
  onSubmit: (data: CredentialFormData) => void;
  loading?: boolean;
  onCancel: () => void;
}

export default function CredentialForm({ credential, platforms, onSubmit, loading, onCancel }: CredentialFormProps) {
  const {
    register,
    handleSubmit,
    reset,
    setValue,
    watch,
    formState: { errors },
  } = useForm<CredentialFormData>({
    resolver: zodResolver(credentialSchema),
    defaultValues: {
      platforms_id: "",
      api_key: "",
      access_token: "",
      secret: "",
      verify_token: "",
      refresh_token: "",
      expires_at: "",
    },
  });

  const platformId = watch("platforms_id");

  useEffect(() => {
    if (credential) {
      reset({
        platforms_id: credential.platforms_id,
        api_key: credential.api_key ?? "",
        access_token: credential.access_token ?? "",
        secret: credential.secret ?? "",
        verify_token: credential.verify_token ?? "",
        refresh_token: credential.refresh_token ?? "",
        expires_at: credential.expires_at ? credential.expires_at.split("T")[0] : "",
      });
    } else {
      reset({
        platforms_id: platforms[0]?.platforms_id ?? "",
        api_key: "",
        access_token: "",
        secret: "",
        verify_token: "",
        refresh_token: "",
        expires_at: "",
      });
    }
  }, [credential, platforms, reset]);

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
      <FormField label="Platform" error={errors.platforms_id?.message}>
        <Select value={platformId} onValueChange={(v) => setValue("platforms_id", v)}>
          <SelectTrigger>
            <SelectValue placeholder="เลือก Platform" />
          </SelectTrigger>
          <SelectContent>
            {platforms.map((p) => (
              <SelectItem key={p.platforms_id} value={p.platforms_id}>
                {p.platform_name || p.platform_type} ({p.platform_type})
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </FormField>

      <FormField label="API Key" error={errors.api_key?.message} htmlFor="api_key">
        <Input id="api_key" placeholder="API Key (ถ้ามี)" {...register("api_key")} />
      </FormField>
      <FormField label="Access Token" error={errors.access_token?.message} htmlFor="access_token">
        <Input id="access_token" placeholder="Access Token" {...register("access_token")} />
      </FormField>
      <FormField label="Secret" error={errors.secret?.message} htmlFor="secret">
        <Input id="secret" placeholder="Channel Secret / App Secret" {...register("secret")} />
      </FormField>
      <FormField label="Verify Token" error={errors.verify_token?.message} htmlFor="verify_token">
        <Input id="verify_token" placeholder="Webhook Verify Token" {...register("verify_token")} />
      </FormField>
      <FormField label="Refresh Token" error={errors.refresh_token?.message} htmlFor="refresh_token">
        <Input id="refresh_token" placeholder="Refresh Token (ถ้ามี)" {...register("refresh_token")} />
      </FormField>
      <FormField label="หมดอายุ" error={errors.expires_at?.message} htmlFor="expires_at">
        <Input id="expires_at" type="date" {...register("expires_at")} />
      </FormField>

      <DialogFooter>
        <Button type="button" variant="outline" onClick={onCancel} disabled={loading}>ยกเลิก</Button>
        <Button type="submit" loading={loading}>{credential ? "บันทึก" : "สร้าง"}</Button>
      </DialogFooter>
    </form>
  );
}
