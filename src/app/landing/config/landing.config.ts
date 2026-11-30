export type MockVariant = 'dashboard' | 'payment' | 'verification' | 'reports';

export interface LandingFeatureGroup {
  icon: string;
  title: string;
  description: string;
  tone: 'blue' | 'indigo' | 'green' | 'orange' | 'purple' | 'red';
  items: string[];
}

export interface LandingStep {
  icon: string;
  title: string;
  description: string;
}

export interface LandingFaq {
  question: string;
  answer: string;
}

export interface LandingSegment {
  icon: string;
  title: string;
  description: string;
}

export interface LandingBenefit {
  icon: string;
  title: string;
  description: string;
}

export interface LandingShowcase {
  key: MockVariant;
  label: string;
  icon: string;
  caption: string;
}

export interface LandingPainPoint {
  icon: string;
  title: string;
  description: string;
  solution: string;
}

export interface LandingProof {
  icon: string;
  label: string;
}

export const LANDING_CONFIG = {
  brandName: 'Gestión de Pagos',
  tagline: 'Tus cuentas por pagar, bajo control',
  loginRoute: '/login',

  whatsappNumber: '584120000000',
  contactEmail: 'contacto@tudominio.com',
  whatsappMessage:
    'Hola, quiero conocer Gestión de Pagos y agendar una demostración para mi organización.',

  hero: {
    eyebrow: 'Cuentas por pagar para operaciones en Venezuela',
    title: 'Cada proveedor, cada deuda y cada pago.',
    accent: 'En una sola vista.',
    subtitle:
      'Centraliza pedidos y abonos en bolívares o dólares, adjunta comprobantes y consulta saldos actualizados sin perseguir planillas ni capturas por WhatsApp.',
    primaryCta: 'Explorar la demo',
    secondaryCta: 'Solicitar demo guiada',
    note: 'Demo interactiva, sin registro · Datos de ejemplo',
    proof: [
      { icon: 'pi pi-wallet', label: 'Pago Móvil · Transferencia · Zelle · Efectivo' },
      { icon: 'pi pi-file-pdf', label: 'Reportes PDF con tu marca' },
      { icon: 'pi pi-shield', label: 'Acceso por roles' }
    ] as LandingProof[]
  },

  stats: {
    pendingPayments: 12,
    processedPayments: 148,
    totalSuppliers: 36,
    totalDebt: 12450
  },

  painPoints: [
    {
      icon: 'pi pi-table',
      title: 'El saldo vive en tres sitios',
      description:
        'Una planilla, una libreta y el último mensaje de WhatsApp. Nadie sabe con certeza cuánto se debe ni cuál cifra es la correcta.',
      solution: 'Una sola cuenta por proveedor, con deudas, abonos y saldo actualizado.'
    },
    {
      icon: 'pi pi-paperclip',
      title: 'El comprobante aparece tarde',
      description:
        'Cuando hay que demostrar un pago, la captura está perdida entre conversaciones o ya nadie recuerda quién lo registró.',
      solution: 'Cada abono conserva su comprobante, referencia, usuario y fecha.'
    },
    {
      icon: 'pi pi-calculator',
      title: 'Cuadrar Bs y USD consume tiempo',
      description:
        'Convertir montos, aplicar la tasa y revisar saldos a mano abre la puerta a diferencias que terminan en reclamos.',
      solution: 'Registra la tasa utilizada y deja que el sistema mantenga los montos ordenados.'
    }
  ] as LandingPainPoint[],

  steps: [
    {
      icon: 'pi pi-building',
      title: 'Registra proveedor y deuda',
      description:
        'Crea la ficha del proveedor, su pedido y las condiciones de pago con vencimiento.'
    },
    {
      icon: 'pi pi-wallet',
      title: 'Carga el abono',
      description:
        'Indica método, moneda, tasa y comprobante. El pago queda vinculado a la deuda correcta.'
    },
    {
      icon: 'pi pi-refresh',
      title: 'Consulta el saldo real',
      description:
        'Revisa cuánto falta, los pagos realizados y el saldo a favor disponible para futuras deudas.'
    },
    {
      icon: 'pi pi-chart-bar',
      title: 'Reporta y comparte',
      description:
        'Genera el reporte del proveedor, comparte el comprobante o revisa la actividad por cajero.'
    }
  ] as LandingStep[],

  showcase: [
    {
      key: 'dashboard',
      label: 'Resumen',
      icon: 'pi pi-th-large',
      caption: 'Los indicadores que necesitas para empezar el día.'
    },
    {
      key: 'payment',
      label: 'Registrar pago',
      icon: 'pi pi-wallet',
      caption: 'Un abono completo, sin datos sueltos.'
    },
    {
      key: 'verification',
      label: 'Consultar pago',
      icon: 'pi pi-search',
      caption: 'Encuentra un pago registrado por su referencia.'
    },
    {
      key: 'reports',
      label: 'Reportes',
      icon: 'pi pi-chart-bar',
      caption: 'Historial y saldos listos para compartir.'
    }
  ] as LandingShowcase[],

  featureGroups: [
    {
      icon: 'pi pi-building',
      tone: 'blue',
      title: 'Proveedores y pedidos',
      description:
        'Toda la relación comercial ordenada desde la ficha del proveedor hasta cada deuda.',
      items: ['Datos de contacto y RIF', 'Pedidos con vencimiento', 'Facturas adjuntas']
    },
    {
      icon: 'pi pi-dollar',
      tone: 'green',
      title: 'Pagos en Bs y USD',
      description:
        'Registra el abono tal como ocurrió, con la tasa utilizada y el método correcto.',
      items: ['Pago Móvil, transferencia, Zelle y efectivo', 'Tasa BCV o manual', 'Conversión de bolívares a dólares']
    },
    {
      icon: 'pi pi-paperclip',
      tone: 'orange',
      title: 'Evidencia en cada abono',
      description:
        'La referencia y el comprobante dejan de vivir en conversaciones separadas.',
      items: ['Hasta cuatro archivos por pago', 'Emisor y cuenta destino', 'Detección de referencias repetidas']
    },
    {
      icon: 'pi pi-wallet',
      tone: 'purple',
      title: 'Saldos a favor',
      description:
        'Los excesos de pago no se pierden: quedan disponibles para la siguiente deuda.',
      items: ['Crédito por proveedor', 'Aplicación en nuevas deudas', 'Historial del excedente']
    },
    {
      icon: 'pi pi-chart-bar',
      tone: 'indigo',
      title: 'Reportes y consultas',
      description:
        'Encuentra la información para responder rápido, sin reconstruir el historial.',
      items: ['Reporte PDF por proveedor', 'Búsqueda por referencia', 'Resumen por cajero y periodo']
    },
    {
      icon: 'pi pi-shield',
      tone: 'red',
      title: 'Control y personalización',
      description:
        'Cada persona con el acceso que necesita y una plataforma que representa a tu empresa.',
      items: ['Administrador, supervisor y cajero', 'Datos separados por organización', 'Logo, colores y textos propios']
    }
  ] as LandingFeatureGroup[],

  segments: [
    {
      icon: 'pi pi-shopping-cart',
      title: 'Comercio y retail',
      description: 'Compras recurrentes a crédito y pagos distribuidos durante el mes.'
    },
    {
      icon: 'pi pi-truck',
      title: 'Distribuidoras',
      description: 'Múltiples proveedores y pedidos que necesitan seguimiento constante.'
    },
    {
      icon: 'pi pi-wrench',
      title: 'Ferreterías',
      description: 'Compras de reposición y abonos parciales que deben cuadrar.'
    },
    {
      icon: 'pi pi-heart',
      title: 'Farmacias',
      description: 'Control diario de pedidos, vencimientos y comprobantes de pago.'
    },
    {
      icon: 'pi pi-shop',
      title: 'Restaurantes',
      description: 'Proveedores frecuentes y pagos con distintos métodos.'
    },
    {
      icon: 'pi pi-box',
      title: 'Mayoristas',
      description: 'Operaciones de mayor volumen con saldos y créditos por proveedor.'
    }
  ] as LandingSegment[],

  benefits: [
    {
      icon: 'pi pi-check-circle',
      title: 'Una versión confiable del saldo',
      description:
        'Deudas, abonos y saldos a favor se consultan en el mismo lugar donde se registran.'
    },
    {
      icon: 'pi pi-paperclip',
      title: 'La prueba junto al pago',
      description:
        'Comprobantes, referencias y responsables quedan asociados a cada operación.'
    },
    {
      icon: 'pi pi-comments',
      title: 'Menos preguntas repetidas',
      description:
        'Supervisores y cajeros consultan el historial sin depender de una sola persona.'
    }
  ] as LandingBenefit[],

  plan: {
    name: 'Plan mensual',
    price: 30,
    currency: 'USD',
    period: 'mes',
    description:
      'Una suscripción para ordenar la operación completa de cuentas por pagar de tu organización.',
    features: [
      'Proveedores, pedidos, deudas y abonos',
      'Pagos en Bs y USD con tasa y comprobantes',
      'Saldo a favor por proveedor',
      'Consulta de pagos por referencia',
      'Reportes PDF y resumen por cajero',
      'Usuarios con roles definidos',
      'Personalización de logo, colores y textos',
      'Acompañamiento en la puesta en marcha'
    ],
    cta: 'Solicitar una demo'
  },

  faqs: [
    {
      question: '¿La plataforma ejecuta o transfiere los pagos?',
      answer:
        'No. Gestión de Pagos registra y controla los abonos que tu equipo realiza por sus canales habituales. No está conectada a bancos ni mueve dinero por sí sola.'
    },
    {
      question: '¿Verifica pagos de Zelle en tiempo real?',
      answer:
        'No consulta directamente a Zelle ni al banco. Permite localizar un pago previamente registrado por su número de referencia y revisar su información dentro de la organización.'
    },
    {
      question: '¿Funciona con pagos en bolívares y dólares?',
      answer:
        'Sí. Puedes registrar abonos en ambas monedas, guardar la tasa utilizada, convertir montos en bolívares y consultar los saldos resultantes.'
    },
    {
      question: '¿Cómo se organizan los usuarios y permisos?',
      answer:
        'Tu organización puede tener administradores, supervisores y cajeros. Cada rol accede a las funciones que le corresponden y la información está separada por organización.'
    },
    {
      question: '¿Puedo usar mi propio logo y colores?',
      answer:
        'Sí. La plataforma permite personalizar nombre, logo, favicon, colores y textos para que la experiencia coincida con tu empresa, incluidos los reportes.'
    },
    {
      question: '¿Necesito instalar algo?',
      answer:
        'No. Es una aplicación web que se usa desde el navegador en computadora, tablet o móvil. Solo necesitas conexión a internet y tus credenciales.'
    },
    {
      question: '¿Qué ocurre con la información que ya tenemos?',
      answer:
        'El acompañamiento inicial incluye la carga de proveedores y saldos principales. La migración se planifica según el volumen y la calidad de los datos de tu operación.'
    }
  ] as LandingFaq[]
};
