import { Component, OnInit, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { LANDING_CONFIG } from '../../config/landing.config';
import { SubscriptionService } from '../../../shared/services/subscription.service';

@Component({
  selector: 'app-pricing',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './pricing.html'
})
export class Pricing implements OnInit {
  readonly config = LANDING_CONFIG;
  private readonly subscriptionService = inject(SubscriptionService);

  readonly planMonto = signal<number | null>(null);
  readonly planMoneda = signal<string>(this.config.plan.currency || 'USD');

  ngOnInit(): void {
    this.subscriptionService.getPublicPlan().subscribe({
      next: (response) => {
        if (response.data) {
          this.planMonto.set(response.data.planMonto);
          this.planMoneda.set(response.data.planMoneda || 'USD');
        }
      },
      error: () => {
        // Si falla, se mantiene el precio de referencia del config.
      }
    });
  }

  get price(): number {
    return this.planMonto() ?? this.config.plan.price;
  }
}
