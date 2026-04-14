import { z } from 'zod';

export const credentialSchema = z.object({
  platforms_id: z.string().min(1, 'กรุณาเลือก Platform'),
  api_key: z.string().optional().or(z.literal('')),
  access_token: z.string().optional().or(z.literal('')),
  secret: z.string().optional().or(z.literal('')),
  verify_token: z.string().optional().or(z.literal('')),
  refresh_token: z.string().optional().or(z.literal('')),
  expires_at: z.string().optional().or(z.literal('')),
});

export type CredentialFormData = z.infer<typeof credentialSchema>;
