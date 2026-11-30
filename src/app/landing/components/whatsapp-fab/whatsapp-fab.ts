import { Component } from '@angular/core';
import { LANDING_CONFIG } from '../../config/landing.config';

@Component({
  selector: 'app-whatsapp-fab',
  standalone: true,
  templateUrl: './whatsapp-fab.html'
})
export class WhatsappFab {
  readonly config = LANDING_CONFIG;

  get url(): string {
    return `https://wa.me/${this.config.whatsappNumber}?text=${encodeURIComponent(this.config.whatsappMessage)}`;
  }
}
