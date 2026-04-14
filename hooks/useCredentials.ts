import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import api from '@/lib/axios';
import type { Credential } from '@/types/api';

export function useCredentials(platformId?: string | null) {
  return useQuery<Credential[]>({
    queryKey: ['credentials', platformId ?? 'all'],
    queryFn: async () => {
      const params = platformId ? { platformId } : {};
      return (await api.get('/credentials', { params })).data;
    },
  });
}

export function useCreateCredential() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (data: {
      platforms_id: string;
      api_key?: string;
      access_token?: string;
      secret?: string;
      verify_token?: string;
      refresh_token?: string;
      expires_at?: string;
    }) => (await api.post('/credentials', data)).data,
    onSuccess: () => qc.invalidateQueries({ queryKey: ['credentials'] }),
  });
}

export function useUpdateCredential() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async ({
      id,
      ...data
    }: {
      id: string;
      platforms_id?: string;
      api_key?: string;
      access_token?: string;
      secret?: string;
      verify_token?: string;
      refresh_token?: string;
      expires_at?: string;
    }) => (await api.patch(`/credentials/${id}`, data)).data,
    onSuccess: () => qc.invalidateQueries({ queryKey: ['credentials'] }),
  });
}

export function useDeleteCredential() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (id: string) => (await api.delete(`/credentials/${id}`)).data,
    onSuccess: () => qc.invalidateQueries({ queryKey: ['credentials'] }),
  });
}
