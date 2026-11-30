import { Injectable } from '@angular/core';
import { Observable, map, of, catchError } from 'rxjs';
import { ApiService } from './api.service';
import { ApiResponse } from '../models/api-response.model';

export interface UserListItem {
  id: number;
  nombre: string;
  email: string;
  activo?: boolean;
  organizacionId?: number | null;
  rol: { id: number; nombre: string };
  createdAt?: string;
}

export interface CreateUserPayload {
  nombre: string;
  email: string;
  rolNombre: 'ADMINISTRADOR' | 'SUPERVISOR' | 'CAJERO';
  password?: string;
}

export interface UpdateUserPayload {
  nombre?: string;
  rolNombre?: 'ADMINISTRADOR' | 'SUPERVISOR' | 'CAJERO';
  activo?: boolean;
}

@Injectable({ providedIn: 'root' })
export class UserService {
  constructor(private apiService: ApiService) {}

  /**
   * Lista todos los usuarios de la organización (opcionalmente filtrados por rol)
   */
  listUsers(role?: string): Observable<UserListItem[]> {
    const params: Record<string, any> = {};
    if (role) params['role'] = role;

    return this.apiService.get<UserListItem[]>('/users', params).pipe(
      map(response => {
        if (response.success && response.data) {
          return Array.isArray(response.data) ? response.data : [];
        }
        return [];
      }),
      catchError(() => of([]))
    );
  }

  /**
   * Lista los cajeros (usuarios con rol CAJERO)
   */
  listCashiers(): Observable<UserListItem[]> {
    return this.listUsers('CAJERO');
  }

  createUser(payload: CreateUserPayload): Observable<ApiResponse<{ user: UserListItem; temporaryPassword?: string }>> {
    return this.apiService.post<{ user: UserListItem; temporaryPassword?: string }>('/users', payload);
  }

  updateUser(id: number, payload: UpdateUserPayload): Observable<ApiResponse<UserListItem>> {
    // ApiService no expone PATCH; usamos POST semántico vía método dedicado.
    return this.apiService.patch<UserListItem>(`/users/${id}`, payload);
  }

  resetPassword(id: number): Observable<ApiResponse<{ temporaryPassword: string }>> {
    return this.apiService.post<{ temporaryPassword: string }>(`/users/${id}/reset-password`, {});
  }
}
