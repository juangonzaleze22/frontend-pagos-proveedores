import { Component, OnInit, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterModule } from '@angular/router';
import { MessageService } from 'primeng/api';
import { TableModule } from 'primeng/table';
import { ButtonModule } from 'primeng/button';
import { DialogModule } from 'primeng/dialog';
import { InputTextModule } from 'primeng/inputtext';
import { IconFieldModule } from 'primeng/iconfield';
import { InputIconModule } from 'primeng/inputicon';
import { SelectModule } from 'primeng/select';
import { PanelModule } from 'primeng/panel';
import { TagModule } from 'primeng/tag';
import { ToastModule } from 'primeng/toast';
import { TooltipModule } from 'primeng/tooltip';
import { SubscriptionService } from '../../shared/services/subscription.service';
import { LazyImage } from '../../shared/components/ui/lazy-image/lazy-image';
import {
  VENEZUELAN_BANKS,
  VenezuelanBank,
  bankDisplayLabel,
  findBank
} from '../../shared/data/venezuelan-banks';
import {
  PlatformSettings,
  SubscriptionListResponse,
  SubscriptionPayment,
  SubscriptionPaymentMethod,
  SubscriptionPaymentsResponse
} from '../../shared/models/subscription.model';

@Component({
  selector: 'app-subscriptions',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    RouterModule,
    TableModule,
    ButtonModule,
    DialogModule,
    InputTextModule,
    IconFieldModule,
    InputIconModule,
    SelectModule,
    PanelModule,
    TagModule,
    ToastModule,
    TooltipModule,
    LazyImage
  ],
  providers: [MessageService],
  templateUrl: './subscriptions.html',
  styleUrl: './subscriptions.scss'
})
export class Subscriptions implements OnInit {
  private subscriptionService = inject(SubscriptionService);
  private messageService = inject(MessageService);

  subscriptions = signal<SubscriptionListResponse | null>(null);
  payments = signal<SubscriptionPaymentsResponse | null>(null);
  loadingSubscriptions = signal(false);
  loadingPayments = signal(false);

  activeTab = signal<'resumen' | 'comprobantes' | 'configuracion'>('resumen');

  search = '';
  estadoSuscripcion = '';
  estadoPago = 'PENDIENTE';

  methods = signal<SubscriptionPaymentMethod[]>([]);
  methodsForm: any[] = [];
  methodsVisible = false;
  tasaCambioBs = 0;
  savingRate = false;
  syncingBcv = false;

  plan = { monto: 30, moneda: 'USD', diasGracia: 3, diasAviso: 7 };
  savingPlan = false;
  banks: VenezuelanBank[] = VENEZUELAN_BANKS;
  methodTypeOptions = [
    { label: 'Transferencia', value: 'TRANSFER' },
    { label: 'Zelle', value: 'ZELLE' },
    { label: 'Pago Móvil', value: 'PAGO_MOVIL' },
    { label: 'Efectivo', value: 'CASH' },
    { label: 'Otro', value: 'OTRO' }
  ];

  /**
   * Campos que se muestran/guardan por tipo de método de pago.
   * Para pago móvil solo hacen falta banco, teléfono, cédula y titular.
   */
  private readonly methodFields: Record<string, string[]> = {
    PAGO_MOVIL: ['banco', 'telefono', 'cedula', 'titular', 'instrucciones'],
    TRANSFER: ['banco', 'cuenta', 'cedula', 'titular', 'instrucciones'],
    ZELLE: ['email', 'titular', 'instrucciones'],
    CASH: ['instrucciones'],
    OTRO: ['banco', 'cuenta', 'titular', 'cedula', 'telefono', 'email', 'instrucciones']
  };

  isFieldVisible(tipo: string, field: string): boolean {
    const fields = this.methodFields[tipo] ?? this.methodFields['OTRO'];
    return fields.includes(field);
  }

  methodTypeLabel(tipo: string): string {
    return this.methodTypeOptions.find((option) => option.value === tipo)?.label ?? tipo;
  }

  bankLabel(value: string | null | undefined): string {
    return bankDisplayLabel(value);
  }

  bankLogo(value: string | null | undefined): string | null {
    return findBank(value)?.logo ?? null;
  }

  statusOptions = [
    { label: 'Todas', value: '' },
    { label: 'Al día', value: 'AL_DIA' },
    { label: 'Por vencer', value: 'POR_VENCER' },
    { label: 'En gracia', value: 'EN_GRACIA' },
    { label: 'Por validar', value: 'PENDIENTE_VALIDACION' },
    { label: 'Vencidas', value: 'VENCIDA' },
    { label: 'Sin configurar', value: 'SIN_CONFIGURAR' }
  ];

