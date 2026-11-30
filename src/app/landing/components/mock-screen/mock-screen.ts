import {
  ChangeDetectionStrategy,
  Component,
  OnDestroy,
  OnInit,
  PLATFORM_ID,
  inject,
  signal
} from '@angular/core';
import { CommonModule, isPlatformBrowser } from '@angular/common';
import { LANDING_CONFIG } from '../../config/landing.config';

@Component({
  selector: 'app-mock-screen',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './mock-screen.html',
  styleUrl: './mock-screen.scss',
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class MockScreen implements OnInit, OnDestroy {
  readonly config = LANDING_CONFIG;
  private readonly platformId = inject(PLATFORM_ID);
  private timer?: ReturnType<typeof setInterval>;

  readonly processed = signal(0);
  readonly suppliers = signal(0);
  readonly debt = signal(0);

  ngOnInit(): void {
    if (!isPlatformBrowser(this.platformId)) {
      this.setFinal();
      return;
    }
    const reduce = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    if (reduce) {
      this.setFinal();
      return;
    }
    this.animateCounters();
  }

  ngOnDestroy(): void {
    if (this.timer) clearInterval(this.timer);
  }

  formatUsd(value: number): string {
    return `$${new Intl.NumberFormat('de-DE', {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2
    }).format(value)}`;
  }

  private setFinal(): void {
    this.processed.set(this.config.stats.processedPayments);
    this.suppliers.set(this.config.stats.totalSuppliers);
    this.debt.set(this.config.stats.totalDebt);
  }

  private animateCounters(): void {
    const targets = this.config.stats;
    const duration = 1100;
    const step = 30;
    let elapsed = 0;
    this.timer = setInterval(() => {
      elapsed += step;
      const t = Math.min(elapsed / duration, 1);
      const eased = 1 - Math.pow(1 - t, 3);
      this.processed.set(Math.round(targets.processedPayments * eased));
      this.suppliers.set(Math.round(targets.totalSuppliers * eased));
      this.debt.set(Math.round(targets.totalDebt * eased));
      if (t >= 1 && this.timer) {
        clearInterval(this.timer);
        this.timer = undefined;
      }
    }, step);
  }
}
