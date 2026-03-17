import { Injectable, signal, computed } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Router } from '@angular/router';
import { Observable, tap } from 'rxjs';
import { ApiResponse, AuthResponse, LoginRequest, RegisterRequest } from '../models';
import { TokenService } from './token.service';
import { environment } from '../../../environments/environment';

@Injectable({ providedIn: 'root' })
export class AuthService {

  private readonly apiUrl = `${environment.apiUrl}/auth`;
  private _currentUser = signal<Partial<AuthResponse> | null>(null);

  currentUser = this._currentUser.asReadonly();
  isLoggedIn = computed(() => !!this._currentUser());
  username = computed(() => this._currentUser()?.username ?? '');
  roles = computed(() => this._currentUser()?.roles ?? []);

  constructor(
    private http: HttpClient,
    private tokenService: TokenService,
    private router: Router
  ) {
    // Restore user from localStorage on init
    const user = this.tokenService.getUser();
    if (user) {
      this._currentUser.set(user);
    }
  }

  login(request: LoginRequest): Observable<ApiResponse<AuthResponse>> {
    return this.http.post<ApiResponse<AuthResponse>>(`${this.apiUrl}/login`, request).pipe(
      tap(res => {
        if (res.success && res.data) {
          this.tokenService.saveTokens(res.data);
          this._currentUser.set(res.data);
        }
      })
    );
  }

  register(request: RegisterRequest): Observable<ApiResponse<AuthResponse>> {
    return this.http.post<ApiResponse<AuthResponse>>(`${this.apiUrl}/register`, request).pipe(
      tap(res => {
        if (res.success && res.data) {
          this.tokenService.saveTokens(res.data);
          this._currentUser.set(res.data);
        }
      })
    );
  }

  refreshToken(): Observable<ApiResponse<AuthResponse>> {
    const refreshToken = this.tokenService.getRefreshToken();
    return this.http.post<ApiResponse<AuthResponse>>(`${this.apiUrl}/refresh`, { refreshToken }).pipe(
      tap(res => {
        if (res.success && res.data) {
          this.tokenService.saveTokens(res.data);
          this._currentUser.set(res.data);
        }
      })
    );
  }

  logout(): void {
    this.tokenService.clear();
    this._currentUser.set(null);
    this.router.navigate(['/login']);
  }

  hasPermission(permission: string): boolean {
    return this.tokenService.hasPermission(permission);
  }
}
