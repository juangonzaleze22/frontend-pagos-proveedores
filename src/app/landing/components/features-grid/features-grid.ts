import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { LANDING_CONFIG } from '../../config/landing.config';

@Component({
  selector: 'app-features-grid',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './features-grid.html'
})
export class FeaturesGrid {
  readonly config = LANDING_CONFIG;

  readonly tones: Record<string, string> = {
    blue: 'bg-primary/10 text-primary',
    indigo: 'bg-indigo-100 dark:bg-indigo-900/30 text-indigo-600 dark:text-indigo-400',
    green: 'bg-green-100 dark:bg-green-900/30 text-green-600 dark:text-green-400',
    orange: 'bg-orange-100 dark:bg-orange-900/30 text-orange-600 dark:text-orange-400',
    purple: 'bg-purple-100 dark:bg-purple-900/30 text-purple-600 dark:text-purple-400',
    red: 'bg-red-100 dark:bg-red-900/30 text-red-600 dark:text-red-400'
  };
}
