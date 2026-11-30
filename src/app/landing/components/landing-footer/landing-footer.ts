import { Component } from '@angular/core';
import { RouterModule } from '@angular/router';
import { LANDING_CONFIG } from '../../config/landing.config';

@Component({
  selector: 'app-landing-footer',
  standalone: true,
  imports: [RouterModule],
  templateUrl: './landing-footer.html'
})
export class LandingFooter {
  readonly config = LANDING_CONFIG;
  readonly year = new Date().getFullYear();

  get whatsappUrl(): string {
    return `https://wa.me/${this.config.whatsappNumber}?text=${encodeURIComponent(this.config.whatsappMessage)}`;
  }
}
