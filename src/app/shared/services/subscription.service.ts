import { Injectable, signal } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable, tap } from 'rxjs';
import { environment } from '../../../environments/environment';
import { ApiResponse } from '../models/api-response.model';
import {
  CreateSubscriptionPaymentPayload,
  OrganizationSubscriptionData,
  PlatformSettings,
  SubscriptionListResponse,
  SubscriptionPayment,
  SubscriptionPaymentMethod,
  SubscriptionPaymentsResponse,
  SubscriptionSummary
} from '../models/subscription.model';

@Injectable({ providedIn: 'root' })
export class SubscriptionService {
  private readonly orgUrl = `${environment.apiUrl}/subscription`;
  private readonly adminUrl = `${environment.apiUrl}/superadmin`;

  private readonly summaryState = signal<SubscriptionSummary | null>(null);
  readonly summary = this.summaryState.asReadonly();

  constructor(private http: HttpClient) {}

  setSummary(summary: SubscriptionSummary | null): void {
    this.summaryState.set(summary);
  }

  getOrganizationSubscription(page = 1, limit = 20): Observable<ApiResponse<OrganizationSubscriptionData>> {
    const params = new HttpParams().set('page', String(page)).set('limit', String(limit));
    return this.http
      .get<ApiResponse<OrganizationSubscriptionData>>(this.orgUrl, { params })
      .pipe(tap((response) => response.data?.resumen && this.setSummary(response.data.resumen)));
  }

  /** Plan configurado por el superadmin, expuesto públicamente para la landing. */
  getPublicPlan(): Observable<
    ApiResponse<{ planMonto: number; planMoneda: string; planDiasGracia: number; planDiasAviso: number }>
  > {
    return this.http.get<
      ApiResponse<{ planMonto: number; planMoneda: string; planDiasGracia: number; planDiasAviso: number }>
    >(`${this.orgUrl}/plan`);
  }

  /** Obtiene la tasa oficial del BCV en tiempo real. */
  getBcvRate(): Observable<ApiResponse<{ value: number; source: string; date: string | null }>> {
    return this.http.get<ApiResponse<{ value: number; source: string; date: string | null }>>(
      `${this.orgUrl}/bcv-rate`
    );
  }

  uploadPayment(payload: CreateSubscriptionPaymentPayload): Observable<ApiResponse<{ payment: SubscriptionPayment; resumen: SubscriptionSummary }>> {
    const formData = new FormData();
    formData.append('monto', String(payload.monto));
    formData.append('fechaPago', payload.fechaPago);
    formData.append('metodo', payload.metodo);
    formData.append('metodoPagoId', String(payload.metodoPagoId));
    if (payload.referencia) formData.append('referencia', payload.referencia);
    if (payload.nota) formData.append('nota', payload.nota);
    (payload.comprobantes || []).forEach((file) => formData.append('comprobantes', file));

    return this.http
      .post<ApiResponse<{ payment: SubscriptionPayment; resumen: SubscriptionSummary }>>(
        `${this.orgUrl}/payments`,
        formData
      )
      .pipe(
        tap((response) => {
          if (response.data?.resumen) this.setSummary(response.data.resumen);
        })
      );
  }

  listOrganizationPayments(page = 1, limit = 20): Observable<ApiResponse<SubscriptionPayment[]>> {
    const params = new HttpParams().set('page', String(page)).set('limit', String(limit));
    return this.http.get<ApiResponse<SubscriptionPayment[]>>(`${this.orgUrl}/payments`, { params });
  }

  // ===== Superadmin =====

  listSubscriptions(params: {
    page?: number;
    limit?: number;
    search?: string;
    estado?: string;
  } = {}): Observable<SubscriptionListResponse> {
    let httpParams = new HttpParams();
    if (params.page) httpParams = httpParams.set('page', String(params.page));
    if (params.limit) httpParams = httpParams.set('limit', String(params.limit));
    if (params.search?.trim()) httpParams = httpParams.set('search', params.search.trim());
    if (params.estado) httpParams = httpParams.set('estado', params.estado);
    return this.http.get<SubscriptionListResponse>(`${this.adminUrl}/subscriptions`, {
      params: httpParams
    });
  }

