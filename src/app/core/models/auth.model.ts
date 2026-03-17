export interface LoginRequest {
  email: string;
  password: string;
}

export interface RegisterRequest {
  username: string;
  email: string;
  password: string;
  phone?: string;
  organisationName: string;
}

export interface AuthResponse {
  accessToken: string;
  refreshToken: string;
  userId: string;
  username: string;
  email: string;
  organisationId: string;
  roles: string[];
  permissions: string[];
}

export interface UserResponse {
  id: string;
  username: string;
  email: string;
  phone?: string;
  photoUrl?: string;
  enabled: boolean;
  organisationId: string;
  roles: string[];
  createdAt: string;
}
