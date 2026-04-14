'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { loginSchema, type LoginFormData } from '@/schemas/login.schema';
import { useAuthStore } from '@/stores/auth.store';
import api from '@/lib/axios';
import type { LoginResponse } from '@/types/api';
import Input from '@/components/ui/Input';
import Button from '@/components/ui/Button';
import { KeyRound } from 'lucide-react';

export default function LoginPage() {
  const router = useRouter();
  const setAuth = useAuthStore((s) => s.setAuth);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const { register, handleSubmit, formState: { errors } } = useForm<LoginFormData>({
    resolver: zodResolver(loginSchema),
  });

  async function onSubmit(data: LoginFormData) {
    setError('');
    setLoading(true);
    try {
      const res = await api.post<LoginResponse>('/auth/login', data);
      setAuth({
        token: res.data.access_token,
        userId: res.data.user_id,
        username: res.data.username ?? data.username,
        role: res.data.role,
      });
      router.replace('/dashboard');
    } catch {
      setError('ชื่อผู้ใช้หรือรหัสผ่านไม่ถูกต้อง');
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-gray-50 px-4">
      <div className="w-full max-w-sm">
        <div className="mb-8 text-center">
          <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-blue-600">
            <KeyRound className="h-7 w-7 text-white" />
          </div>
          <h1 className="text-2xl font-bold text-gray-900">Chat Backoffice</h1>
          <p className="mt-1 text-sm text-gray-500">เข้าสู่ระบบเพื่อจัดการข้อมูล</p>
        </div>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4 rounded-xl border border-gray-200 bg-white p-6 shadow-sm">
          {error && (
            <div className="rounded-lg bg-red-50 px-4 py-3 text-sm text-red-600">{error}</div>
          )}

          <Input
            label="Username"
            placeholder="กรอก username"
            autoComplete="username"
            error={errors.username?.message}
            {...register('username')}
          />

          <Input
            label="Password"
            type="password"
            placeholder="กรอกรหัสผ่าน"
            autoComplete="current-password"
            error={errors.password?.message}
            {...register('password')}
          />

          <Button type="submit" className="w-full" loading={loading}>
            เข้าสู่ระบบ
          </Button>
        </form>
      </div>
    </div>
  );
}
