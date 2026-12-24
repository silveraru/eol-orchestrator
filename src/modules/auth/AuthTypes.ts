export interface LoginPayload {
  email: string;
  password: string;
}

export interface LoginResponse {
  token: string;
  expires_in: number;
  user: {
    user_id: number;
    full_name: string;
    email: string;
    roles: string[];
  };
}

export interface AuthUser {
  user_id: number;
  full_name: string;
  email: string;
  is_active: boolean;
  password_hash: string;
  roles: string[];
}
