import { Component, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { ToastModule } from 'primeng/toast';
import { ButtonModule } from 'primeng/button';
import { AuthContext } from '../../contexts/auth.context';
import { BrandingService } from '../../shared/services/branding.service';

@Component({
  selector: 'app-platform-layout',
  standalone: true,
  imports: [CommonModule, RouterModule, ToastModule, ButtonModule],
  templateUrl: './platform-layout.html',
  styleUrl: './platform-layout.scss'
})
export class PlatformLayout {
  sidebarVisible = signal(false);

  constructor(
    public authContext: AuthContext,
    public branding: BrandingService
  ) {}

  get userName(): string {
    return this.authContext.user()?.name || this.authContext.user()?.email || 'Superadmin';
  }

  get userInitials(): string {
    return this.userName
      .split(' ')
      .map((part) => part[0])
      .join('')
      .toUpperCase()
      .slice(0, 2);
  }

  toggleSidebar(): void {
    this.sidebarVisible.set(!this.sidebarVisible());
  }

  closeSidebar(): void {
    this.sidebarVisible.set(false);
  }

  logout(): void {
    this.authContext.logout();
  }
}
