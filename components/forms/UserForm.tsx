"use client";

import { useEffect } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  createUserSchema,
  editUserSchema,
  type CreateUserFormData,
  type EditUserFormData,
} from "@/schemas/user.schema";
import { UserRole, type User } from "@/types/api";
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

interface CreateProps {
  mode: "create";
  onSubmit: (data: CreateUserFormData) => void;
  loading?: boolean;
  onCancel: () => void;
}

interface EditProps {
  mode: "edit";
  user: User;
  onSubmit: (data: EditUserFormData) => void;
  loading?: boolean;
  onCancel: () => void;
}

type UserFormProps = CreateProps | EditProps;

export default function UserForm(props: UserFormProps) {
  if (props.mode === "create") return <CreateForm {...props} />;
  return <EditForm {...props} />;
}

function CreateForm({ onSubmit, loading, onCancel }: CreateProps) {
  const {
    register,
    handleSubmit,
    setValue,
    watch,
    formState: { errors },
  } = useForm<CreateUserFormData>({
    resolver: zodResolver(createUserSchema),
    defaultValues: { username: "", password: "", role: UserRole.USER },
  });

  const role = watch("role");

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
      <FormField label="Username" error={errors.username?.message} htmlFor="username">
        <Input id="username" placeholder="กรอก username" {...register("username")} />
      </FormField>
      <FormField label="Password" error={errors.password?.message} htmlFor="password">
        <Input id="password" type="password" placeholder="อย่างน้อย 6 ตัวอักษร" {...register("password")} />
      </FormField>
      <FormField label="Role" error={errors.role?.message}>
        <Select value={role} onValueChange={(v) => setValue("role", v as UserRole)}>
          <SelectTrigger>
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value={UserRole.ADMIN}>ADMIN</SelectItem>
            <SelectItem value={UserRole.USER}>USER</SelectItem>
          </SelectContent>
        </Select>
      </FormField>
      <DialogFooter>
        <Button type="button" variant="outline" onClick={onCancel} disabled={loading}>ยกเลิก</Button>
        <Button type="submit" loading={loading}>สร้าง</Button>
      </DialogFooter>
    </form>
  );
}

function EditForm({ user, onSubmit, loading, onCancel }: EditProps) {
  const {
    register,
    handleSubmit,
    reset,
    setValue,
    watch,
    formState: { errors },
  } = useForm<EditUserFormData>({
    resolver: zodResolver(editUserSchema),
    defaultValues: { username: "", role: UserRole.USER },
  });

  const role = watch("role");

  useEffect(() => {
    reset({ username: user.username ?? "", role: user.role });
  }, [user, reset]);

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
      <FormField label="Username" error={errors.username?.message} htmlFor="edit-username">
        <Input id="edit-username" placeholder="กรอก username" {...register("username")} />
      </FormField>
      <FormField label="Role" error={errors.role?.message}>
        <Select value={role} onValueChange={(v) => setValue("role", v as UserRole)}>
          <SelectTrigger>
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value={UserRole.ADMIN}>ADMIN</SelectItem>
            <SelectItem value={UserRole.USER}>USER</SelectItem>
          </SelectContent>
        </Select>
      </FormField>
      <DialogFooter>
        <Button type="button" variant="outline" onClick={onCancel} disabled={loading}>ยกเลิก</Button>
        <Button type="submit" loading={loading}>บันทึก</Button>
      </DialogFooter>
    </form>
  );
}