  paymentStatusOptions = [
    { label: 'Pendientes', value: 'PENDIENTE' },
    { label: 'Aprobados', value: 'APROBADO' },
    { label: 'Rechazados', value: 'RECHAZADO' },
    { label: 'Todos', value: '' }
  ];

  ngOnInit(): void {
    this.loadSubscriptions();
    this.loadPayments();
    this.loadGlobalConfig();
  }

  loadSubscriptions(): void {
    this.loadingSubscriptions.set(true);
    this.subscriptionService
      .listSubscriptions({
        page: 1,
        limit: 100,
        search: this.search,
        estado: this.estadoSuscripcion
      })
      .subscribe({
        next: (response) => {
          this.subscriptions.set(response);
          this.loadingSubscriptions.set(false);
        },
        error: (error) => {
          this.loadingSubscriptions.set(false);
          this.messageService.add({
            severity: 'error',
            summary: 'Error',
            detail: error?.message || 'No se pudieron cargar las suscripciones'
          });
        }
      });
  }

  loadPayments(): void {
    this.loadingPayments.set(true);
    this.subscriptionService
      .listPayments({
        page: 1,
        limit: 100,
        estado: this.estadoPago,
        search: this.search
      })
      .subscribe({
        next: (response) => {
          this.payments.set(response);
          this.loadingPayments.set(false);
        },
        error: (error) => {
          this.loadingPayments.set(false);
          this.messageService.add({
            severity: 'error',
            summary: 'Error',
            detail: error?.message || 'No se pudieron cargar los pagos'
          });
        }
      });
  }

  private applyPlatformSettings(settings: PlatformSettings): void {
    this.tasaCambioBs = settings.tasaCambioBs ?? 0;
    this.plan = {
      monto: settings.planMonto ?? 30,
      moneda: settings.planMoneda ?? 'USD',
      diasGracia: settings.planDiasGracia ?? 3,
      diasAviso: settings.planDiasAviso ?? 7
    };
  }

  loadGlobalConfig(): void {
    this.subscriptionService.listPaymentMethods().subscribe({
      next: (response) => this.methods.set(response.data || []),
      error: () => {}
    });
    this.subscriptionService.getPlatformSettings().subscribe({
      next: (response) => {
        if (response.data) this.applyPlatformSettings(response.data);
        this.syncBcvRate(true);
      },
      error: () => this.syncBcvRate(true)
    });
  }

  saveRate(): void {
    this.savingRate = true;
    this.subscriptionService
      .updatePlatformSettings({ tasaCambioBs: Number(this.tasaCambioBs) || null })
      .subscribe({
        next: (response) => {
          this.savingRate = false;
          this.tasaCambioBs = response.data?.tasaCambioBs ?? 0;
          this.messageService.add({
            severity: 'success',
            summary: 'Tasa actualizada',
            detail: 'Las organizaciones verán el monto en bolívares.'
          });
        },
        error: (error) => {
          this.savingRate = false;
          this.messageService.add({
            severity: 'error',
            summary: 'Error',
            detail: error?.message || 'No se pudo actualizar la tasa'
          });
        }
      });
  }

  savePlan(): void {
    this.savingPlan = true;
    this.subscriptionService
      .updatePlatformSettings({
        planMonto: Number(this.plan.monto) || 0,
        planMoneda: this.plan.moneda || 'USD',
        planDiasGracia: Number(this.plan.diasGracia) || 0,
        planDiasAviso: Number(this.plan.diasAviso) || 0
      })
      .subscribe({
        next: (response) => {
          this.savingPlan = false;
          if (response.data) this.applyPlatformSettings(response.data);
          this.messageService.add({
            severity: 'success',
            summary: 'Plan actualizado',
            detail: 'El precio se usará por defecto al crear organizaciones.'
          });
        },
        error: (error) => {
          this.savingPlan = false;
          this.messageService.add({
            severity: 'error',
            summary: 'Error',
            detail: error?.message || 'No se pudo actualizar el plan'
          });
        }
      });
  }

  syncBcvRate(silent = false): void {
    this.syncingBcv = true;
    this.subscriptionService.syncBcvRate().subscribe({
      next: (response) => {
        this.syncingBcv = false;
        const rate = response.data?.tasaCambioBs;
        if (rate != null) {
          this.tasaCambioBs = rate;
        }
        if (!silent) {
          const source = response.data?.source === 'DOLARAPI' ? 'API espejo BCV' : 'BCV';
          this.messageService.add({
            severity: 'success',
            summary: 'Tasa del BCV actualizada',
            detail: `Bs ${rate ?? '-'} por USD (${source})`
          });
        }
      },
      error: (error) => {
        this.syncingBcv = false;
        if (!silent) {
          this.messageService.add({
            severity: 'warn',
            summary: 'No se pudo consultar el BCV',
            detail: error?.message || 'Se mantiene la tasa guardada.'
          });
        }
      }
    });
  }

