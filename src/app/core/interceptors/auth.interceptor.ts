import { HttpInterceptorFn, HttpErrorResponse } from '@angular/common/http';
import { inject } from '@angular/core';
import { catchError, switchMap, throwError } from 'rxjs';
import { TokenService } from '../services/token.service';
import { AuthService } from '../services/auth.service';

export const authInterceptor: HttpInterceptorFn = (req, next) => {
  const tokenService = inject(TokenService);
  const authService = inject(AuthService);

  // Always send cookies (HttpOnly tokens) + withCredentials
  let authReq = req.clone({ withCredentials: true });

  // Also send Bearer header as fallback (for localStorage tokens during migration)
  const token = tokenService.getAccessToken();
  if (token && !req.url.includes('/auth/login') && !req.url.includes('/auth/register')) {
    authReq = authReq.clone({
      setHeaders: { Authorization: `Bearer ${token}` }
    });
  }

  return next(authReq).pipe(
    catchError((error: HttpErrorResponse) => {
      if (error.status === 401 && !req.url.includes('/auth/')) {
        return authService.refreshToken().pipe(
          switchMap(() => {
            const newToken = tokenService.getAccessToken();
            const retryReq = req.clone({
              withCredentials: true,
              setHeaders: newToken ? { Authorization: `Bearer ${newToken}` } : {}
            });
            return next(retryReq);
          }),
          catchError(() => {
            authService.logout();
            return throwError(() => error);
          })
        );
      }
      return throwError(() => error);
    })
  );
};
