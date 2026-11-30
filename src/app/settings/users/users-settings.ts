import { Component, OnInit, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { MessageService } from 'primeng/api';
import { TableModule } from 'primeng/table';
import { ButtonModule } from 'primeng/button';
import { DialogModule } from 'primeng/dialog';
import { InputTextModule } from 'primeng/inputtext';
import { SelectModule } from 'primeng/select';
import { TagModule } from 'primeng/tag';
import { ToastModule } from 'primeng/toast';
import { TooltipModule } from 'primeng/tooltip';
import { AppHeader } from '../../shared/components/layout/app-header/app-header';
import { PageContainer } from '../../shared/components/layout/page-container/page-container';
import { UserListItem, UserService } from '../../shared/services/user.service';
import { AuthService } from '../../shared/services/auth.service';

type OrgRole = 'ADMINISTRADOR' | 'SUPERVISOR' | 'CAJERO';

@Component({
  selector: 'app-users-settings',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    AppHeader,
    PageContainer,
    TableModule,
    ButtonModule,
    DialogModule,
    InputTextModule,
    SelectModule,
    TagModule,
    ToastModule,
    TooltipModule
  ],
  providers: [MessageService],
  templateUrl: './users-settings.html',
  styleUrl: './users-settings.scss'
})
export class UsersSettings implements OnInit {
  private userService = inject(UserService);
  private authService = inject(AuthService);
  private messageService = inject(MessageService);

  users = signal<UserListItem[]>([]);
  loading = signal(false);
  saving = signal(false);

  formVisible = false;
  editingId = signal<number | null>(null);
  form = this.emptyForm();

  temporaryPassword = signal<string | null>(null);
  passwordDialogVisible = false;

  roleOptions: { label: string; value: OrgRole }[] = [
    { label: 'Administrador', value: 'ADMINISTRADOR' },
    { label: 'Supervisor', value: 'SUPERVISOR' },
    { label: 'Cajero', value: 'CAJERO' }
  ];

  ngOnInit(): void {
    this.load();
  }

  private emptyForm(): { nombre: string; email: string; rolNombre: OrgRole; password: string } {
    return { nombre: '', email: '', rolNombre: 'CAJERO', password: '' };
  }

  load(): void {
    this.loading.set(true);
    this.userService.listUsers().subscribe({
      next: (users) => {
        this.users.set(users);
        this.loading.set(false);
      },
      error: () => {
        this.loading.set(false);
        this.messageService.add({
          severity: 'error',
          summary: 'Error',
          detail: 'No se pudieron cargar los usuarios'
        });
      }
    });
  }

  openCreate(): void {
    this.editingId.set(null);
    this.form = this.emptyForm();
    this.formVisible = true;
  }

  openEdit(user: UserListItem): void {
    this.editingId.set(user.id);
    this.form = {
      nombre: user.nombre,
      email: user.email,
      rolNombre: (user.rol?.nombre as OrgRole) || 'CAJERO',
      password: ''
    };
    this.formVisible = true;
  }

  submit(): void {
    if (this.saving()) return;
    if (!this.form.nombre.trim()) {
      this.messageService.add({ severity: 'warn', summary: 'Datos incompletos', detail: 'El nombre es obligatorio.' });
      return;
    }

    const id = this.editingId();
    this.saving.set(true);

    if (id) {
      this.userService.updateUser(id, {
        nombre: this.form.nombre.trim(),
        rolNombre: this.form.rolNombre
      }).subscribe({
        next: () => {
          this.saving.set(false);
          this.formVisible = false;
          this.messageService.add({ severity: 'success', summary: 'Actualizado', detail: 'Usuario actualizado' });
          this.load();
        },
        error: (error) => this.onError(error)
      });
      return;
    }

    if (!this.form.email.trim()) {
      this.saving.set(false);
      this.messageService.add({ severity: 'warn', summary: 'Datos incompletos', detail: 'El email es obligatorio.' });
      return;
    }

    this.userService.createUser({
      nombre: this.form.nombre.trim(),
      email: this.form.email.trim(),
      rolNombre: this.form.rolNombre,
      password: this.form.password.trim() || undefined
    }).subscribe({
      next: (response) => {
        this.saving.set(false);
        this.formVisible = false;
        this.messageService.add({ severity: 'success', summary: 'Creado', detail: 'Usuario creado correctamente' });
        const temp = response.data?.temporaryPassword;
        if (temp) {
          this.temporaryPassword.set(temp);
          this.passwordDialogVisible = true;
        }
        this.load();
      },
      error: (error) => this.onError(error)
    });
  }

  toggleActive(user: UserListItem): void {
    const current = this.authService.currentUser();
    if (user.id === current?.id && user.activo) {
      this.messageService.add({
        severity: 'warn',
        summary: 'No permitido',
        detail: 'No puedes desactivar tu propio usuario.'
      });
      return;
    }

    this.userService.updateUser(user.id, { activo: !user.activo }).subscribe({
      next: () => {
        this.messageService.add({
          severity: 'success',
          summary: 'Actualizado',
          detail: user.activo ? 'Usuario desactivado' : 'Usuario activado'
        });
        this.load();
      },
      error: (error) => this.onError(error)
    });
  }

  resetPassword(user: UserListItem): void {
    if (!confirm(`¿Restablecer la contraseña de ${user.nombre}?`)) return;

    this.userService.resetPassword(user.id).subscribe({
      next: (response) => {
        const temp = response.data?.temporaryPassword;
        if (temp) {
          this.temporaryPassword.set(temp);
          this.passwordDialogVisible = true;
        }
      },
      error: (error) => this.onError(error)
    });
  }

  copy(value: string | null): void {
    if (!value) return;
    navigator.clipboard?.writeText(value).then(
      () => this.messageService.add({ severity: 'success', summary: 'Copiado', detail: 'Contraseña copiada' }),
      () => this.messageService.add({ severity: 'warn', summary: 'No disponible', detail: 'Copia manualmente la contraseña' })
    );
  }

  private onError(error: any): void {
    this.saving.set(false);
    this.messageService.add({
      severity: 'error',
      summary: 'Error',
      detail: error?.message || 'No se pudo completar la operación'
    });
  }
}
