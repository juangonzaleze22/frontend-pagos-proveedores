import { Component, OnInit, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { MessageService } from 'primeng/api';
import { TableModule } from 'primeng/table';
import { ButtonModule } from 'primeng/button';
import { DialogModule } from 'primeng/dialog';
import { InputTextModule } from 'primeng/inputtext';
import { IconFieldModule } from 'primeng/iconfield';
import { InputIconModule } from 'primeng/inputicon';
import { SelectModule } from 'primeng/select';
import { TagModule } from 'primeng/tag';
import { TooltipModule } from 'primeng/tooltip';
import { ToastModule } from 'primeng/toast';
import { OrganizationService } from '../../shared/services/organization.service';
import { SubscriptionService } from '../../shared/services/subscription.service';
import {
  CreateOrganizationPayload,
  OnboardingCredentials,
  Organization,
  OrganizationStatus,
  OrganizationSummary
} from '../../shared/models/organization.model';
import { PlatformSettings, SubscriptionListResponse } from '../../shared/models/subscription.model';

@Component({
  selector: 'app-organization-list',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    TableModule,
    ButtonModule,
    DialogModule,
    InputTextModule,
    IconFieldModule,
    InputIconModule,
    SelectModule,
    TagModule,
    TooltipModule,
    ToastModule
  ],
  providers: [MessageService],
  templateUrl: './organization-list.html',
  styleUrl: './organization-list.scss'
})
export class OrganizationList implements OnInit {
  private organizationService = inject(OrganizationService);
  private subscriptionService = inject(SubscriptionService);
  private messageService = inject(MessageService);
  private router = inject(Router);

  organizations = signal<Organization[]>([]);
  summary = signal<OrganizationSummary | null>(null);
  platformSummary = signal<SubscriptionListResponse['summary'] | null>(null);
  loading = signal(false);
  saving = signal(false);
  planSettings = signal<PlatformSettings | null>(null);

  page = 1;
  limit = 20;
  total = 0;
  search = '';
  estado: OrganizationStatus | '' = '';

  statusOptions = [
    { label: 'Todas', value: '' },
    { label: 'Activas', value: 'ACTIVA' },
    { label: 'Suspendidas', value: 'SUSPENDIDA' }
  ];

  createVisible = false;
  credentialsVisible = false;
  credentials = signal<OnboardingCredentials | null>(null);

  form: any = this.emptyForm();

  ngOnInit(): void {
    this.load();
    this.loadPlan();
    this.loadSummary();
  }

  loadSummary(): void {
    this.subscriptionService.listSubscriptions({ page: 1, limit: 1 }).subscribe({
      next: (response) => this.platformSummary.set(response.summary),
      error: () => this.platformSummary.set(null)
    });
  }

  get attentionCount(): number {
    const s = this.platformSummary();
    if (!s) return 0;
    return s.porVencer + s.enGracia + s.vencidas + s.sinConfigurar;
  }

  loadPlan(): void {
    this.subscriptionService.getPlatformSettings().subscribe({
      next: (response) => this.planSettings.set(response.data ?? null),
      error: () => this.planSettings.set(null)
    });
  }

  private defaultDueDate(): string {
    const date = new Date();
    date.setMonth(date.getMonth() + 1);
    return date.toISOString().slice(0, 10);
  }

  private emptyForm(): any {
    return {
      nombre: '',
      rif: '',
      emailContacto: '',
      telefono: '',
      adminNombre: '',
      adminEmail: '',
      adminPassword: '',
      suscripcionMonto: 30,
      suscripcionFechaProximoPago: this.defaultDueDate(),
      suscripcionDiasGracia: 3,
      suscripcionDiasAviso: 7
    };
  }

  load(): void {
    this.loading.set(true);
    this.organizationService
      .list({ page: this.page, limit: this.limit, search: this.search, estado: this.estado })
      .subscribe({
        next: (response) => {
          this.organizations.set(response.data || []);
          this.summary.set(response.summary);
          this.total = response.pagination?.total ?? response.data?.length ?? 0;
          this.loading.set(false);
        },
        error: (error) => {
          this.loading.set(false);
          this.messageService.add({
            severity: 'error',
            summary: 'Error',
            detail: error?.message || 'No se pudieron cargar las organizaciones'
          });
        }
      });
  }

  applyFilters(): void {
    this.page = 1;
    this.load();
  }

  nextPage(): void {
    if (this.page * this.limit >= this.total) return;
    this.page += 1;
    this.load();
  }

  previousPage(): void {
    if (this.page <= 1) return;
    this.page -= 1;
    this.load();
  }

  openCreate(): void {
    this.form = this.emptyForm();
    this.applyPlanToForm();
    this.createVisible = true;

    if (!this.planSettings()) {
      this.subscriptionService.getPlatformSettings().subscribe({
        next: (response) => {
          this.planSettings.set(response.data ?? null);
          this.applyPlanToForm();
        },
        error: () => {}
      });
    }
  }

