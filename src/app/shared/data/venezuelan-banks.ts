export interface VenezuelanBank {
  /** Código SUDEBAN/BCV de 4 dígitos usado en pago móvil y transferencias. */
  code: string;
  /** Nombre comercial corto. */
  name: string;
  /** Ruta pública del logo dentro de /public. */
  logo: string;
}

/**
 * Catálogo de bancos de Venezuela para pago móvil y transferencias.
 * Los logos están en `public/images/bancos/<codigo>.png`.
 */
export const VENEZUELAN_BANKS: VenezuelanBank[] = [
  { code: '0102', name: 'Banco de Venezuela', logo: 'images/bancos/0102.png' },
  { code: '0104', name: 'Banco Venezolano de Crédito', logo: 'images/bancos/0104.png' },
  { code: '0105', name: 'Mercantil', logo: 'images/bancos/0105.png' },
  { code: '0108', name: 'BBVA Provincial', logo: 'images/bancos/0108.png' },
  { code: '0114', name: 'Bancaribe', logo: 'images/bancos/0114.png' },
  { code: '0115', name: 'Banco Exterior', logo: 'images/bancos/0115.png' },
  { code: '0128', name: 'Banco Caroní', logo: 'images/bancos/0128.png' },
  { code: '0134', name: 'Banesco', logo: 'images/bancos/0134.png' },
  { code: '0137', name: 'Sofitasa', logo: 'images/bancos/0137.png' },
  { code: '0138', name: 'Banco Plaza', logo: 'images/bancos/0138.png' },
  { code: '0146', name: 'Bangente', logo: 'images/bancos/0146.png' },
  { code: '0151', name: 'BFC Banco Fondo Común', logo: 'images/bancos/0151.png' },
  { code: '0156', name: '100% Banco', logo: 'images/bancos/0156.png' },
  { code: '0157', name: 'DelSur', logo: 'images/bancos/0157.png' },
  { code: '0163', name: 'Banco del Tesoro', logo: 'images/bancos/0163.png' },
  { code: '0166', name: 'Banco Agrícola de Venezuela', logo: 'images/bancos/0166.png' },
  { code: '0168', name: 'Bancrecer', logo: 'images/bancos/0168.png' },
  { code: '0169', name: 'Mi Banco (R4)', logo: 'images/bancos/0169.png' },
  { code: '0171', name: 'Banco Activo', logo: 'images/bancos/0171.png' },
  { code: '0172', name: 'Bancamiga', logo: 'images/bancos/0172.png' },
  { code: '0173', name: 'Banco Internacional de Desarrollo', logo: 'images/bancos/0173.png' },
  { code: '0174', name: 'Banplus', logo: 'images/bancos/0174.png' },
  { code: '0175', name: 'Banco Digital de los Trabajadores', logo: 'images/bancos/0175.png' },
  { code: '0177', name: 'BANFANB', logo: 'images/bancos/0177.png' },
  { code: '0178', name: 'N58 Banco Digital', logo: 'images/bancos/0178.png' },
  { code: '0191', name: 'BNC Banco Nacional de Crédito', logo: 'images/bancos/0191.png' },
  { code: '0601', name: 'Instituto Municipal de Crédito Popular', logo: 'images/bancos/0601.png' }
];

/** Busca un banco por código (4 dígitos) o por nombre comercial. */
export function findBank(value: string | null | undefined): VenezuelanBank | undefined {
  const term = (value ?? '').trim();
  if (!term) return undefined;

  if (/^\d{4}$/.test(term)) {
    return VENEZUELAN_BANKS.find((bank) => bank.code === term);
  }

  const normalized = term.toLowerCase();
  return VENEZUELAN_BANKS.find((bank) => bank.name.toLowerCase() === normalized)
    ?? VENEZUELAN_BANKS.find((bank) => bank.name.toLowerCase().includes(normalized) || normalized.includes(bank.name.toLowerCase()));
}

/** Etiqueta legible "0134 · Banesco" a partir de un código o nombre guardado. */
export function bankDisplayLabel(value: string | null | undefined): string {
  const bank = findBank(value);
  if (bank) return `${bank.code} · ${bank.name}`;
  return (value ?? '').trim();
}
