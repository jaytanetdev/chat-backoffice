import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import api from '@/lib/axios';
import type { Platform, PlatformType } from '@/types/api';

export function usePlatforms(shopId?: string | null) {
  return useQuery<Platform[]>({
    queryKey: ['platforms', shopId ?? 'all'],
    queryFn: async () => {
      const params = shopId ? { shopId } : {};
      return (await api.get('/platforms', { params })).data;
    },
  });
}

export function useCreatePlatform() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (data: {
      platform_type: PlatformType;
      external_account_id: string;
      platform_name?: string;
      shop_id: string;
      is_active?: boolean;
    }) => (await api.post('/platforms', data)).data,
    onSuccess: () => qc.invalidateQueries({ queryKey: ['platforms'] }),
  });
}

export function useUpdatePlatform() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async ({
      id,
      ...data
    }: {
      id: string;
      platform_type?: PlatformType;
      external_account_id?: string;
      platform_name?: string;
      shop_id?: string;
      is_active?: boolean;
    }) => (await api.patch(`/platforms/${id}`, data)).data,
    onSuccess: () => qc.invalidateQueries({ queryKey: ['platforms'] }),
  });
}

export function useDeletePlatform() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (id: string) => (await api.delete(`/platforms/${id}`)).data,
    onSuccess: () => qc.invalidateQueries({ queryKey: ['platforms'] }),
  });
}
