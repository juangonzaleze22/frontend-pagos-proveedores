import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { LANDING_CONFIG } from '../../config/landing.config';

@Component({
  selector: 'app-pain-points',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './pain-points.html'
})
export class PainPoints {
  readonly config = LANDING_CONFIG;
}
