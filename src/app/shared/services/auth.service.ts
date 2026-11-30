import { Injectable, signal } from '@angular/core';
import { Router } from '@angular/router';
import { Observable, map, tap } from 'rxjs';
import { ApiService } from './api.service';
import { BrandingService } from './branding.service';
import { User, LoginResponse, LoginSuccessResponse, MfaRequiredResponse, MfaStatus, MfaSetup, MfaEnableResult } from '../models/user.model';
import { ApiResponse } from '../models/api-response.model';

const CSRF_STORAGE_KEY = 'csrfToken';

function isMfaRequired(data: LoginSuccessResponse | MfaRequiredResponse): data is MfaRequiredResponse {
  return (data as MfaRequiredResponse).mfaRequired === true;
}

@Injectable({ providedIn: 'root' })
export class AuthService {
  private _currentUser = signal<User | null>(null);
  private _isAuthenticated = signal<boolean>(false);

  readonly currentUser = this._currentUser.asReadonly();
  readonly isAuthenticated = this._isAuthenticated.asReadonly();

  /** Normaliza el usuario de la API (puede venir con `rol`/`nombre`) a la forma del modelo (`role`/`name`) */
  private normalizeUser(raw: any): User {
    const roleObj = raw?.role ?? raw?.rol;
    const orgObj = raw?.organizacion ?? raw?.organization;
    return {
      id: raw?.id,
      email: raw?.email ?? '',
      name: raw?.name ?? raw?.nombre ?? '',
      activo: raw?.activo ?? true,
      organizacionId: raw?.organizacionId ?? null,
      mustChangePassword: raw?.mustChangePassword ?? false,
      mfaEnabled: raw?.mfaEnabled ?? false,
      organizacion: orgObj
        ? {
            id: orgObj.id,
            nombre: orgObj.nombre ?? '',
            estado: orgObj.estado ?? 'ACTIVA',
            suscripcion: orgObj.suscripcion ?? null
          }
        : null,
      role: roleObj ? { id: roleObj.id, nombre: roleObj.nombre ?? '' } : { id: 0, nombre: '' }
    };
  }

  constructor(
    private apiService: ApiService,
    private router: Router,
    private brandingService: BrandingService
  ) {
    // Limpieza de versiones anteriores que guardaban el JWT en localStorage.
    localStorage.removeItem('token');
    this.checkStoredSession();
  }

  /**
   * Inicia sesión en la aplicación.
   * Puede devolver un reto MFA (SUPERADMIN) o la sesión ya establecida.
   */
  login(email: string, password: string): Observable<LoginResponse> {
    return this.apiService.post<LoginResponse>('/auth/login', { email, password }).pipe(
      map(response => {
        if (!response.success || !response.data) {
          throw new Error(response.message || 'Error al iniciar sesión');
        }
        if (isMfaRequired(response.data)) {
          return response.data;
        }
        return this.applySession(response.data);
      })
    );
  }

  /** Segundo paso del login: verifica el código TOTP / recuperación. */
  loginMfa(challengeToken: string, code: string): Observable<LoginResponse> {
    return this.apiService
      .post<LoginSuccessResponse>('/auth/login/mfa', { challengeToken, code })
      .pipe(
        map(response => {
          if (!response.success || !response.data) {
            throw new Error(response.message || 'Código inválido');
          }
          return this.applySession(response.data);
        })
      );
  }

  /** Guarda la sesión (usuario + CSRF) de una respuesta exitosa. */
  private applySession(data: LoginSuccessResponse): LoginSuccessResponse {
    const user = this.normalizeUser(data.user);

    localStorage.setItem(CSRF_STORAGE_KEY, data.csrfToken);
    localStorage.setItem('user', JSON.stringify(user));

    this._currentUser.set(user);
    this._isAuthenticated.set(true);

    this.loadBrandingForUser(user);

    return { ...data, user };
  }

  getMfaStatus(): Observable<ApiResponse<MfaStatus>> {
    return this.apiService.get<MfaStatus>('/auth/mfa/status');
  }

  setupMfa(): Observable<ApiResponse<MfaSetup>> {
    return this.apiService.post<MfaSetup>('/auth/mfa/setup', {});
  }

