import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';
import {
  CreateOrganizationPayload,
  CreateOrganizationResponse,
  OnboardingCredentials,
  OrganizationDetail,
  OrganizationListResponse,
  OrganizationStatus
} from '../models/organization.model';
import { ApiResponse } from '../models/api-response.model';

export interface OrganizationListParams {
  page?: number;
  limit?: number;
  search?: string;
  estado?: OrganizationStatus | '';
}

@Injectable({ providedIn: 'root' })
export class OrganizationService {
  private readonly baseUrl = `${environment.apiUrl}/superadmin/organizations`;

  constructor(private http: HttpClient) {}

  list(params: OrganizationListParams = {}): Observable<OrganizationListResponse> {
    let httpParams = new HttpParams();
    if (params.page) httpParams = httpParams.set('page', String(params.page));
    if (params.limit) httpParams = httpParams.set('limit', String(params.limit));
    if (params.search?.trim()) httpParams = httpParams.set('search', params.search.trim());
    if (params.estado) httpParams = httpParams.set('estado', params.estado);

    return this.http.get<OrganizationListResponse>(this.baseUrl, { params: httpParams });
  }

  getById(id: number): Observable<ApiResponse<OrganizationDetail>> {
    return this.http.get<ApiResponse<OrganizationDetail>>(`${this.baseUrl}/${id}`);
  }

  create(payload: CreateOrganizationPayload): Observable<CreateOrganizationResponse> {
    return this.http.post<CreateOrganizationResponse>(this.baseUrl, payload);
  }

  updateStatus(id: number, estado: OrganizationStatus): Observable<ApiResponse<any>> {
    return this.http.patch<ApiResponse<any>>(`${this.baseUrl}/${id}/status`, { estado });
  }

  getCredentials(id: number): Observable<ApiResponse<OnboardingCredentials>> {
    return this.http.get<ApiResponse<OnboardingCredentials>>(`${this.baseUrl}/${id}/credentials`);
  }

  resetAdminCredentials(id: number): Observable<ApiResponse<OnboardingCredentials>> {
    return this.http.post<ApiResponse<OnboardingCredentials>>(
      `${this.baseUrl}/${id}/admin/reset-credentials`,
      {}
    );
  }

  downloadCredentialsPdf(id: number): Observable<Blob> {
    return this.http.get(`${this.baseUrl}/${id}/credentials.pdf`, {
      responseType: 'blob'
    });
  }

  resetUserPassword(
    organizationId: number,
    userId: number
  ): Observable<ApiResponse<{ user: { id: number; nombre: string; email: string; rolNombre: string }; temporaryPassword: string }>> {
    return this.http.post<
      ApiResponse<{
        user: { id: number; nombre: string; email: string; rolNombre: string };
        temporaryPassword: string;
      }>
    >(`${this.baseUrl}/${organizationId}/users/${userId}/reset-password`, {});
  }
}
