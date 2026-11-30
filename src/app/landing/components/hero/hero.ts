import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MockScreen } from '../mock-screen/mock-screen';
import { LANDING_CONFIG } from '../../config/landing.config';

@Component({
  selector: 'app-hero',
  standalone: true,
  imports: [CommonModule, MockScreen],
  templateUrl: './hero.html'
})
export class Hero {
  readonly config = LANDING_CONFIG;
}
