export type SuscripcionEstadoSemaforo =
  | 'SIN_CONFIGURAR'
  | 'AL_DIA'
  | 'POR_VENCER'
  | 'EN_GRACIA'
  | 'PENDIENTE_VALIDACION'
  | 'VENCIDA'
  | 'ADMIN_SUSPENDIDA';

export type SuscripcionAcceso = 'COMPLETO' | 'SOLO_LECTURA';
export type SuscripcionPagoEstado = 'PENDIENTE' | 'APROBADO' | 'RECHAZADO';
export type SuscripcionPagoMetodo = 'ZELLE' | 'TRANSFER' | 'PAGO_MOVIL' | 'CASH' | 'OTRO';

export interface SubscriptionSummary {
  id: number | null;
  monto: number;
  moneda: string;
  fechaInicio: string | null;
  fechaProximoPago: string | null;
  diasGracia: number;
  diasAviso: number;
  estadoSemaforo: SuscripcionEstadoSemaforo;
  acceso: SuscripcionAcceso;
  diasParaVencimiento: number | null;
  pagoPendiente: boolean;
}

/** Configuración global de la plataforma (tasa y plan de suscripción). */
export interface PlatformSettings {
  tasaCambioBs: number | null;
  planMonto: number;
  planMoneda: string;
  planDiasGracia: number;
  planDiasAviso: number;
}

export interface SubscriptionPaymentMethod {
  id: number;
  tipo: SuscripcionPagoMetodo;
  banco: string | null;
  cuenta: string | null;
  titular: string | null;
  cedula: string | null;
  telefono: string | null;
  email: string | null;
  instrucciones: string | null;
  activo: boolean;
}

export interface SubscriptionPayment {
  id: number;
  organizacionId: number;
  organizacionNombre?: string;
  monto: number;
  moneda: string;
  tasaCambio: number | null;
  montoBs: number | null;
  fechaPago: string;
  metodo: SuscripcionPagoMetodo;
  metodoPagoId: number | null;
  referencia: string | null;
  nota: string | null;
  comprobantes: string[];
  estado: SuscripcionPagoEstado;
  periodoDesde: string | null;
  periodoHasta: string | null;
  revisadoPor: number | null;
  revisadoPorUser?: { id: number; nombre: string; email: string } | null;
  revisadoAt: string | null;
  motivoRechazo: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface OrganizationSubscriptionData {
  resumen: SubscriptionSummary;
  metodosPago: SubscriptionPaymentMethod[];
  tasaCambioBs: number | null;
  suscripcion: {
    id: number;
    monto: number;
    moneda: string;
    periodicidad: string;
    fechaInicio: string;
    fechaProximoPago: string;
    diasGracia: number;
    diasAviso: number;
  } | null;
  pagos: SubscriptionPayment[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
}

export interface SubscriptionListResponse {
  success: boolean;
  data: {
    id: number;
    nombre: string;
    rif: string | null;
    estado: 'ACTIVA' | 'SUSPENDIDA';
    adminPrincipal: { id: number; nombre: string; email: string; activo: boolean } | null;
    metrics: { usuarios: number; proveedores: number };
    suscripcion: SubscriptionSummary;
    pagosPendientes: number;
    createdAt: string;
    updatedAt: string;
  }[];
  summary: {
    total: number;
    activas: number;
    suspendidas: number;
    usuarios: number;
    proveedores: number;
    alDia: number;
    porVencer: number;
    enGracia: number;
    vencidas: number;
    pendientesValidacion: number;
    sinConfigurar: number;
    pagosPendientes: number;
  };
  pagination: { page: number; limit: number; total: number; totalPages: number };
}

export interface SubscriptionPaymentsResponse {
  success: boolean;
  data: SubscriptionPayment[];
  summary: { pendientes: number; aprobados: number; rechazados: number };
  pagination: { page: number; limit: number; total: number; totalPages: number };
}

export interface CreateSubscriptionPaymentPayload {
  monto: number;
  fechaPago: string;
  metodo: SuscripcionPagoMetodo;
  metodoPagoId: number;
  referencia?: string;
  nota?: string;
  comprobantes?: File[];
}
