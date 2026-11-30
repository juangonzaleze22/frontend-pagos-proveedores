import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { LANDING_CONFIG } from '../../config/landing.config';

@Component({
  selector: 'app-pricing',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './pricing.html'
})
export class Pricing {
  readonly config = LANDING_CONFIG;
}
