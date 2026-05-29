import { HttpInterceptorFn, HttpErrorResponse } from '@angular/common/http';
import { inject } from '@angular/core';
import { Router } from '@angular/router';
import { catchError, throwError } from 'rxjs';

export const errorInterceptor: HttpInterceptorFn = (req, next) => {
  const router = inject(Router);

  return next(req).pipe(
    catchError((error: HttpErrorResponse) => {
      let message = 'Une erreur est survenue';

      // Handle subscription-required redirect
      if (error.error?.code === 'SUBSCRIPTION_REQUIRED') {
        router.navigate(['/backoffice/subscription']);
        message = 'Abonnement requis pour accéder à cette fonctionnalité';
      } else if (error.error?.message) {
        message = error.error.message;
      } else if (error.status === 0) {
        message = 'Impossible de contacter le serveur';
      } else if (error.status === 403) {
        message = 'Accès non autorisé';
      } else if (error.status === 404) {
        message = 'Ressource introuvable';
      } else if (error.status === 429) {
        const retryAfter = error.headers?.get('Retry-After') ?? '60';
        message = `Trop de tentatives. Réessayez dans ${retryAfter} secondes.`;
      }

      console.error(`[HTTP ${error.status}] ${req.method} ${req.url}: ${message}`);
      return throwError(() => ({ ...error, userMessage: message }));
    })
  );
};
