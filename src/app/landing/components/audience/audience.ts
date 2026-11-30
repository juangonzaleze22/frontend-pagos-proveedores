import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { LANDING_CONFIG } from '../../config/landing.config';

@Component({
  selector: 'app-audience',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './audience.html'
})
export class Audience {
  readonly config = LANDING_CONFIG;
}
