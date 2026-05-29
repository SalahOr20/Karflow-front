import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { ApiService } from '../services/api.service';
import { TokenService } from '../services/token.service';
import { catchError, map, of } from 'rxjs';

interface SubscriptionStatus {
  plan: string;
  status: string;
}

const ACTIVE_STATUSES = ['TRIAL', 'ACTIVE'];
let cachedStatus: SubscriptionStatus | null = null;
let cacheTime = 0;
const CACHE_TTL_MS = 60_000;

export const subscriptionGuard: CanActivateFn = () => {
  const api = inject(ApiService);
  const router = inject(Router);
  const tokenService = inject(TokenService);

  if (!tokenService.isLoggedIn()) {
    return router.createUrlTree(['/login']);
  }

  const now = Date.now();
  if (cachedStatus && now - cacheTime < CACHE_TTL_MS) {
    if (ACTIVE_STATUSES.includes(cachedStatus.status)) return true;
    return router.createUrlTree(['/backoffice/subscription']);
  }

  return api.get<SubscriptionStatus>('/subscription/current').pipe(
    map(sub => {
      cachedStatus = sub;
      cacheTime = Date.now();
      if (ACTIVE_STATUSES.includes(sub.status)) return true;
      return router.createUrlTree(['/backoffice/subscription']);
    }),
    catchError(() => of(true))
  );
};
