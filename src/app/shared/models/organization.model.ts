import { SubscriptionSummary } from './subscription.model';

export type OrganizationStatus = 'ACTIVA' | 'SUSPENDIDA';

export interface OrganizationMetrics {
  usuarios: number;
  proveedores: number;
}

export interface OrganizationAdmin {
  id: number;
  nombre: string;
  email: string;
  activo: boolean;
}

export interface Organization {
  id: number;
  nombre: string;
  rif: string | null;
  emailContacto: string | null;
  telefono: string | null;
  estado: OrganizationStatus;
  adminPrincipal: OrganizationAdmin | null;
  metrics: OrganizationMetrics;
  suscripcion: SubscriptionSummary;
  createdAt: string;
  updatedAt: string;
}

export interface OrganizationUser {
  id: number;
  email: string;
  nombre: string;
  activo: boolean;
  organizacionId: number | null;
  rol: { id: number; nombre: string };
  createdAt: string;
}

export interface OrganizationDetail extends Organization {
  usuarios: OrganizationUser[];
  branding: {
    appName: string;
    companyName: string;
    primaryColor: string;
    accentColor: string;
    logoPath: string | null;
  } | null;
}

export interface OnboardingUserCredential {
  nombre: string;
  email: string;
  rolNombre: 'ADMINISTRADOR' | 'SUPERVISOR' | 'CAJERO';
  temporaryPassword: string;
}

export interface OnboardingCredentials {
  organizacionId: number;
  organizacionNombre: string;
  adminNombre: string;
  adminEmail: string;
  temporaryPassword: string;
  loginUrl: string;
  createdAt: string;
  usuarios: OnboardingUserCredential[];
}

export interface OrganizationSummary {
  organizaciones: number;
  usuarios: number;
  alDia: number;
  porVencer: number;
  enGracia: number;
  vencidas: number;
  pendientesValidacion: number;
  sinConfigurar: number;
  pagosPendientes: number;
}

export interface OrganizationListResponse {
  success: boolean;
  data: Organization[];
  summary: OrganizationSummary;
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
}

export interface CreateOrganizationPayload {
  nombre: string;
  rif?: string;
  emailContacto?: string;
  telefono?: string;
  adminNombre: string;
  adminEmail: string;
  adminPassword?: string;
  suscripcion?: {
    monto: number;
    moneda?: string;
    fechaInicio?: string;
    fechaProximoPago: string;
    diasGracia?: number;
    diasAviso?: number;
  };
}

export interface CreateOrganizationResponse {
  success: boolean;
  message?: string;
  data: {
    organization: Organization;
    credentials: OnboardingCredentials;
  };
}
