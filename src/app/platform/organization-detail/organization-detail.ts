import { Component, OnInit, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router, RouterModule } from '@angular/router';
import { MessageService } from 'primeng/api';
import { TableModule } from 'primeng/table';
import { ButtonModule } from 'primeng/button';
import { DialogModule } from 'primeng/dialog';
import { InputTextModule } from 'primeng/inputtext';
import { SelectModule } from 'primeng/select';
import { TextareaModule } from 'primeng/textarea';
import { TagModule } from 'primeng/tag';
import { ToastModule } from 'primeng/toast';
import { TooltipModule } from 'primeng/tooltip';
import { OrganizationService } from '../../shared/services/organization.service';
import { SubscriptionService } from '../../shared/services/subscription.service';
import { LazyImage } from '../../shared/components/ui/lazy-image/lazy-image';
import { OnboardingCredentials, OrganizationDetail as OrgDetail } from '../../shared/models/organization.model';
import {
  OrganizationSubscriptionData,
  SubscriptionPayment
} from '../../shared/models/subscription.model';

@Component({
  selector: 'app-organization-detail',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    RouterModule,
    TableModule,
    ButtonModule,
    DialogModule,
    InputTextModule,
    SelectModule,
    TextareaModule,
    TagModule,
    ToastModule,
    TooltipModule,
    LazyImage
  ],
  providers: [MessageService],
  templateUrl: './organization-detail.html',
  styleUrl: './organization-detail.scss'
})
export class OrganizationDetail implements OnInit {
  private route = inject(ActivatedRoute);
  private router = inject(Router);
  private organizationService = inject(OrganizationService);
  private messageService = inject(MessageService);
  private subscriptionService = inject(SubscriptionService);

  organization = signal<OrgDetail | null>(null);
  loading = signal(false);
  credentials = signal<OnboardingCredentials | null>(null);
  credentialsVisible = false;

  subscriptionData = signal<OrganizationSubscriptionData | null>(null);
  subscriptionLoading = signal(false);
  editSubscriptionVisible = false;
  subscriptionForm: any = {};
  temporaryUserPassword = signal<{ user: any; password: string } | null>(null);
  userPasswordVisible = false;

  selectedPayment = signal<SubscriptionPayment | null>(null);
  reviewVisible = false;
  rejectVisible = false;
  reviewAction = signal<'approve' | 'reject' | null>(null);
  rejectReason = '';
  rejectComment = '';
  readonly rejectReasons = [
    { label: 'Monto incompleto o incorrecto', value: 'Monto incompleto o incorrecto' },
    { label: 'Cuenta o método de pago incorrecto', value: 'Cuenta o método de pago incorrecto' },
    { label: 'Pago no realizado', value: 'Pago no realizado' },
    { label: 'Comprobante ilegible o inválido', value: 'Comprobante ilegible o inválido' },
    { label: 'Referencia duplicada', value: 'Referencia duplicada' },
    { label: 'Otro (detallar en el comentario)', value: 'Otro' }
  ];

  ngOnInit(): void {
    const id = Number(this.route.snapshot.paramMap.get('id'));
    if (!id) {
      this.router.navigate(['/platform/organizations']);
      return;
    }
    this.load(id);
  }

  load(id: number): void {
    this.loading.set(true);
    this.loadSubscription(id);
    this.organizationService.getById(id).subscribe({
      next: (response) => {
        this.loading.set(false);
        if (response.data) this.organization.set(response.data);
      },
      error: (error) => {
        this.loading.set(false);
        this.messageService.add({
          severity: 'error',
          summary: 'Error',
          detail: error?.message || 'No se pudo cargar la organización'
        });
      }
    });
  }

  private loadSubscription(id: number): void {
    this.subscriptionLoading.set(true);
    this.subscriptionService.getOrganizationSubscriptionForAdmin(id).subscribe({
      next: (response) => {
        this.subscriptionLoading.set(false);
        if (response.data) {
          this.subscriptionData.set(response.data);
          this.subscriptionForm = {
            monto: response.data.suscripcion?.monto ?? response.data.resumen.monto ?? 0,
            fechaProximoPago: (response.data.suscripcion?.fechaProximoPago || '').slice(0, 10),
            diasGracia: response.data.suscripcion?.diasGracia ?? 3,
            diasAviso: response.data.suscripcion?.diasAviso ?? 7
          };
        }
      },
      error: () => this.subscriptionLoading.set(false)
    });
  }

