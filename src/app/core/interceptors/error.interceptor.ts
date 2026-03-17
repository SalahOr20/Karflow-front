import { HttpInterceptorFn, HttpErrorResponse } from '@angular/common/http';
import { catchError, throwError } from 'rxjs';

export const errorInterceptor: HttpInterceptorFn = (req, next) => {
  return next(req).pipe(
    catchError((error: HttpErrorResponse) => {
      let message = 'Une erreur est survenue';

      if (error.error?.message) {
        message = error.error.message;
      } else if (error.status === 0) {
        message = 'Impossible de contacter le serveur';
      } else if (error.status === 403) {
        message = 'Accès non autorisé';
      } else if (error.status === 404) {
        message = 'Ressource introuvable';
      }

      console.error(`[HTTP ${error.status}] ${req.method} ${req.url}: ${message}`);
      return throwError(() => ({ ...error, userMessage: message }));
    })
  );
};
