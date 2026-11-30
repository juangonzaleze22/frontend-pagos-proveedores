import { Component } from '@angular/core';
import { LANDING_CONFIG } from '../../config/landing.config';

@Component({
  selector: 'app-landing-faq',
  standalone: true,
  imports: [],
  templateUrl: './faq.html'
})
export class LandingFaq {
  readonly config = LANDING_CONFIG;
}
