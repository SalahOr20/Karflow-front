import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { TokenService } from '../services/token.service';

export const roleGuard = (...allowedRoles: string[]): CanActivateFn => {
  return () => {
    const tokenService = inject(TokenService);
    const router = inject(Router);

    const hasRole = allowedRoles.some(role => tokenService.hasRole(role));
    if (hasRole) {
      return true;
    }

    router.navigate(['/backoffice/dashboard']);
    return false;
  };
};