  private applyPlanToForm(): void {
    const plan = this.planSettings();
    if (!plan) return;
    this.form.suscripcionMonto = plan.planMonto ?? this.form.suscripcionMonto;
    this.form.suscripcionDiasGracia = plan.planDiasGracia ?? this.form.suscripcionDiasGracia;
    this.form.suscripcionDiasAviso = plan.planDiasAviso ?? this.form.suscripcionDiasAviso;
  }

  submitCreate(): void {
    if (this.saving()) return;
    if (!this.form.nombre?.trim() || !this.form.adminNombre?.trim() || !this.form.adminEmail?.trim()) {
      this.messageService.add({
        severity: 'warn',
        summary: 'Datos incompletos',
        detail: 'Nombre de la organización, nombre y email del administrador son obligatorios.'
      });
      return;
    }

    this.saving.set(true);
    const payload: CreateOrganizationPayload = {
      nombre: this.form.nombre.trim(),
      rif: this.form.rif?.trim() || undefined,
      emailContacto: this.form.emailContacto?.trim() || undefined,
      telefono: this.form.telefono?.trim() || undefined,
      adminNombre: this.form.adminNombre.trim(),
      adminEmail: this.form.adminEmail.trim(),
      adminPassword: this.form.adminPassword?.trim() || undefined,
      suscripcion: this.form.suscripcionFechaProximoPago
        ? {
            monto: Number(this.form.suscripcionMonto) || 0,
            fechaProximoPago: this.form.suscripcionFechaProximoPago,
            diasGracia: Number(this.form.suscripcionDiasGracia) || 0,
            diasAviso: Number(this.form.suscripcionDiasAviso) || 0
          }
        : undefined
    };

    this.organizationService.create(payload).subscribe({
      next: (response) => {
        this.saving.set(false);
        this.createVisible = false;
        this.credentials.set(response.data.credentials);
        this.credentialsVisible = true;
        this.messageService.add({
          severity: 'success',
          summary: 'Organización creada',
          detail: 'Descarga o copia las credenciales antes de cerrar.'
        });
        this.load();
      },
      error: (error) => {
        this.saving.set(false);
        this.messageService.add({
          severity: 'error',
          summary: 'Error',
          detail: error?.message || 'No se pudo crear la organización'
        });
      }
    });
  }

  viewDetail(org: Organization): void {
    this.router.navigate(['/platform/organizations', org.id]);
  }

  toggleStatus(org: Organization): void {
    const nextStatus: OrganizationStatus = org.estado === 'ACTIVA' ? 'SUSPENDIDA' : 'ACTIVA';
    const action = nextStatus === 'SUSPENDIDA' ? 'suspender' : 'activar';
    if (!confirm(`¿Deseas ${action} la organización "${org.nombre}"?`)) return;

    this.organizationService.updateStatus(org.id, nextStatus).subscribe({
      next: () => {
        this.messageService.add({
          severity: 'success',
          summary: 'Actualizado',
          detail: `Organización ${nextStatus === 'SUSPENDIDA' ? 'suspendida' : 'activada'}`
        });
        this.load();
      },
      error: (error) => {
        this.messageService.add({
          severity: 'error',
          summary: 'Error',
          detail: error?.message || 'No se pudo actualizar el estado'
        });
      }
    });
  }

  showCredentials(org: Organization): void {
    this.organizationService.getCredentials(org.id).subscribe({
      next: (response) => {
        if (response.data) {
          this.credentials.set(response.data);
          this.credentialsVisible = true;
        }
      },
      error: (error) => {
        this.messageService.add({
          severity: 'error',
          summary: 'Error',
          detail: error?.message || 'No se pudieron obtener las credenciales'
        });
      }
    });
  }

  downloadCurrentPdf(): void {
    const creds = this.credentials();
    if (!creds) return;
    this.downloadPdf({ id: creds.organizacionId, nombre: creds.organizacionNombre });
  }

  downloadPdf(org: { id: number; nombre: string }): void {
    const credentials = this.credentials();
    const id = credentials?.organizacionId ?? org.id;
    this.organizationService.downloadCredentialsPdf(id).subscribe({
      next: (blob) => {
        const url = URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.href = url;
        link.download = `credenciales-${org.nombre.replace(/[^a-zA-Z0-9-_]+/g, '-').toLowerCase()}.pdf`;
        link.click();
        URL.revokeObjectURL(url);
      },
      error: () => {
        this.messageService.add({
          severity: 'error',
          summary: 'Error',
          detail: 'No se pudo descargar el PDF'
        });
      }
    });
  }

  copy(value: string | undefined): void {
    if (!value) return;
    navigator.clipboard?.writeText(value).then(
      () => this.messageService.add({ severity: 'success', summary: 'Copiado', detail: 'Valor copiado al portapapeles' }),
      () => this.messageService.add({ severity: 'warn', summary: 'No disponible', detail: 'Copia manualmente el valor' })
    );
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
        return 'warn';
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
