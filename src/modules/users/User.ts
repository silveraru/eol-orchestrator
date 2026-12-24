export interface User {
  user_id: number;
  full_name: string;
  email: string;
  employee_code: string | null;
  mobile_number: string | null;
  is_active: boolean;
  roles: string[];
}

export interface CreateUserPayload {
  full_name: string;
  email: string;
  password: string;
  employee_code?: string | null;
  mobile_number?: string | null;
  role_ids: number[];
}

export interface UpdateUserPayload {
  full_name?: string;
  email?: string;
  employee_code?: string | null;
  mobile_number?: string | null;
  is_active?: boolean;
}
