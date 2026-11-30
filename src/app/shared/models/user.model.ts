import { SubscriptionSummary } from './subscription.model';

export interface User {
  id: number;
  email: string;
  name: string;
  activo: boolean;
  organizacionId: number | null;
  /** Si es true, el usuario debe cambiar su contraseña antes de continuar. */
  mustChangePassword?: boolean;
  /** Si el SUPERADMIN tiene activada la verificación en dos pasos. */
  mfaEnabled?: boolean;
  organizacion: {
    id: number;
    nombre: string;
    estado: 'ACTIVA' | 'SUSPENDIDA';
    suscripcion: SubscriptionSummary | null;
  } | null;
  role: {
    id: number;
    nombre: string; // SUPERADMIN, ADMINISTRADOR, SUPERVISOR, CAJERO
  };
}

export interface LoginSuccessResponse {
  /** El JWT ya no se expone: viaja en una cookie httpOnly. */
  csrfToken: string;
  user: User;
}

export interface MfaRequiredResponse {
  mfaRequired: true;
  challengeToken: string;
}

export type LoginResponse = LoginSuccessResponse | MfaRequiredResponse;

export interface MfaStatus {
  enabled: boolean;
  required: boolean;
  enabledAt: string | null;
  recoveryCodesRemaining: number;
}

export interface MfaSetup {
  secret: string;
  otpauthUri: string;
  issuer: string;
  account: string;
}

export interface MfaEnableResult {
  recoveryCodes: string[];
}
