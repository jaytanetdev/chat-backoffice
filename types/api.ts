export enum PlatformType {
  LINE = "LINE",
  FACEBOOK = "FACEBOOK",
  INSTAGRAM = "INSTAGRAM",
  SHOPEE = "SHOPEE",
  LAZADA = "LAZADA",
  TIKTOK = "TIKTOK",
}

export enum UserRole {
  USER = "USER",
  ADMIN = "ADMIN",
}

export interface Shop {
  shop_id: string;
  shop_name: string;
  is_active: boolean;
  create_at: string;
}

export interface Platform {
  platforms_id: string;
  platform_type: PlatformType;
  external_account_id: string | null;
  platform_name: string | null;
  shop_id: string;
  is_active: boolean;
  shop?: Shop;
}

export interface Credential {
  credential_id: string;
  platforms_id: string;
  api_key: string | null;
  access_token: string | null;
  secret: string | null;
  verify_token: string | null;
  refresh_token: string | null;
  expires_at: string | null;
  create_at: string;
  update_at: string;
  platform?: Platform;
}

export interface User {
  user_id: string;
  role: UserRole;
  username: string | null;
  create_at: string;
}

export interface UserPlatform {
  user_platform_id: string;
  user_id: string;
  platforms_id: string;
  user?: User;
  platform?: Platform;
}

export interface LoginResponse {
  access_token: string;
  refresh_token: string;
  user_id: string;
  role: string;
  username: string | null;
}
