import { PlatformType } from '@/types/api';

export const PLATFORM_COLORS: Record<PlatformType, { bg: string; text: string; badge: string }> = {
  [PlatformType.LINE]: { bg: 'bg-green-100', text: 'text-green-700', badge: 'bg-green-100 text-green-700' },
  [PlatformType.FACEBOOK]: { bg: 'bg-blue-100', text: 'text-blue-700', badge: 'bg-blue-100 text-blue-700' },
  [PlatformType.INSTAGRAM]: { bg: 'bg-pink-100', text: 'text-pink-700', badge: 'bg-pink-100 text-pink-700' },
  [PlatformType.SHOPEE]: { bg: 'bg-orange-100', text: 'text-orange-700', badge: 'bg-orange-100 text-orange-700' },
  [PlatformType.LAZADA]: { bg: 'bg-purple-100', text: 'text-purple-700', badge: 'bg-purple-100 text-purple-700' },
  [PlatformType.TIKTOK]: { bg: 'bg-gray-100', text: 'text-gray-700', badge: 'bg-gray-900 text-white' },
};

export function getPlatformBadgeClass(type: PlatformType): string {
  return PLATFORM_COLORS[type]?.badge ?? 'bg-gray-100 text-gray-700';
}
