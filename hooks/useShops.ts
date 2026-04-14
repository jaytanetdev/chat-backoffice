import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import api from '@/lib/axios';
import type { Shop } from '@/types/api';

export function useShops() {
  return useQuery<Shop[]>({
    queryKey: ['shops'],
    queryFn: async () => (await api.get('/shops')).data,
  });
}

export function useShop(id: string | null) {
  return useQuery<Shop>({
    queryKey: ['shops', id],
    queryFn: async () => (await api.get(`/shops/${id}`)).data,
    enabled: !!id,
  });
}

export function useCreateShop() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (data: { shop_name: string; is_active?: boolean }) =>
      (await api.post('/shops', data)).data,
    onSuccess: () => qc.invalidateQueries({ queryKey: ['shops'] }),
  });
}

export function useUpdateShop() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async ({ id, ...data }: { id: string; shop_name?: string; is_active?: boolean }) =>
      (await api.patch(`/shops/${id}`, data)).data,
    onSuccess: () => qc.invalidateQueries({ queryKey: ['shops'] }),
  });
}

export function useDeleteShop() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (id: string) => (await api.delete(`/shops/${id}`)).data,
    onSuccess: () => qc.invalidateQueries({ queryKey: ['shops'] }),
  });
}
