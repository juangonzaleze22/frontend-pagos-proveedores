import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { MessageService } from 'primeng/api';
import { ButtonModule } from 'primeng/button';
import { TableModule } from 'primeng/table';
import { TagModule } from 'primeng/tag';
import { ToastModule } from 'primeng/toast';
import { forkJoin } from 'rxjs';
import { SubscriptionService } from '../../shared/services/subscription.service';
import { StatCard } from '../../shared/components/ui/stat-card/stat-card';
import {
  SubscriptionListResponse,
  SubscriptionPayment,
  SubscriptionPaymentsResponse
} from '../../shared/models/subscription.model';

type SubscriptionRow = SubscriptionListResponse['data'][number];

const ATTENTION_STATES = ['POR_VENCER', 'EN_GRACIA', 'VENCIDA', 'SIN_CONFIGURAR'];

@Component({
  selector: 'app-platform-dashboard',
  standalone: true,
  imports: [
    CommonModule,
    RouterModule,
    ButtonModule,
    TableModule,
    TagModule,
    ToastModule,
    StatCard
  ],
  providers: [MessageService],
  templateUrl: './dashboard.html',
  styleUrl: './dashboard.scss'
})
export class PlatformDashboard implements OnInit {
  private subscriptionService = inject(SubscriptionService);
  private messageService = inject(MessageService);

  subscriptions = signal<SubscriptionRow[]>([]);
  summary = signal<SubscriptionListResponse['summary'] | null>(null);
  paymentsSummary = signal<SubscriptionPaymentsResponse['summary'] | null>(null);
  pendingPayments = signal<SubscriptionPayment[]>([]);
  loading = signal(false);

  attentionOrganizations = computed(() =>
    this.subscriptions()
      .filter((org) => ATTENTION_STATES.includes(org.suscripcion.estadoSemaforo))
      .sort((a, b) => {
        const aDays = a.suscripcion.diasParaVencimiento ?? Number.MAX_SAFE_INTEGER;
        const bDays = b.suscripcion.diasParaVencimiento ?? Number.MAX_SAFE_INTEGER;
        return aDays - bDays;
      })
      .slice(0, 6)
  );

  alertCount = computed(() => {
    const s = this.summary();
    if (!s) return 0;
    return s.porVencer + s.enGracia + s.vencidas + s.sinConfigurar + s.pendientesValidacion;
  });

  porVencerTotal = computed(() => {
    const s = this.summary();
    return s ? s.porVencer + s.enGracia : 0;
  });

  ngOnInit(): void {
    this.load();
  }

  load(): void {
    this.loading.set(true);
    forkJoin({
      subscriptions: this.subscriptionService.listSubscriptions({ page: 1, limit: 100 }),
      payments: this.subscriptionService.listPayments({ page: 1, limit: 5, estado: 'PENDIENTE' })
    }).subscribe({
      next: ({ subscriptions, payments }) => {
        this.subscriptions.set(subscriptions.data || []);
        this.summary.set(subscriptions.summary);
        this.paymentsSummary.set(payments.summary);
        this.pendingPayments.set(payments.data || []);
        this.loading.set(false);
      },
      error: (error) => {
        this.loading.set(false);
        this.messageService.add({
          severity: 'error',
          summary: 'Error',
          detail: error?.message || 'No se pudieron cargar los indicadores'
        });
      }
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
}
