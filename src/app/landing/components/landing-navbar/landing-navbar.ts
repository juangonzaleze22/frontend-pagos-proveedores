import { Component, HostListener, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { ThemeService } from '../../../shared/services/theme.service';
import { LANDING_CONFIG } from '../../config/landing.config';

@Component({
  selector: 'app-landing-navbar',
  standalone: true,
  imports: [CommonModule, RouterModule],
  templateUrl: './landing-navbar.html'
})
export class LandingNavbar {
  readonly config = LANDING_CONFIG;
  readonly theme = inject(ThemeService);
  readonly scrolled = signal(false);
  readonly menuOpen = signal(false);

  readonly links = [
    { label: 'Producto', href: '#demo' },
    { label: 'Funciones', href: '#funciones' },
    { label: 'Cómo funciona', href: '#como-funciona' },
    { label: 'Precios', href: '#precios' },
    { label: 'Preguntas', href: '#faq' }
  ];

  @HostListener('window:scroll')
  onScroll(): void {
    this.scrolled.set(window.scrollY > 12);
  }

  toggleMenu(): void {
    this.menuOpen.update((v) => !v);
  }

  closeMenu(): void {
    this.menuOpen.set(false);
  }

  toggleTheme(): void {
    this.theme.toggleTheme();
  }
}
