import { Injectable } from '@angular/core';
import { AuthResponse } from '../models';

const ACCESS_TOKEN_KEY = 'kf_access_token';
const REFRESH_TOKEN_KEY = 'kf_refresh_token';
const USER_KEY = 'kf_user';

@Injectable({ providedIn: 'root' })
export class TokenService {

  saveTokens(auth: AuthResponse): void {
    localStorage.setItem(ACCESS_TOKEN_KEY, auth.accessToken);
    localStorage.setItem(REFRESH_TOKEN_KEY, auth.refreshToken);
    localStorage.setItem(USER_KEY, JSON.stringify({
      userId: auth.userId,
      username: auth.username,
      email: auth.email,
      organisationId: auth.organisationId,
      roles: auth.roles,
      permissions: auth.permissions
    }));
  }

  getAccessToken(): string | null {
    return localStorage.getItem(ACCESS_TOKEN_KEY);
  }

  getRefreshToken(): string | null {
    return localStorage.getItem(REFRESH_TOKEN_KEY);
  }

  getUser(): Partial<AuthResponse> | null {
    const raw = localStorage.getItem(USER_KEY);
    return raw ? JSON.parse(raw) : null;
  }

  isLoggedIn(): boolean {
    return !!this.getAccessToken();
  }

  hasRole(role: string): boolean {
    const user = this.getUser();
    return user?.roles?.includes(role) ?? false;
  }

  hasPermission(permission: string): boolean {
    const user = this.getUser();
    return user?.permissions?.includes(permission) ?? false;
  }

  clear(): void {
    localStorage.removeItem(ACCESS_TOKEN_KEY);
    localStorage.removeItem(REFRESH_TOKEN_KEY);
    localStorage.removeItem(USER_KEY);
  }
}
