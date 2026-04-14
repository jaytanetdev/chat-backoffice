import { z } from 'zod';
import { PlatformType } from '@/types/api';

export const platformSchema = z.object({
  platform_type: z.nativeEnum(PlatformType, { error: 'กรุณาเลือกประเภท Platform' }),
  external_account_id: z.string().min(1, 'กรุณากรอก External Account ID').max(255),
  platform_name: z.string().max(255).optional().or(z.literal('')),
  shop_id: z.string().min(1, 'กรุณาเลือก Shop'),
  is_active: z.boolean(),
});

export type PlatformFormData = z.infer<typeof platformSchema>;
