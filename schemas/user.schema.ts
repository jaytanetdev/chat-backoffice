import { z } from 'zod';
import { UserRole } from '@/types/api';

export const createUserSchema = z.object({
  username: z.string().min(1, 'กรุณากรอก Username').max(255),
  password: z.string().min(6, 'รหัสผ่านอย่างน้อย 6 ตัวอักษร'),
  role: z.nativeEnum(UserRole),
});

export const editUserSchema = z.object({
  username: z.string().min(1, 'กรุณากรอก Username').max(255),
  role: z.nativeEnum(UserRole),
});

export const resetPasswordSchema = z.object({
  password: z.string().min(6, 'รหัสผ่านอย่างน้อย 6 ตัวอักษร'),
});

export type CreateUserFormData = z.infer<typeof createUserSchema>;
export type EditUserFormData = z.infer<typeof editUserSchema>;
export type ResetPasswordFormData = z.infer<typeof resetPasswordSchema>;