  openEditSubscription(): void {
    const data = this.subscriptionData();
    this.subscriptionForm = {
      monto: data?.suscripcion?.monto ?? data?.resumen.monto ?? 0,
      fechaProximoPago: (data?.suscripcion?.fechaProximoPago || '').slice(0, 10),
      diasGracia: data?.suscripcion?.diasGracia ?? 3,
      diasAviso: data?.suscripcion?.diasAviso ?? 7
    };
    this.editSubscriptionVisible = true;
  }

  saveSubscription(): void {
    const org = this.organization();
    if (!org) return;
    if (!this.subscriptionForm.fechaProximoPago) {
      this.messageService.add({
        severity: 'warn',
        summary: 'Datos incompletos',
        detail: 'La fecha del próximo pago es obligatoria.'
      });
      return;
    }

    this.subscriptionService
      .updateOrganizationSubscription(org.id, {
        monto: Number(this.subscriptionForm.monto) || 0,
        fechaProximoPago: this.subscriptionForm.fechaProximoPago,
        diasGracia: Number(this.subscriptionForm.diasGracia) || 0,
        diasAviso: Number(this.subscriptionForm.diasAviso) || 0
      })
      .subscribe({
        next: () => {
          this.editSubscriptionVisible = false;
          this.messageService.add({
            severity: 'success',
            summary: 'Suscripción actualizada',
            detail: 'Los cambios fueron guardados.'
          });
          this.load(org.id);
        },
        error: (error) =>
          this.messageService.add({
            severity: 'error',
            summary: 'Error',
            detail: error?.message || 'No se pudo actualizar la suscripción'
          })
      });
  }

  openPaymentDetail(payment: SubscriptionPayment): void {
    this.selectedPayment.set(payment);
    this.rejectReason = '';
    this.rejectComment = '';
    this.reviewAction.set(null);
    this.rejectVisible = false;
    this.reviewVisible = true;
  }

  closePaymentReview(): void {
    this.reviewVisible = false;
    this.rejectVisible = false;
    this.selectedPayment.set(null);
  }

  openRejectDialog(): void {
    if (!this.selectedPayment()) return;
    this.rejectReason = '';
    this.rejectComment = '';
    this.reviewVisible = false;
    this.rejectVisible = true;
  }

  cancelReject(): void {
    this.rejectVisible = false;
    this.rejectReason = '';
    this.rejectComment = '';
    if (this.selectedPayment()) this.reviewVisible = true;
  }

  private finishReview(): void {
    this.reviewAction.set(null);
    this.reviewVisible = false;
    this.rejectVisible = false;
    this.selectedPayment.set(null);
    const org = this.organization();
    if (org) this.load(org.id);
  }

  approveSelectedPayment(): void {
    const payment = this.selectedPayment();
    if (!payment || this.reviewAction() !== null) return;
    this.reviewAction.set('approve');
    this.subscriptionService.approvePayment(payment.id).subscribe({
      next: () => {
        this.messageService.add({
          severity: 'success',
          summary: 'Pago aprobado',
          detail: 'La suscripción fue extendida.'
        });
        this.finishReview();
      },
      error: (error) => {
        this.reviewAction.set(null);
        this.messageService.add({
          severity: 'error',
          summary: 'Error',
          detail: error?.message || 'No se pudo aprobar el pago'
        });
      }
    });
  }

