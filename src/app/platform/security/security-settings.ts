import { Component, OnInit, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { MessageService } from 'primeng/api';
import { ButtonModule } from 'primeng/button';
import { InputTextModule } from 'primeng/inputtext';
import { TagModule } from 'primeng/tag';
import { ToastModule } from 'primeng/toast';
import { AuthService } from '../../shared/services/auth.service';
import { MfaSetup, MfaStatus } from '../../shared/models/user.model';

@Component({
  selector: 'app-security-settings',
  standalone: true,
  imports: [CommonModule, FormsModule, ButtonModule, InputTextModule, TagModule, ToastModule],
  providers: [MessageService],
  templateUrl: './security-settings.html'
})
export class SecuritySettings implements OnInit {
  private authService = inject(AuthService);
  private messageService = inject(MessageService);

  status = signal<MfaStatus | null>(null);
  loading = signal(false);
  setup = signal<MfaSetup | null>(null);
  recoveryCodes = signal<string[]>([]);

  enableCode = '';
  disablePassword = '';
  disableCode = '';

  ngOnInit(): void {
    this.loadStatus();
  }

  loadStatus(): void {
    this.loading.set(true);
    this.authService.getMfaStatus().subscribe({
      next: (response) => {
        this.status.set(response.data ?? null);
        this.loading.set(false);
      },
      error: (error) => {
        this.loading.set(false);
        this.toast('error', 'Error', error?.message || 'No se pudo cargar el estado de MFA');
      }
    });
  }

  startSetup(): void {
    this.loading.set(true);
    this.recoveryCodes.set([]);
    this.authService.setupMfa().subscribe({
      next: (response) => {
        this.setup.set(response.data ?? null);
        this.loading.set(false);
      },
      error: (error) => {
        this.loading.set(false);
        this.toast('error', 'Error', error?.message || 'No se pudo iniciar la configuración');
      }
    });
  }

  cancelSetup(): void {
    this.setup.set(null);
    this.enableCode = '';
  }

  confirmEnable(): void {
    const code = this.enableCode.trim();
    if (!code || this.loading()) return;

    this.loading.set(true);
    this.authService.enableMfa(code).subscribe({
      next: (response) => {
        this.loading.set(false);
        this.recoveryCodes.set(response.data?.recoveryCodes ?? []);
        this.setup.set(null);
        this.enableCode = '';
        this.loadStatus();
        this.toast('success', 'MFA activado', 'Guarda los códigos de recuperación en un lugar seguro.');
      },
      error: (error) => {
        this.loading.set(false);
        this.toast('error', 'Código inválido', error?.message || 'No se pudo activar MFA');
      }
    });
  }

  disableMfa(): void {
    if (!this.disablePassword || !this.disableCode || this.loading()) return;

    this.loading.set(true);
    this.authService.disableMfa(this.disablePassword, this.disableCode).subscribe({
      next: () => {
        this.loading.set(false);
        this.disablePassword = '';
        this.disableCode = '';
        this.recoveryCodes.set([]);
        this.loadStatus();
        this.toast('success', 'MFA desactivado', 'La verificación en dos pasos fue desactivada.');
      },
      error: (error) => {
        this.loading.set(false);
        this.toast('error', 'Error', error?.message || 'No se pudo desactivar MFA');
      }
    });
  }

  copy(value: string): void {
    if (!value) return;
    navigator.clipboard?.writeText(value).then(
      () => this.toast('success', 'Copiado', 'Contenido copiado al portapapeles.'),
      () => this.toast('warn', 'No se pudo copiar', 'Copia el texto manualmente.')
    );
  }

  private toast(severity: 'success' | 'error' | 'warn', summary: string, detail: string): void {
    this.messageService.add({ severity, summary, detail });
  }
}
