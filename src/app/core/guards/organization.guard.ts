import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { AuthService } from '../../shared/services/auth.service';

/**
 * Bloquea el SUPERADMIN en rutas operativas y valida que el usuario tenga
 * una organización activa.
 */
export const organizationGuard: CanActivateFn = () => {
  const authService = inject(AuthService);
  const router = inject(Router);
  const user = authService.currentUser();

  if (!user) {
    return router.createUrlTree(['/login']);
  }

  if (authService.isSuperadmin()) {
    return router.createUrlTree(['/platform/organizations']);
  }

  if (!user.organizacionId) {
    authService.logout();
    return router.createUrlTree(['/login']);
  }

  if (user.organizacion?.estado && user.organizacion.estado !== 'ACTIVA') {
    authService.logout();
    return router.createUrlTree(['/login']);
  }

  return true;
};