  rejectSelectedPayment(): void {
    const payment = this.selectedPayment();
    if (!payment || this.reviewAction() !== null) return;
    if (!this.rejectReason) {
      this.messageService.add({
        severity: 'warn',
        summary: 'Motivo requerido',
        detail: 'Selecciona el motivo del rechazo para notificar a la organización.'
      });
      return;
    }
    if (this.rejectReason === 'Otro' && !this.rejectComment.trim()) {
      this.messageService.add({
        severity: 'warn',
        summary: 'Detalle requerido',
        detail: 'Describe brevemente qué debe corregir la organización.'
      });
      return;
    }
    const motivo =
      this.rejectReason === 'Otro'
        ? this.rejectComment.trim()
        : this.rejectComment.trim()
          ? `${this.rejectReason}: ${this.rejectComment.trim()}`
          : this.rejectReason;

    this.reviewAction.set('reject');
    this.subscriptionService.rejectPayment(payment.id, motivo).subscribe({
      next: () => {
        this.messageService.add({
          severity: 'success',
          summary: 'Pago rechazado',
          detail: 'La organización verá el motivo en su historial.'
        });
        this.finishReview();
      },
      error: (error) => {
        this.reviewAction.set(null);
        this.messageService.add({
          severity: 'error',
          summary: 'Error',
          detail: error?.message || 'No se pudo rechazar el pago'
        });
      }
    });
  }

  resetUserPassword(user: any): void {
    const org = this.organization();
    if (!org) return;
    if (!confirm(`¿Restablecer la contraseña de ${user.nombre} (${user.email})?`)) return;

    this.organizationService.resetUserPassword(org.id, user.id).subscribe({
      next: (response) => {
        if (response.data) {
          this.temporaryUserPassword.set({
            user: response.data.user,
            password: response.data.temporaryPassword
          });
          this.userPasswordVisible = true;
        }
      },
      error: (error) =>
        this.messageService.add({
          severity: 'error',
          summary: 'Error',
          detail: error?.message || 'No se pudo restablecer la contraseña'
        })
    });
  }

  subscriptionLabel(estado: string): string {
    const labels: Record<string, string> = {
      SIN_CONFIGURAR: 'Sin configurar',
      AL_DIA: 'Al día',
      POR_VENCER: 'Por vencer',
      EN_GRACIA: 'En gracia',
      PENDIENTE_VALIDACION: 'Por validar',
      VENCIDA: 'Vencida',
      ADMIN_SUSPENDIDA: 'Suspendida'
    };
    return labels[estado] || estado;
  }

  isPdf(url: string | null | undefined): boolean {
    if (!url) return false;
    return url.split('?')[0].toLowerCase().endsWith('.pdf');
  }

  subscriptionSeverity(
    estado: string
  ): 'success' | 'warn' | 'danger' | 'info' | 'secondary' {
    switch (estado) {
      case 'AL_DIA':
        return 'success';
      case 'POR_VENCER':
      case 'EN_GRACIA':
        return 'warn';
      case 'PENDIENTE_VALIDACION':
        return 'info';
      case 'VENCIDA':
      case 'ADMIN_SUSPENDIDA':
        return 'danger';
      default:
        return 'secondary';
    }
  }

  subscriptionBannerClasses(estado: string): string {
    switch (estado) {
      case 'AL_DIA':
        return 'border-emerald-200 bg-gradient-to-br from-emerald-50 via-white to-white dark:border-emerald-800/60 dark:from-emerald-950/40 dark:via-slate-900 dark:to-slate-900';
      case 'POR_VENCER':
      case 'EN_GRACIA':
        return 'border-amber-200 bg-gradient-to-br from-amber-50 via-white to-white dark:border-amber-800/60 dark:from-amber-950/40 dark:via-slate-900 dark:to-slate-900';
      case 'VENCIDA':
      case 'ADMIN_SUSPENDIDA':
        return 'border-red-200 bg-gradient-to-br from-red-50 via-white to-white dark:border-red-800/60 dark:from-red-950/40 dark:via-slate-900 dark:to-slate-900';
      case 'PENDIENTE_VALIDACION':
        return 'border-blue-200 bg-gradient-to-br from-blue-50 via-white to-white dark:border-blue-800/60 dark:from-blue-950/40 dark:via-slate-900 dark:to-slate-900';
      default:
        return 'border-gray-200 bg-gradient-to-br from-slate-50 via-white to-white dark:border-slate-700 dark:from-slate-800/50 dark:via-slate-900 dark:to-slate-900';
    }
  }

