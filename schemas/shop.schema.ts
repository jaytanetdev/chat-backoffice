import { z } from 'zod';

export const shopSchema = z.object({
  shop_name: z.string().min(1, 'กรุณากรอกชื่อร้าน').max(255),
  is_active: z.boolean(),
});

export type ShopFormData = z.infer<typeof shopSchema>;
