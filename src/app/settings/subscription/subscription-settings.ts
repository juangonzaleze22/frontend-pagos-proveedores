import { Component, OnInit, ViewChild, inject, signal } from '@angular/core';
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
import { TooltipModule } from 'primeng/tooltip';
import { AppHeader } from '../../shared/components/layout/app-header/app-header';
import { PageContainer } from '../../shared/components/layout/page-container/page-container';
import { LazyImage } from '../../shared/components/ui/lazy-image/lazy-image';
import { FileUploadComponent } from '../../shared/components/ui/file-upload/file-upload';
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
    ToastModule,
    TooltipModule,
    LazyImage,
    FileUploadComponent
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
  copiedKey = signal<string | null>(null);

  @ViewChild('fileUpload') fileUploadComponent?: FileUploadComponent;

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

  get selectedMethodFields(): { label: string; value: string; display: string; key: string }[] {
    const method = this.selectedMethod;
    if (!method) return [];
    const fields: { label: string; value: string; display: string; key: string }[] = [];
    const add = (label: string, value: string | null | undefined, key: string, display?: string) => {
      if (value) fields.push({ label, value, display: display || value, key });
    };
    if (method.banco) {
      add('Banco', method.banco, 'banco', bankDisplayLabel(method.banco));
    }
    add('Cuenta', method.cuenta, 'cuenta');
    add('Cédula/RIF', method.cedula, 'cedula');
    add('Teléfono', method.telefono, 'telefono');
    add('Email', method.email, 'email');
    add('Titular', method.titular, 'titular');
    return fields;
  }

  buildMethodCopyText(method: SubscriptionPaymentMethod): string {
    return [method.banco, method.cuenta, method.cedula, method.telefono, method.email]
      .filter((value): value is string => !!value)
      .join('\n');
  }

  copyValue(value: string | null | undefined, key: string): void {
    if (!value || !navigator.clipboard) return;
    navigator.clipboard
      .writeText(value)
      .then(() => this.flashCopied(key))
      .catch(() => this.messageService.add({
        severity: 'error',
        summary: 'Error',
        detail: 'No se pudo copiar el dato'
      }));
  }

  copyMethodData(method: SubscriptionPaymentMethod): void {
    this.copyValue(this.buildMethodCopyText(method), 'all');
  }

  private flashCopied(key: string): void {
    this.copiedKey.set(key);
    setTimeout(() => {
      if (this.copiedKey() === key) this.copiedKey.set(null);
    }, 1500);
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
    setTimeout(() => this.fileUploadComponent?.clear(), 0);
  }

  onFilesSelected(files: File[]): void {
    this.selectedFiles = (files || []).slice(0, 3);
  }

  submit(): void {
    if (this.saving()) return;
    const files =
      (this.fileUploadComponent?.getSelectedFiles() ?? []).length > 0
        ? this.fileUploadComponent!.getSelectedFiles()
        : this.selectedFiles;
    if (!this.form.metodoPagoId) {
      this.messageService.add({
        severity: 'warn',
        summary: 'Método requerido',
        detail: 'Selecciona uno de los métodos de pago configurados.'
      });
      return;
    }
    if (files.length === 0) {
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
        comprobantes: files
      })
      .subscribe({
        next: () => {
          this.saving.set(false);
          this.uploadVisible = false;
          this.selectedFiles = [];
          this.fileUploadComponent?.clear();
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

  isPdf(url: string | null | undefined): boolean {
    if (!url) return false;
    return url.split('?')[0].toLowerCase().endsWith('.pdf');
  }

  relativeDueLabel(dias: number | null): string {
    if (dias === null) return 'Sin fecha configurada';
    if (dias > 0) return `Faltan ${dias} día(s)`;
    if (dias === 0) return 'Vence hoy';
    return `Vencida hace ${Math.abs(dias)} día(s)`;
  }

  statusMessage(estado: string | undefined, dias: number | null): string {
    switch (estado) {
      case 'AL_DIA':
        return 'Tu suscripción está al día. No tienes pagos pendientes.';
      case 'POR_VENCER':
        return dias === 0
          ? 'Tu pago vence hoy. Sube el comprobante para mantener el acceso sin interrupciones.'
          : `Tu próximo pago vence en ${dias ?? 0} día(s). Sube el comprobante para renovar la suscripción.`;
      case 'EN_GRACIA':
        return 'Tu suscripción está en período de gracia. Regulariza el pago para evitar la suspensión.';
      case 'PENDIENTE_VALIDACION':
        return 'Recibimos tu comprobante. Está pendiente de validación por la plataforma.';
      case 'VENCIDA':
        return 'Tu suscripción está vencida. Las operaciones están bloqueadas hasta que se apruebe un pago.';
      case 'ADMIN_SUSPENDIDA':
        return 'Tu suscripción fue suspendida por la plataforma. Contacta al administrador.';
      default:
        return 'Aún no hay un plan configurado para tu organización.';
    }
  }

  statusDotClass(estado: string | undefined): string {
    switch (estado) {
      case 'AL_DIA':
        return 'bg-emerald-500';
      case 'POR_VENCER':
      case 'EN_GRACIA':
        return 'bg-amber-500';
      case 'PENDIENTE_VALIDACION':
        return 'bg-blue-500';
      case 'VENCIDA':
      case 'ADMIN_SUSPENDIDA':
        return 'bg-red-500';
      default:
        return 'bg-gray-400 dark:bg-slate-500';
    }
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