  subscriptionIconClasses(estado: string): string {
    switch (estado) {
      case 'AL_DIA':
        return 'bg-emerald-100 text-emerald-600 dark:bg-emerald-900/50 dark:text-emerald-300';
      case 'POR_VENCER':
      case 'EN_GRACIA':
        return 'bg-amber-100 text-amber-600 dark:bg-amber-900/50 dark:text-amber-300';
      case 'VENCIDA':
      case 'ADMIN_SUSPENDIDA':
        return 'bg-red-100 text-red-600 dark:bg-red-900/50 dark:text-red-300';
      case 'PENDIENTE_VALIDACION':
        return 'bg-blue-100 text-blue-600 dark:bg-blue-900/50 dark:text-blue-300';
      default:
        return 'bg-slate-200 text-slate-600 dark:bg-slate-700 dark:text-slate-300';
    }
  }

  subscriptionDaysText(): string {
    const sub = this.organization()?.suscripcion;
    if (!sub?.fechaProximoPago) return 'Sin fecha configurada';
    const days = sub.diasParaVencimiento;
    if (days === null || days === undefined) return 'Fecha de próximo pago';
    if (days > 1) return `Vence en ${days} días`;
    if (days === 1) return 'Vence mañana';
    if (days === 0) return 'Vence hoy';
    if (days === -1) return 'Vencida hace 1 día';
    return `Vencida hace ${Math.abs(days)} días`;
  }

  goBack(): void {
    this.router.navigate(['/platform/organizations']);
  }

  toggleStatus(): void {
    const org = this.organization();
    if (!org) return;
    const next = org.estado === 'ACTIVA' ? 'SUSPENDIDA' : 'ACTIVA';
    const verb = next === 'SUSPENDIDA' ? 'suspender' : 'activar';
    if (!confirm(`¿Deseas ${verb} "${org.nombre}"?`)) return;

    this.organizationService.updateStatus(org.id, next).subscribe({
      next: () => {
        this.messageService.add({
          severity: 'success',
          summary: 'Actualizado',
          detail: `Organización ${next === 'SUSPENDIDA' ? 'suspendida' : 'activada'}`
        });
        this.load(org.id);
      },
      error: (error) => this.messageService.add({
        severity: 'error',
        summary: 'Error',
        detail: error?.message || 'No se pudo actualizar el estado'
      })
    });
  }

  showCredentials(): void {
    const org = this.organization();
    if (!org) return;
    this.organizationService.getCredentials(org.id).subscribe({
      next: (response) => {
        if (response.data) {
          this.credentials.set(response.data);
          this.credentialsVisible = true;
        }
      },
      error: (error) => this.messageService.add({
        severity: 'error',
        summary: 'Error',
        detail: error?.message || 'No se pudieron obtener las credenciales'
      })
    });
  }

  resetCredentials(): void {
    const org = this.organization();
    if (!org) return;
    if (!confirm('Esto generará una nueva contraseña temporal e invalidará la anterior. ¿Continuar?')) return;

    this.organizationService.resetAdminCredentials(org.id).subscribe({
      next: (response) => {
        if (response.data) {
          this.credentials.set(response.data);
          this.credentialsVisible = true;
          this.messageService.add({
            severity: 'success',
            summary: 'Credenciales restablecidas',
            detail: 'Comparte la nueva contraseña temporal con el administrador.'
          });
        }
      },
      error: (error) => this.messageService.add({
        severity: 'error',
        summary: 'Error',
        detail: error?.message || 'No se pudieron restablecer las credenciales'
      })
    });
  }

  downloadPdf(): void {
    const org = this.organization();
    if (!org) return;
    this.organizationService.downloadCredentialsPdf(org.id).subscribe({
      next: (blob) => {
        const url = URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.href = url;
        link.download = `credenciales-${org.nombre.replace(/[^a-zA-Z0-9-_]+/g, '-').toLowerCase()}.pdf`;
        link.click();
        URL.revokeObjectURL(url);
      },
      error: () => this.messageService.add({
        severity: 'error',
        summary: 'Error',
        detail: 'No se pudo descargar el PDF'
      })
    });
  }

  copy(value: string | undefined): void {
    if (!value) return;
    navigator.clipboard?.writeText(value).then(
      () => this.messageService.add({ severity: 'success', summary: 'Copiado', detail: 'Valor copiado' }),
      () => this.messageService.add({ severity: 'warn', summary: 'No disponible', detail: 'Copia manualmente el valor' })
    );
  }
}
