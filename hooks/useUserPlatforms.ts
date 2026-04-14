import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import api from '@/lib/axios';
import type { UserPlatform } from '@/types/api';

export function useUserPlatforms(filters?: { userId?: string; platformId?: string }) {
  return useQuery<UserPlatform[]>({
    queryKey: ['user-platforms', filters?.userId, filters?.platformId],
    queryFn: async () => {
      const params: Record<string, string> = {};
      if (filters?.userId) params.userId = filters.userId;
      if (filters?.platformId) params.platformId = filters.platformId;
      return (await api.get('/user-platforms', { params })).data;
    },
  });
}

export function useAssignUserPlatform() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (data: { user_id: string; platforms_id: string }) =>
      (await api.post('/user-platforms', data)).data,
    onSuccess: () => qc.invalidateQueries({ queryKey: ['user-platforms'] }),
  });
}

export function useUnassignUserPlatform() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async ({ userId, platformId }: { userId: string; platformId: string }) =>
      (await api.delete(`/user-platforms/${userId}/${platformId}`)).data,
    onSuccess: () => qc.invalidateQueries({ queryKey: ['user-platforms'] }),
  });
}
