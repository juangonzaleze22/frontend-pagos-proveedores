import {
  ChangeDetectionStrategy,
  Component,
  PLATFORM_ID,
  WritableSignal,
  inject,
  signal
} from '@angular/core';
import { CommonModule, isPlatformBrowser } from '@angular/common';
import { LANDING_CONFIG } from '../../config/landing.config';

type DemoScreen =
  | 'dashboard'
  | 'locate'
  | 'registerProvider'
  | 'payment'
  | 'verification'
  | 'reports';

interface DemoNavItem {
  key: DemoScreen;
  label: string;
  icon: string;
}

@Component({
  selector: 'app-product-showcase',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './product-showcase.html',
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class ProductShowcase {
  readonly config = LANDING_CONFIG;
  readonly active = signal<DemoScreen>('dashboard');
  private readonly platformId = inject(PLATFORM_ID);

  readonly mainNav: DemoNavItem[] = [
    { key: 'dashboard', label: 'Resumen', icon: 'pi pi-th-large' },
    { key: 'locate', label: 'Proveedores', icon: 'pi pi-users' },
    { key: 'payment', label: 'Registrar pago', icon: 'pi pi-wallet' },
    { key: 'verification', label: 'Consultar pago', icon: 'pi pi-search' },
    { key: 'reports', label: 'Reportes', icon: 'pi pi-chart-bar' }
  ];

  readonly navItems: DemoNavItem[] = this.mainNav;

  readonly providers = ['Distribuidora El Sol', 'Ferretería Central', 'Suministros ABC'];
  readonly methods = ['Zelle', 'Transferencia', 'Pago Móvil', 'Efectivo'];
  readonly debts = [
    { id: 1042, label: 'Deuda #1042', amount: 1250 },
    { id: 1041, label: 'Deuda #1041', amount: 860 },
    { id: 1040, label: 'Deuda #1040', amount: 500 }
  ];

  readonly emisor = signal('María Pérez');
  readonly confirmation = signal('54892');
  readonly provider = signal(this.providers[0]);
  readonly method = signal(this.methods[0]);
  readonly currency = signal<'USD' | 'BS'>('USD');
  readonly debtId = signal(this.debts[0].id);
  readonly amount = signal<number | null>(1250);
  readonly amountBs = signal<number | null>(50000);
  readonly exchangeRate = signal<number | null>(40);
  readonly note = signal('');
  readonly receipt = signal(false);

  readonly touched = signal(false);
  readonly submitted = signal(false);
  readonly processed = signal(148);
  readonly lastPayment = signal<{
    id: number;
    emisor: string;
    provider: string;
    method: string;
    amountLabel: string;
  } | null>(null);

  readonly code = signal('');
  readonly verified = signal(false);
  readonly verifyTouched = signal(false);
  readonly verifiedPayment = signal<{
    code: string;
    emisor: string;
    provider: string;
    date: string;
    amount: number;
  } | null>(null);

  readonly providerQuery = signal('Distribuidora');
  readonly providerSearched = signal(false);

  readonly npName = signal('');
  readonly npRif = signal('');
  readonly npEmail = signal('');
  readonly npPhone = signal('');
  readonly npTouched = signal(false);
  readonly providerSaved = signal(false);

  constructor() {
    if (isPlatformBrowser(this.platformId)) {
      const tab = new URLSearchParams(window.location.search).get('tab');
      const valid = this.navItems.map((n) => n.key).concat(['registerProvider'] as DemoScreen[]);
      if (tab && (valid as string[]).includes(tab)) this.active.set(tab as DemoScreen);
    }
  }

  select(screen: DemoScreen): void {
    this.active.set(screen);
  }

  isNavActive(screen: DemoScreen): boolean {
    return this.active() === screen;
  }

  get headerTitle(): string {
    switch (this.active()) {
      case 'locate':
        return 'Localizar proveedor y pedidos';
      case 'registerProvider':
        return 'Registro de proveedores';
      case 'payment':
        return 'Registro de pago';
      case 'verification':
        return 'Consulta de pagos';
      case 'reports':
        return 'Reporte de pagos detallado';
      default:
        return 'Resumen';
    }
  }

  get headerSubtitle(): string {
    switch (this.active()) {
      case 'locate':
        return 'Búsqueda y gestión de proveedores';
      case 'registerProvider':
        return 'Dar de alta un nuevo proveedor';
      case 'payment':
        return 'Ingrese los detalles del nuevo pago recibido';
      case 'verification':
        return 'Localiza un pago registrado por su referencia';
      case 'reports':
        return 'Consulta el historial de deudas y pagos';
      default:
        return 'Bienvenido de nuevo, Supervisor';
    }
  }

  get confirmationOk(): boolean {
    return this.method() === 'Efectivo' || this.confirmation().length === 5;
  }

  get demoAccountValue(): string {
    switch (this.method()) {
      case 'Zelle':
        return 'elsol@email.com';
      case 'Pago Móvil':
        return '0414-1234567';
      default:
        return '0134-1234-56-1234567890';
    }
  }

  get paymentValid(): boolean {
    const amountOk =
      this.currency() === 'USD'
        ? (this.amount() ?? 0) > 0
        : (this.amountBs() ?? 0) > 0 && (this.exchangeRate() ?? 0) > 0;
    return this.emisor().trim().length > 0 && this.confirmationOk && amountOk;
  }

  get providerValid(): boolean {
    return this.npName().trim().length > 0 && this.npRif().trim().length > 0;
  }

  onTextInput(target: WritableSignal<string>, event: Event): void {
    target.set((event.target as HTMLInputElement).value);
  }

  onNumberInput(target: WritableSignal<number | null>, event: Event): void {
    const value = (event.target as HTMLInputElement).valueAsNumber;
    target.set(Number.isNaN(value) ? null : value);
  }

  onConfirmationInput(event: Event): void {
    this.confirmation.set((event.target as HTMLInputElement).value.replace(/\D/g, '').slice(0, 5));
  }

  onCodeInput(event: Event): void {
    this.code.set((event.target as HTMLInputElement).value.replace(/\D/g, '').slice(0, 5));
  }

  setMethod(value: string): void {
    this.method.set(value);
    if (value === 'Pago Móvil') this.currency.set('BS');
    else if (value === 'Zelle') this.currency.set('USD');
  }

  setCurrency(value: 'USD' | 'BS'): void {
    this.currency.set(value);
  }

  toggleReceipt(): void {
    this.receipt.update((v) => !v);
  }

  submitPayment(): void {
    this.touched.set(true);
    if (!this.paymentValid) return;
    const id = 1043 + Math.floor(Math.random() * 900);
    const amountLabel =
      this.currency() === 'USD'
        ? `$${(this.amount() ?? 0).toLocaleString('en-US')}`
        : `Bs ${(this.amountBs() ?? 0).toLocaleString('de-DE')}`;
    this.lastPayment.set({
      id,
      emisor: this.emisor() || 'Sin nombre',
      provider: this.provider(),
      method: this.method(),
      amountLabel
    });
    this.processed.update((n) => n + 1);
    this.submitted.set(true);
  }

  resetPaymentForm(): void {
    this.emisor.set('');
    this.confirmation.set('');
    this.provider.set(this.providers[0]);
    this.method.set(this.methods[0]);
    this.currency.set('USD');
    this.debtId.set(this.debts[0].id);
    this.amount.set(null);
    this.amountBs.set(null);
    this.exchangeRate.set(40);
    this.note.set('');
    this.receipt.set(false);
    this.touched.set(false);
    this.submitted.set(false);
  }

  verify(): void {
    this.verifyTouched.set(true);
    if (this.code().trim().length !== 5) return;
    this.verifiedPayment.set({
      code: this.code(),
      emisor: 'María Pérez',
      provider: 'Distribuidora El Sol',
      date: '12 nov 2026 · 10:30',
      amount: 1250
    });
    this.verified.set(true);
  }

  resetVerification(): void {
    this.code.set('');
    this.verified.set(false);
    this.verifyTouched.set(false);
    this.verifiedPayment.set(null);
  }

  searchProvider(): void {
    this.providerSearched.set(true);
  }

  saveProvider(): void {
    this.npTouched.set(true);
    if (!this.providerValid) return;
    this.providerSaved.set(true);
  }

  resetProviderForm(): void {
    this.npName.set('');
    this.npRif.set('');
    this.npEmail.set('');
    this.npPhone.set('');
    this.npTouched.set(false);
    this.providerSaved.set(false);
  }

  restart(): void {
    this.resetPaymentForm();
    this.resetVerification();
    this.resetProviderForm();
    this.providerSearched.set(false);
    this.providerQuery.set('Distribuidora');
    this.lastPayment.set(null);
    this.processed.set(148);
    this.active.set('dashboard');
  }
}
