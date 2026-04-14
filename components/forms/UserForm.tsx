'use client';

import { useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { createUserSchema, editUserSchema, type CreateUserFormData, type EditUserFormData } from '@/schemas/user.schema';
import { UserRole, type User } from '@/types/api';
import Input from '@/components/ui/Input';
import Select from '@/components/ui/Select';
import Button from '@/components/ui/Button';

const ROLE_OPTIONS = [
  { value: UserRole.ADMIN, label: 'ADMIN' },
  { value: UserRole.USER, label: 'USER' },
];

interface CreateProps {
  mode: 'create';
  onSubmit: (data: CreateUserFormData) => void;
  loading?: boolean;
  onCancel: () => void;
}

interface EditProps {
  mode: 'edit';
  user: User;
  onSubmit: (data: EditUserFormData) => void;
  loading?: boolean;
  onCancel: () => void;
}

type UserFormProps = CreateProps | EditProps;

export default function UserForm(props: UserFormProps) {
  if (props.mode === 'create') return <CreateForm {...props} />;
  return <EditForm {...props} />;
}

function CreateForm({ onSubmit, loading, onCancel }: CreateProps) {
  const { register, handleSubmit, formState: { errors } } = useForm<CreateUserFormData>({
    resolver: zodResolver(createUserSchema),
    defaultValues: { username: '', password: '', role: UserRole.USER },
  });

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
      <Input label="Username" placeholder="กรอก username" error={errors.username?.message} {...register('username')} />
      <Input label="Password" type="password" placeholder="อย่างน้อย 6 ตัวอักษร" error={errors.password?.message} {...register('password')} />
      <Select label="Role" options={ROLE_OPTIONS} error={errors.role?.message} {...register('role')} />
      <div className="flex justify-end gap-2 pt-2">
        <Button type="button" variant="secondary" onClick={onCancel} disabled={loading}>ยกเลิก</Button>
        <Button type="submit" loading={loading}>สร้าง</Button>
      </div>
    </form>
  );
}

function EditForm({ user, onSubmit, loading, onCancel }: EditProps) {
  const { register, handleSubmit, reset, formState: { errors } } = useForm<EditUserFormData>({
    resolver: zodResolver(editUserSchema),
    defaultValues: { username: '', role: UserRole.USER },
  });

  useEffect(() => {
    reset({ username: user.username ?? '', role: user.role });
  }, [user, reset]);

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
      <Input label="Username" placeholder="กรอก username" error={errors.username?.message} {...register('username')} />
      <Select label="Role" options={ROLE_OPTIONS} error={errors.role?.message} {...register('role')} />
      <div className="flex justify-end gap-2 pt-2">
        <Button type="button" variant="secondary" onClick={onCancel} disabled={loading}>ยกเลิก</Button>
        <Button type="submit" loading={loading}>บันทึก</Button>
      </div>
    </form>
  );
}
