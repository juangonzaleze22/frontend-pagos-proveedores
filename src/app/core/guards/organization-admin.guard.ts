import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { AuthService } from '../../shared/services/auth.service';

/** Permite la gestión de usuarios solo al ADMINISTRADOR de la organización. */
export const organizationAdminGuard: CanActivateFn = () => {
  const authService = inject(AuthService);
  const router = inject(Router);

  if (!authService.hasRole('ADMINISTRADOR')) {
    return router.createUrlTree(['/dashboard']);
  }

  return true;
};
