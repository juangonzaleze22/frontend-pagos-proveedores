import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { AuthService } from '../../shared/services/auth.service';

/** Permite el panel de plataforma solo al rol SUPERADMIN. */
export const superadminGuard: CanActivateFn = () => {
  const authService = inject(AuthService);
  const router = inject(Router);

  if (!authService.isSuperadmin()) {
    return router.createUrlTree(['/dashboard']);
  }

  return true;
};
