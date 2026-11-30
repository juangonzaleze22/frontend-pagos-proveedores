import { Component, OnInit, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { MessageService } from 'primeng/api';
import { TableModule } from 'primeng/table';
import { ButtonModule } from 'primeng/button';
import { DialogModule } from 'primeng/dialog';
import { InputTextModule } from 'primeng/inputtext';
import { SelectModule } from 'primeng/select';
import { TagModule } from 'primeng/tag';
import { ToastModule } from 'primeng/toast';
import { AppHeader } from '../../shared/components/layout/app-header/app-header';
import { PageContainer } from '../../shared/components/layout/page-container/page-container';
import { SubscriptionService } from '../../shared/services/subscription.service';
import { bankDisplayLabel, findBank } from '../../shared/data/venezuelan-banks';
import {
  OrganizationSubscriptionData,
  SubscriptionPaymentMethod,
  SuscripcionPagoMetodo
} from '../../shared/models/subscription.model';

@Component({
  selector: 'app-subscription-settings',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    AppHeader,
    PageContainer,
    TableModule,
    ButtonModule,
    DialogModule,
    InputTextModule,
    SelectModule,
    TagModule,
    ToastModule
  ],
  providers: [MessageService],
  templateUrl: './subscription-settings.html',
  styleUrl: './subscription-settings.scss'
})
export class SubscriptionSettings implements OnInit {
  private subscriptionService = inject(SubscriptionService);
  private messageService = inject(MessageService);

  data = signal<OrganizationSubscriptionData | null>(null);
  loading = signal(false);
  saving = signal(false);
  uploadVisible = false;
  selectedFiles: File[] = [];

  form = {
    monto: 0,
    fechaPago: new Date().toISOString().slice(0, 10),
    metodo: 'TRANSFER' as SuscripcionPagoMetodo,
    metodoPagoId: 0,
    referencia: '',
    nota: ''
  };

  get metodosPago(): SubscriptionPaymentMethod[] {
    return (this.data()?.metodosPago || []).filter((method) => method.activo);
  }

  get tasaCambioBs(): number | null {
    return this.data()?.tasaCambioBs ?? null;
  }

  get montoBs(): number | null {
    const monto = this.data()?.resumen.monto || 0;
    const tasa = this.tasaCambioBs;
    return tasa ? Number((monto * tasa).toFixed(2)) : null;
  }

  get methodOptions(): { label: string; value: number }[] {
    return this.metodosPago.map((method) => ({
      label: this.methodLabel(method),
      value: method.id
    }));
  }

  get selectedMethod(): SubscriptionPaymentMethod | null {
    return this.metodosPago.find((method) => method.id === Number(this.form.metodoPagoId)) || null;
  }

  methodLabel(method: SubscriptionPaymentMethod): string {
    const parts = [this.tipoLabel(method.tipo)];
    if (method.banco) parts.push(bankDisplayLabel(method.banco));
    if (method.cuenta) parts.push(method.cuenta);
    if (method.telefono) parts.push(method.telefono);
    if (method.email) parts.push(method.email);
    return parts.join(' · ');
  }

  bankLabel(value: string | null | undefined): string {
    return bankDisplayLabel(value);
  }

  bankLogo(value: string | null | undefined): string | null {
    return findBank(value)?.logo ?? null;
  }

  tipoLabel(tipo: string): string {
    const labels: Record<string, string> = {
      TRANSFER: 'Transferencia',
      ZELLE: 'Zelle',
      PAGO_MOVIL: 'Pago Móvil',
      CASH: 'Efectivo',
      OTRO: 'Otro'
    };
    return labels[tipo] || tipo;
  }

  onMethodChange(): void {
    const method = this.selectedMethod;
    if (method) {
      this.form.metodo = method.tipo;
    }
  }

  ngOnInit(): void {
    this.load();
  }

  load(): void {
    this.loading.set(true);
    this.subscriptionService.getOrganizationSubscription(1, 50).subscribe({
      next: (response) => {
        this.loading.set(false);
        if (response.data) {
          this.data.set(response.data);
          this.form.monto = response.data.resumen.monto || 0;
        }
      },
      error: (error) => {
        this.loading.set(false);
        this.messageService.add({
          severity: 'error',
          summary: 'Error',
          detail: error?.message || 'No se pudo cargar la suscripción'
        });
      }
    });
  }

  openUpload(): void {
    const resumen = this.data()?.resumen;
    const firstMethod = this.metodosPago[0];
    if (!firstMethod) {
      this.messageService.add({
        severity: 'warn',
        summary: 'Sin métodos de pago',
        detail: 'La plataforma aún no configuró métodos de pago para esta suscripción.'
      });
      return;
    }
    this.form = {
      monto: resumen?.monto || 0,
      fechaPago: new Date().toISOString().slice(0, 10),
      metodo: firstMethod.tipo,
      metodoPagoId: firstMethod.id,
      referencia: '',
      nota: ''
    };
    this.selectedFiles = [];
    this.uploadVisible = true;
  }

  onFilesSelected(event: Event): void {
    const input = event.target as HTMLInputElement;
    this.selectedFiles = Array.from(input.files || []).slice(0, 3);
  }

  submit(): void {
    if (this.saving()) return;
    if (!this.form.metodoPagoId) {
      this.messageService.add({
        severity: 'warn',
        summary: 'Método requerido',
        detail: 'Selecciona uno de los métodos de pago configurados.'
      });
      return;
    }
    if (this.selectedFiles.length === 0) {
      this.messageService.add({
        severity: 'warn',
        summary: 'Comprobante requerido',
        detail: 'Adjunta al menos una imagen o PDF del pago.'
      });
      return;
    }

    this.saving.set(true);
    this.subscriptionService
      .uploadPayment({
        monto: Number(this.data()?.resumen.monto || 0),
        fechaPago: this.form.fechaPago,
        metodo: this.form.metodo,
        metodoPagoId: Number(this.form.metodoPagoId),
        referencia: this.form.referencia,
        nota: this.form.nota,
        comprobantes: this.selectedFiles
      })
      .subscribe({
        next: () => {
          this.saving.set(false);
          this.uploadVisible = false;
          this.messageService.add({
            severity: 'success',
            summary: 'Comprobante enviado',
            detail: 'El administrador de la plataforma lo validará.'
          });
          this.load();
        },
        error: (error) => {
          this.saving.set(false);
          this.messageService.add({
            severity: 'error',
            summary: 'Error',
            detail: error?.message || 'No se pudo subir el comprobante'
          });
        }
      });
  }

  statusLabel(estado: string | undefined): string {
    const labels: Record<string, string> = {
      SIN_CONFIGURAR: 'Sin configurar',
      AL_DIA: 'Al día',
      POR_VENCER: 'Por vencer',
      EN_GRACIA: 'En gracia',
      PENDIENTE_VALIDACION: 'Comprobante en validación',
      VENCIDA: 'Vencida',
      ADMIN_SUSPENDIDA: 'Suspendida'
    };
    return labels[estado || 'SIN_CONFIGURAR'] || estado || '';
  }

  statusSeverity(
    estado: string | undefined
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

  paymentSeverity(estado: string): 'success' | 'danger' | 'info' {
    if (estado === 'APROBADO') return 'success';
    if (estado === 'RECHAZADO') return 'danger';
    return 'info';
  }
}
