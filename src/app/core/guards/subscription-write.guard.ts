import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { MessageService } from 'primeng/api';
import { AuthService } from '../../shared/services/auth.service';

/** Impide entrar a pantallas de acción cuando la suscripción está vencida. */
export const subscriptionWriteGuard: CanActivateFn = () => {
  const authService = inject(AuthService);
  const router = inject(Router);
  const messageService = inject(MessageService);

  const subscription = authService.currentUser()?.organizacion?.suscripcion;
  if (subscription?.acceso === 'SOLO_LECTURA') {
    messageService.add({
      severity: 'warn',
      summary: 'Suscripción vencida',
      detail: 'No puedes realizar esta operación hasta regularizar el pago.'
    });
    return router.createUrlTree(['/dashboard']);
  }

  return true;
};