  listPayments(params: {
    page?: number;
    limit?: number;
    estado?: string;
    search?: string;
  } = {}): Observable<SubscriptionPaymentsResponse> {
    let httpParams = new HttpParams();
    if (params.page) httpParams = httpParams.set('page', String(params.page));
    if (params.limit) httpParams = httpParams.set('limit', String(params.limit));
    if (params.estado) httpParams = httpParams.set('estado', params.estado);
    if (params.search?.trim()) httpParams = httpParams.set('search', params.search.trim());
    return this.http.get<SubscriptionPaymentsResponse>(`${this.adminUrl}/subscriptions/payments`, {
      params: httpParams
    });
  }

  approvePayment(id: number): Observable<ApiResponse<{ payment: SubscriptionPayment; resumen: SubscriptionSummary }>> {
    return this.http.post<ApiResponse<{ payment: SubscriptionPayment; resumen: SubscriptionSummary }>>(
      `${this.adminUrl}/subscriptions/payments/${id}/approve`,
      {}
    );
  }

  rejectPayment(id: number, motivo: string): Observable<ApiResponse<{ payment: SubscriptionPayment; resumen: SubscriptionSummary }>> {
    return this.http.post<ApiResponse<{ payment: SubscriptionPayment; resumen: SubscriptionSummary }>>(
      `${this.adminUrl}/subscriptions/payments/${id}/reject`,
      { motivo }
    );
  }

  listPaymentMethods(): Observable<ApiResponse<SubscriptionPaymentMethod[]>> {
    return this.http.get<ApiResponse<SubscriptionPaymentMethod[]>>(
      `${this.adminUrl}/payment-methods`
    );
  }

  updatePaymentMethods(
    metodos: {
      tipo: string;
      banco?: string;
      cuenta?: string;
      titular?: string;
      cedula?: string;
      telefono?: string;
      email?: string;
      instrucciones?: string;
      activo?: boolean;
    }[]
  ): Observable<ApiResponse<SubscriptionPaymentMethod[]>> {
    return this.http.put<ApiResponse<SubscriptionPaymentMethod[]>>(
      `${this.adminUrl}/payment-methods`,
      { metodos }
    );
  }

  getPlatformSettings(): Observable<ApiResponse<PlatformSettings>> {
    return this.http.get<ApiResponse<PlatformSettings>>(
      `${this.adminUrl}/platform-settings`
    );
  }

  updatePlatformSettings(
    data: Partial<PlatformSettings>
  ): Observable<ApiResponse<PlatformSettings>> {
    return this.http.put<ApiResponse<PlatformSettings>>(
      `${this.adminUrl}/platform-settings`,
      data
    );
  }

  syncBcvRate(): Observable<
    ApiResponse<PlatformSettings & { source?: string; fecha?: string | null }>
  > {
    return this.http.post<
      ApiResponse<PlatformSettings & { source?: string; fecha?: string | null }>
    >(`${this.adminUrl}/platform-settings/sync-rate`, {});
  }

  getOrganizationSubscriptionForAdmin(id: number): Observable<ApiResponse<OrganizationSubscriptionData>> {
    return this.http.get<ApiResponse<OrganizationSubscriptionData>>(
      `${this.adminUrl}/organizations/${id}/subscription`
    );
  }

  updateOrganizationSubscription(
    id: number,
    data: {
      monto?: number;
      moneda?: string;
      fechaProximoPago?: string;
      diasGracia?: number;
      diasAviso?: number;
    }
  ): Observable<ApiResponse<SubscriptionSummary>> {
    return this.http.put<ApiResponse<SubscriptionSummary>>(
      `${this.adminUrl}/organizations/${id}/subscription`,
      data
    );
  }
}
