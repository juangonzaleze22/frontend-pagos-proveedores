import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, RouterOutlet } from '@angular/router';
import { AppSidebar } from '../app-sidebar/app-sidebar';
import { MobileBottomNav } from '../mobile-bottom-nav/mobile-bottom-nav';
import { ToastModule } from 'primeng/toast';
import { DialogModule } from 'primeng/dialog';
import { ButtonModule } from 'primeng/button';
import { AuthService } from '../../../services/auth.service';

@Component({
  selector: 'app-main-layout',
  standalone: true,
  imports: [
    CommonModule,
    RouterOutlet,
    AppSidebar,
    MobileBottomNav,
    ToastModule,
    DialogModule,
    ButtonModule
  ],
  templateUrl: './main-layout.html',
  styleUrl: './main-layout.scss'
})
export class MainLayout implements OnInit {
  private authService = inject(AuthService);
  private router = inject(Router);

  reminderVisible = false;
  readOnly = false;
  reminderTitle = 'Estado de suscripción';
  reminderMessage = '';

  ngOnInit(): void {
    const user = this.authService.currentUser();
    const subscription = user?.organizacion?.suscripcion;
    if (!subscription) return;

    this.readOnly = subscription.acceso === 'SOLO_LECTURA';

    const shouldRemind =
      this.authService.hasRole('ADMINISTRADOR') &&
      ['POR_VENCER', 'EN_GRACIA', 'VENCIDA', 'PENDIENTE_VALIDACION'].includes(
        subscription.estadoSemaforo
      );

    if (!shouldRemind) return;

    const key = `subReminderShown_${user?.organizacion?.id || 'org'}`;
    if (sessionStorage.getItem(key) === 'true') return;
    sessionStorage.setItem(key, 'true');

    const fecha = subscription.fechaProximoPago
      ? new Date(subscription.fechaProximoPago).toLocaleDateString('es-VE')
      : 'sin configurar';

    if (subscription.estadoSemaforo === 'PENDIENTE_VALIDACION') {
      this.reminderTitle = 'Comprobante en revisión';
      this.reminderMessage =
        'Tu comprobante de pago está pendiente de validación. Mientras tanto, la organización mantiene acceso completo.';
    } else if (subscription.estadoSemaforo === 'VENCIDA') {
      this.reminderTitle = 'Suscripción vencida';
      this.reminderMessage = `La suscripción venció el ${fecha}. La organización está en modo solo lectura. Sube un comprobante para regularizar el servicio.`;
    } else if (subscription.estadoSemaforo === 'EN_GRACIA') {
      this.reminderTitle = 'Suscripción en período de gracia';
      this.reminderMessage = `La fecha de pago era el ${fecha}. Aún tienes días de gracia, pero evita la suspensión del servicio.`;
    } else {
      this.reminderTitle = 'Suscripción próxima a vencer';
      this.reminderMessage = `El próximo pago de la suscripción es el ${fecha}.`;
    }

    this.reminderVisible = true;
  }

  goToSubscription(): void {
    this.reminderVisible = false;
    this.router.navigate(['/settings/subscription']);
  }
}
