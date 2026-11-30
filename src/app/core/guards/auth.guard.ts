import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { AuthService } from '../../shared/services/auth.service';

export const authGuard: CanActivateFn = (_route, state) => {
  const authService = inject(AuthService);
  const router = inject(Router);

  // La sesión real vive en una cookie httpOnly; aquí solo comprobamos el
  // usuario restaurado en memoria/localStorage.
  const user = authService.currentUser();

  if (user) {
    if (user.mustChangePassword && !state.url.startsWith('/change-password')) {
      return router.createUrlTree(['/change-password']);
    }
    return true;
  }

  return router.createUrlTree(['/login']);
};
