import { Component, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { LANDING_CONFIG } from '../../config/landing.config';

@Component({
  selector: 'app-landing-contact',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './contact.html'
})
export class LandingContact {
  readonly config = LANDING_CONFIG;
  readonly submitted = signal(false);
  private readonly fb = inject(FormBuilder);

  readonly form = this.fb.group({
    name: ['', [Validators.required]],
    organization: ['', [Validators.required]],
    email: ['', [Validators.email]],
    phone: [''],
    message: ['']
  });

  get f() {
    return this.form.controls;
  }

  whatsappUrl(): string {
    return `https://wa.me/${this.config.whatsappNumber}?text=${encodeURIComponent(this.config.whatsappMessage)}`;
  }

  onSubmit(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    const v = this.form.getRawValue();
    const lines = [
      'Hola, quiero solicitar una demo de Gestión de Pagos.',
      '',
      `Nombre: ${v.name?.trim()}`,
      `Organización: ${v.organization?.trim()}`
    ];

    if (v.email?.trim()) lines.push(`Correo: ${v.email.trim()}`);
    if (v.phone?.trim()) lines.push(`Teléfono: ${v.phone.trim()}`);
    if (v.message?.trim()) lines.push('', `Mensaje: ${v.message.trim()}`);

    const url = `https://wa.me/${this.config.whatsappNumber}?text=${encodeURIComponent(lines.join('\n'))}`;
    if (typeof window !== 'undefined') {
      window.open(url, '_blank', 'noopener,noreferrer');
    }
    this.submitted.set(true);
  }
}