  enableMfa(code: string): Observable<ApiResponse<MfaEnableResult>> {
    return this.apiService.post<MfaEnableResult>('/auth/mfa/enable', { code });
  }

  disableMfa(password: string, code: string): Observable<ApiResponse<void>> {
    return this.apiService.post<void>('/auth/mfa/disable', { password, code });
  }

  /**
   * Obtiene el usuario actual desde el servidor
   */
  getCurrentUser(): Observable<User> {
    return this.apiService.get<User>('/auth/me').pipe(
      map(response => {
        if (response.success && response.data) {
          const user = this.normalizeUser(response.data);
          localStorage.setItem('user', JSON.stringify(user));
          this._currentUser.set(user);
          this._isAuthenticated.set(true);
          this.loadBrandingForUser(user);
          // Recupera/rota el token CSRF para esta sesión (p. ej. tras recargar).
          this.refreshCsrfToken().subscribe({ error: () => {} });
          return user;
        }
        throw new Error(response.message || 'Error al obtener usuario');
      })
    );
  }

  /**
   * Cambia la contraseña del usuario autenticado.
   * Al completarse, se limpia la marca de cambio obligatorio.
   */
  changePassword(currentPassword: string, newPassword: string): Observable<ApiResponse<void>> {
    return this.apiService
      .post<void>('/auth/change-password', { currentPassword, newPassword })
      .pipe(
        tap(() => {
          const user = this._currentUser();
          if (user) {
            const updated: User = { ...user, mustChangePassword: false };
            localStorage.setItem('user', JSON.stringify(updated));
            this._currentUser.set(updated);
          }
        })
      );
  }

  /**
   * Cierra sesión del usuario
   */
  logout(): void {
    // Invalida la cookie httpOnly en el servidor; no bloquea la navegación.
    this.apiService.post<void>('/auth/logout', {}).subscribe({ error: () => {} });
    localStorage.removeItem('user');
    localStorage.removeItem(CSRF_STORAGE_KEY);
    this._currentUser.set(null);
    this._isAuthenticated.set(false);
    // El login debe volver a la marca de la plataforma.
    this.brandingService.initPlatform();
    this.router.navigate(['/login']);
  }

  /**
   * Restaura la sesión desde el usuario guardado. La validez real la confirma
   * el servidor mediante la cookie httpOnly (GET /auth/me).
   */
  private checkStoredSession(): void {
    const storedUser = localStorage.getItem('user');

    if (storedUser) {
      try {
        const raw = JSON.parse(storedUser);
        const user = this.normalizeUser(raw);
        this._currentUser.set(user);
        this._isAuthenticated.set(true);

        this.getCurrentUser().subscribe({
          error: () => {
            this.logout();
          }
        });
      } catch {
        this.logout();
      }
    }
  }

  /** Solicita al backend un token CSRF nuevo y lo guarda para el interceptor. */
  private refreshCsrfToken(): Observable<string> {
    return this.apiService.get<{ csrfToken: string }>('/auth/csrf').pipe(
      map(response => {
        const csrfToken = response.data?.csrfToken;
        if (response.success && csrfToken) {
          localStorage.setItem(CSRF_STORAGE_KEY, csrfToken);
          return csrfToken;
        }
        throw new Error('No se pudo obtener el token CSRF');
      })
    );
  }

  private loadBrandingForUser(user: User): void {
    if (user.role?.nombre?.toUpperCase() === 'SUPERADMIN') {
      this.brandingService.initPlatform();
      return;
    }
    this.brandingService.loadForOrganization();
  }

  /**
   * Verifica si el usuario tiene un rol específico (comparación sin distinguir mayúsculas/minúsculas).
   */
  hasRole(role: string): boolean {
    const user = this._currentUser();
    const roleObj = user?.role;
    const userRole = roleObj?.nombre?.trim();
    if (!userRole || !role) return false;
    return userRole.toUpperCase() === role.toUpperCase();
  }

  isSuperadmin(): boolean {
    return this.hasRole('SUPERADMIN');
  }

  /** Ruta inicial según el rol del usuario. */
  homeRoute(): string {
    return this.isSuperadmin() ? '/platform/organizations' : '/dashboard';
  }
}
