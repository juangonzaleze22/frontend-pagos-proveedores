import { HttpInterceptorFn, HttpErrorResponse } from '@angular/common/http';
import { inject } from '@angular/core';
import { Router } from '@angular/router';
import { MessageService } from 'primeng/api';
import { catchError, throwError } from 'rxjs';

const CSRF_STORAGE_KEY = 'csrfToken';
const MUTATING_METHODS = new Set(['POST', 'PUT', 'PATCH', 'DELETE']);

function clearSessionStorage() {
  localStorage.removeItem('user');
  localStorage.removeItem(CSRF_STORAGE_KEY);
}

export const authInterceptor: HttpInterceptorFn = (req, next) => {
  const router = inject(Router);
  const messageService = inject(MessageService);

  // La sesión viaja en cookie httpOnly: hay que enviar credenciales siempre.
  const csrfToken = localStorage.getItem(CSRF_STORAGE_KEY);
  const isLogin = req.url.includes('/auth/login');
  const needsCsrf = MUTATING_METHODS.has(req.method.toUpperCase()) && !isLogin;

  const headers: Record<string, string> = {};
  if (needsCsrf && csrfToken) {
    headers['X-CSRF-Token'] = csrfToken;
  }

  req = req.clone({
    withCredentials: true,
    setHeaders: headers
  });

  return next(req).pipe(
    catchError((error: HttpErrorResponse) => {
      if (error.status === 401) {
        messageService.add({
          severity: 'warn',
          summary: 'Sesión expirada',
          detail: 'Su sesión ha expirado. Por favor, inicie sesión nuevamente.'
        });
        clearSessionStorage();
        router.navigate(['/login']);
      } else if (error.status === 403) {
        const code = (error.error as any)?.code;
        if (code === 'ORGANIZATION_SUSPENDED' || code === 'ORGANIZATION_REQUIRED') {
          messageService.add({
            severity: 'error',
            summary: 'Acceso no disponible',
            detail:
              (error.error as any)?.message ||
              'La organización no está disponible. Contacta al administrador de la plataforma.'
          });
          clearSessionStorage();
          router.navigate(['/login']);
        } else if (code === 'SUBSCRIPTION_READ_ONLY') {
          messageService.add({
            severity: 'warn',
            summary: 'Suscripción vencida',
            detail:
              (error.error as any)?.message ||
              'No puedes realizar cambios hasta regularizar el pago de la suscripción.'
          });
        } else if (code === 'CSRF_INVALID') {
          messageService.add({
            severity: 'warn',
            summary: 'Sesión desactualizada',
            detail: 'Recarga la página e inténtalo de nuevo.'
          });
        }
      }

      return throwError(() => error);
    })
  );
};