  openMethods(): void {
    this.methodsForm = this.methods().map((method) => ({
      tipo: method.tipo,
      banco: findBank(method.banco)?.code ?? method.banco ?? '',
      cuenta: method.cuenta || '',
      titular: method.titular || '',
      cedula: method.cedula || '',
      telefono: method.telefono || '',
      email: method.email || '',
      instrucciones: method.instrucciones || '',
      activo: method.activo
    }));
    if (this.methodsForm.length === 0) this.addMethod();
    this.methodsVisible = true;
  }

  addMethod(): void {
    if (this.methodsForm.length >= 10) return;
    this.methodsForm.push({
      tipo: 'TRANSFER',
      banco: '',
      cuenta: '',
      titular: '',
      cedula: '',
      telefono: '',
      email: '',
      instrucciones: '',
      activo: true
    });
  }

  removeMethod(index: number): void {
    this.methodsForm.splice(index, 1);
  }

  moveMethod(index: number, direction: -1 | 1): void {
    const target = index + direction;
    if (target < 0 || target >= this.methodsForm.length) return;
    [this.methodsForm[index], this.methodsForm[target]] = [
      this.methodsForm[target],
      this.methodsForm[index]
    ];
    this.methodsForm = [...this.methodsForm];
  }

  saveMethods(): void {
    const metodos = this.methodsForm
      .filter((method) => method.tipo)
      .map((method) => {
        const allowed = this.methodFields[method.tipo] ?? this.methodFields['OTRO'];
        const pick = (field: string) => (allowed.includes(field) ? (method[field] ?? '') : '');
        return {
          tipo: method.tipo,
          banco: pick('banco'),
          cuenta: pick('cuenta'),
          titular: pick('titular'),
          cedula: pick('cedula'),
          telefono: pick('telefono'),
          email: pick('email'),
          instrucciones: pick('instrucciones'),
          activo: method.activo
        };
      });

    this.subscriptionService.updatePaymentMethods(metodos).subscribe({
      next: (response) => {
        this.methods.set(response.data || []);
        this.methodsVisible = false;
        this.messageService.add({
          severity: 'success',
          summary: 'Métodos actualizados',
          detail: 'Todas las organizaciones verán estos métodos.'
        });
      },
      error: (error) =>
        this.messageService.add({
          severity: 'error',
          summary: 'Error',
          detail: error?.message || 'No se pudieron guardar los métodos'
        })
    });
  }

  applyFilters(): void {
    this.loadSubscriptions();
    this.loadPayments();
  }

  openTab(tab: 'resumen' | 'comprobantes' | 'configuracion'): void {
    this.activeTab.set(tab);
  }

  tabClass(tab: 'resumen' | 'comprobantes' | 'configuracion'): string {
    const base =
      'flex-1 sm:flex-none rounded-md px-4 py-2 text-sm font-medium transition-colors';
    return this.activeTab() === tab
      ? `${base} bg-white text-gray-900 shadow-sm dark:bg-slate-900 dark:text-slate-100`
      : `${base} text-gray-600 hover:text-gray-900 dark:text-slate-400 dark:hover:text-slate-200`;
  }

  approve(payment: SubscriptionPayment): void {
    if (!confirm(`¿Aprobar el pago de $${payment.monto.toFixed(2)} de ${payment.organizacionNombre || 'la organización'}?`)) {
      return;
    }
    this.subscriptionService.approvePayment(payment.id).subscribe({
      next: () => {
        this.messageService.add({
          severity: 'success',
          summary: 'Pago aprobado',
          detail: 'La suscripción fue extendida.'
        });
        this.applyFilters();
      },
      error: (error) =>
        this.messageService.add({
          severity: 'error',
          summary: 'Error',
          detail: error?.message || 'No se pudo aprobar el pago'
        })
    });
  }

  reject(payment: SubscriptionPayment): void {
    const motivo = prompt('Motivo del rechazo:');
    if (!motivo?.trim()) return;
    this.subscriptionService.rejectPayment(payment.id, motivo.trim()).subscribe({
      next: () => {
        this.messageService.add({
          severity: 'success',
          summary: 'Pago rechazado',
          detail: 'El motivo quedó registrado.'
        });
        this.applyFilters();
      },
      error: (error) =>
        this.messageService.add({
          severity: 'error',
          summary: 'Error',
          detail: error?.message || 'No se pudo rechazar el pago'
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

  /** Detecta si el comprobante es un PDF (no se puede previsualizar como imagen). */
  isPdf(url: string | null | undefined): boolean {
    if (!url) return false;
    return url.split('?')[0].toLowerCase().endsWith('.pdf');
  }

  paymentSeverity(estado: string): 'success' | 'danger' | 'info' {
    if (estado === 'APROBADO') return 'success';
    if (estado === 'RECHAZADO') return 'danger';
    return 'info';
  }
}
