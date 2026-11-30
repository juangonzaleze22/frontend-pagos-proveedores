import { Component, OnInit, PLATFORM_ID, inject } from '@angular/core';
import { DOCUMENT, CommonModule, isPlatformBrowser } from '@angular/common';
import { Title, Meta } from '@angular/platform-browser';
import { LandingNavbar } from './components/landing-navbar/landing-navbar';
import { Hero } from './components/hero/hero';
import { PainPoints } from './components/pain-points/pain-points';
import { HowItWorks } from './components/how-it-works/how-it-works';
import { ProductShowcase } from './components/product-showcase/product-showcase';
import { FeaturesGrid } from './components/features-grid/features-grid';
import { Audience } from './components/audience/audience';
import { Pricing } from './components/pricing/pricing';
import { LandingFaq } from './components/faq/faq';
import { LandingContact } from './components/contact/contact';
import { LandingFooter } from './components/landing-footer/landing-footer';
import { WhatsappFab } from './components/whatsapp-fab/whatsapp-fab';
import { LANDING_CONFIG } from './config/landing.config';

@Component({
  selector: 'app-landing',
  standalone: true,
  imports: [
    CommonModule,
    LandingNavbar,
    Hero,
    PainPoints,
    HowItWorks,
    ProductShowcase,
    FeaturesGrid,
    Audience,
    Pricing,
    LandingFaq,
    LandingContact,
    LandingFooter,
    WhatsappFab
  ],
  templateUrl: './landing.html',
  styleUrl: './landing.scss'
})
export class Landing implements OnInit {
  readonly config = LANDING_CONFIG;
  private readonly title = inject(Title);
  private readonly meta = inject(Meta);
  private readonly document = inject(DOCUMENT);
  private readonly platformId = inject(PLATFORM_ID);

  ngOnInit(): void {
    this.applySeo();
  }

  private applySeo(): void {
    const description =
      'Centraliza proveedores, pedidos, deudas y abonos en bolívares o dólares. Adjunta comprobantes, consulta saldos y genera reportes PDF desde una sola plataforma.';
    const title = `${this.config.brandName} · Cuentas por pagar bajo control`;

    this.title.setTitle(title);
    this.meta.updateTag({ name: 'description', content: description });
    this.meta.updateTag({ property: 'og:title', content: title });
    this.meta.updateTag({ property: 'og:description', content: description });
    this.meta.updateTag({ property: 'og:type', content: 'website' });
    this.meta.updateTag({ name: 'twitter:card', content: 'summary_large_image' });
    this.meta.updateTag({ name: 'twitter:title', content: title });
    this.meta.updateTag({ name: 'twitter:description', content: description });

    if (isPlatformBrowser(this.platformId) && this.document?.head) {
      this.injectJsonLd();
    }
  }

  private injectJsonLd(): void {
    const id = 'landing-jsonld';
    if (this.document.getElementById(id)) return;

    const data = {
      '@context': 'https://schema.org',
      '@type': 'SoftwareApplication',
      name: this.config.brandName,
      applicationCategory: 'BusinessApplication',
      operatingSystem: 'Web',
      description:
        'Plataforma para registrar proveedores, deudas y abonos en bolívares o dólares, adjuntar comprobantes y consultar reportes de cuentas por pagar.',
      featureList: [
        'Proveedores, pedidos y deudas',
        'Pagos en bolívares y dólares',
        'Comprobantes por abono',
        'Saldos a favor',
        'Reportes PDF',
        'Usuarios por rol'
      ],
      offers: {
        '@type': 'Offer',
        price: this.config.plan.price,
        priceCurrency: this.config.plan.currency
      }
    };

    const script = this.document.createElement('script');
    script.id = id;
    script.type = 'application/ld+json';
    script.textContent = JSON.stringify(data);
    this.document.head.appendChild(script);
  }
}
