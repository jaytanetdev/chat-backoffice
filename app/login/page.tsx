"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { loginSchema, type LoginFormData } from "@/schemas/login.schema";
import { useAuthStore } from "@/stores/auth.store";
import api from "@/lib/axios";
import type { LoginResponse } from "@/types/api";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { MessageSquare, AlertCircle, ArrowRight } from "lucide-react";

export default function LoginPage() {
  const router = useRouter();
  const setAuth = useAuthStore((s) => s.setAuth);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<LoginFormData>({
    resolver: zodResolver(loginSchema),
  });

  async function onSubmit(data: LoginFormData) {
    setError("");
    setLoading(true);
    try {
      const res = await api.post<LoginResponse>("/auth/login", data);
      setAuth({
        token: res.data.access_token,
        refreshToken: res.data.refresh_token,
        userId: res.data.user_id,
        username: res.data.username ?? data.username,
        role: res.data.role,
      });
      router.replace("/dashboard");
    } catch {
      setError("ชื่อผู้ใช้หรือรหัสผ่านไม่ถูกต้อง");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="relative flex min-h-screen items-center justify-center overflow-hidden">
      <div className="absolute inset-0 bg-gradient-to-br from-orange-600 via-orange-500 to-amber-500" />
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_30%_20%,rgba(255,255,255,0.15),transparent_50%)]" />
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_70%_80%,rgba(0,0,0,0.1),transparent_50%)]" />

      <div className="absolute top-0 left-0 size-96 -translate-x-1/2 -translate-y-1/2 rounded-full bg-orange-400/30 blur-3xl" />
      <div className="absolute bottom-0 right-0 size-96 translate-x-1/3 translate-y-1/3 rounded-full bg-amber-300/30 blur-3xl" />

      <div className="relative z-10 w-full max-w-[420px] px-6">
        <div className="mb-8 text-center">
          <div className="mx-auto mb-5 flex size-16 items-center justify-center rounded-2xl bg-white/20 backdrop-blur-sm shadow-lg shadow-black/10 ring-1 ring-white/30">
            <MessageSquare className="size-8 text-white" />
          </div>
          <h1 className="text-3xl font-bold text-white drop-shadow-sm">
            Chat Backoffice
          </h1>
          <p className="mt-2 text-sm text-white/70">ระบบจัดการแชทหลายแพลตฟอร์ม</p>
        </div>

        <div className="glass-card rounded-3xl p-8 shadow-2xl shadow-black/10">
          <div className="mb-6">
            <h2 className="text-xl font-bold text-gray-900">เข้าสู่ระบบ</h2>
            <p className="mt-1 text-sm text-gray-500">กรอกข้อมูลบัญชีผู้ดูแลระบบ</p>
          </div>

          <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
            {error && (
              <div className="flex items-center gap-2 rounded-xl bg-red-50 px-4 py-3 text-sm font-medium text-red-600 ring-1 ring-red-100">
                <AlertCircle className="size-4 shrink-0" />
                {error}
              </div>
            )}

            <div className="space-y-2">
              <Label htmlFor="username" className="text-gray-700">Username</Label>
              <Input
                id="username"
                placeholder="กรอก username"
                autoComplete="username"
                aria-invalid={!!errors.username}
                {...register("username")}
              />
              {errors.username && (
                <p className="text-xs font-medium text-red-500">{errors.username.message}</p>
              )}
            </div>

            <div className="space-y-2">
              <Label htmlFor="password" className="text-gray-700">Password</Label>
              <Input
                id="password"
                type="password"
                placeholder="กรอกรหัสผ่าน"
                autoComplete="current-password"
                aria-invalid={!!errors.password}
                {...register("password")}
              />
              {errors.password && (
                <p className="text-xs font-medium text-red-500">{errors.password.message}</p>
              )}
            </div>

            <Button type="submit" className="w-full h-11 text-[15px]" loading={loading}>
              เข้าสู่ระบบ
              {!loading && <ArrowRight className="size-4" />}
            </Button>
          </form>
        </div>

        <p className="mt-6 text-center text-xs text-white/40">
          &copy; 2026 Chat Backoffice. All rights reserved.
        </p>
      </div>
    </div>
  );
}
