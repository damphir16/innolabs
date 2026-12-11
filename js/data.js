/* =====================================================================
   EcoPuntos Cuba — Datos demo de la plataforma
   Prototipo para presentación: todos los valores son de ejemplo.
   ===================================================================== */

const PROVINCIAS = [
  { nombre: 'La Habana',        coords: [23.1136, -82.3666] },
  { nombre: 'Artemisa',         coords: [22.7528, -82.7522] },
  { nombre: 'Mayabeque',        coords: [22.9883, -82.1550] },
  { nombre: 'Matanzas',         coords: [23.0411, -81.5980] },
  { nombre: 'Villa Clara',      coords: [22.4069, -79.9644] },
  { nombre: 'Cienfuegos',       coords: [22.1436, -80.4494] },
  { nombre: 'Sancti Spíritus',  coords: [21.9297, -79.4425] },
  { nombre: 'Ciego de Ávila',   coords: [21.3769, -78.7586] },
  { nombre: 'Camagüey',         coords: [21.3811, -77.9169] },
  { nombre: 'Las Tunas',        coords: [20.9583, -76.9506] },
  { nombre: 'Holguín',          coords: [20.8877, -76.2686] },
  { nombre: 'Granma',           coords: [20.3972, -77.1233] },
  { nombre: 'Santiago de Cuba', coords: [20.0247, -75.8286] },
  { nombre: 'Guantánamo',       coords: [20.1444, -75.2111] },
  { nombre: 'Pinar del Río',    coords: [22.4083, -83.6967] },
  { nombre: 'Isla de la Juventud', coords: [21.8864, -82.8056] }
];

const TIPOS = {
  solinera: {
    label: 'Solinera',
    plural: 'Solineras',
    color: '#5BD08E',
    mapColor: '#F59E0B',
    icono: 'fa-sun',
    tarifaLabel: 'Carga de dispositivos',
    gestionLabel: 'Pistas de carga'
  },
  servicentro: {
    label: 'Servicentro',
    plural: 'Servicentros',
    color: '#22A85B',
    mapColor: '#2563EB',
    icono: 'fa-gas-pump',
    tarifaLabel: 'Combustible',
    gestionLabel: 'Tanques y dispensadores'
  },
  biogas: {
    label: 'Punto de biogás',
    plural: 'Puntos de biogás',
    color: '#17804A',
    mapColor: '#16A34A',
    icono: 'fa-fire-flame-simple',
    tarifaLabel: 'Biogás por volumen',
    gestionLabel: 'Biodigestores y ventas'
  }
};

/* ---------------------------------------------------------------------
   Puntos publicados en el mapa (demo)
   --------------------------------------------------------------------- */

function gestionSolinera(pistas) {
  return { pistas, kwhHoy: 0, sesionesHoy: 0, ingresosHoy: 0 };
}

function gestionServicentro() {
  return {
    tanques: [
      { id: 't1', tipo: 'Gasolina 90', capacidad: 8000, nivel: 6120, precio: 132 },
      { id: 't2', tipo: 'Gasolina 95', capacidad: 6000, nivel: 3540, precio: 165 },
      { id: 't3', tipo: 'Diésel',      capacidad: 9000, nivel: 7020, precio: 143 }
    ],
    dispensadores: [
      { nombre: 'Dispensador 1', combustible: 'Gasolina 90', estado: 'Activo', litrosHoy: 0, ingresosHoy: 0 },
      { nombre: 'Dispensador 2', combustible: 'Gasolina 95', estado: 'Activo', litrosHoy: 0, ingresosHoy: 0 },
      { nombre: 'Dispensador 3', combustible: 'Diésel',      estado: 'Activo', litrosHoy: 0, ingresosHoy: 0 }
    ],
    litrosHoy: 0, ingresosHoy: 0, transaccionesHoy: 0
  };
}

function gestionBiogas() {
  return {
    biodigestores: [
      { nombre: 'Biodigestor principal', capacidad: 40, produccionHoy: 26, estado: 'Activo' }
    ],
    m3VendidosHoy: 0, ingresosHoy: 0, clientesHoy: 0
  };
}

const PUNTOS = [
  /* ------------------------- SOLINERAS ------------------------- */
  {
    id: 'sol-01', nombre: 'Solinera Habana Vieja', tipo: 'solinera', miPunto: true,
    provincia: 'La Habana', coords: [23.1395, -82.3605],
    direccion: 'Calle Obispo esq. Mercaderes, Habana Vieja',
    estado: 'operativo', horario: '7:00 – 21:00',
    descripcion: 'Estación solar comunitaria con 4 pistas de carga y respaldo de baterías.',
    servicios: ['Teléfonos', 'Laptops', 'Power banks', 'Lámparas recargables'],
    tarifa: { concepto: 'Carga por sesión', valor: 25, unidad: 'sesión' },
    gestion: gestionSolinera([
      { id: 'p1', nombre: 'Pista 1', estado: 'ocupada', dispositivo: 'Teléfono – Samsung A53', potencia: 20, inicio: '13:42', minRestantes: 38, cobroAcum: 25 },
      { id: 'p2', nombre: 'Pista 2', estado: 'ocupada', dispositivo: 'Laptop – Lenovo', potencia: 65, inicio: '14:05', minRestantes: 25, cobroAcum: 45 },
      { id: 'p3', nombre: 'Pista 3', estado: 'libre', dispositivo: null, potencia: 20, inicio: null, minRestantes: 0, cobroAcum: 0 },
      { id: 'p4', nombre: 'Pista 4', estado: 'mantenimiento', dispositivo: null, potencia: 20, inicio: null, minRestantes: 0, cobroAcum: 0 }
    ])
  },
  {
    id: 'sol-02', nombre: 'Solinera Vedado 23 y L', tipo: 'solinera',
    provincia: 'La Habana', coords: [23.1428, -82.3940],
    direccion: 'Calle 23 esq. L, Vedado, Plaza de la Revolución',
    estado: 'operativo', horario: '8:00 – 20:00',
    descripcion: 'Punto de carga solar en el Vedado, junto al cine Yara.',
    servicios: ['Teléfonos', 'Power banks', 'Tablets'],
    tarifa: { concepto: 'Carga por sesión', valor: 30, unidad: 'sesión' },
    gestion: gestionSolinera([
      { id: 'p1', nombre: 'Pista 1', estado: 'libre', dispositivo: null, potencia: 20, inicio: null, minRestantes: 0, cobroAcum: 0 },
      { id: 'p2', nombre: 'Pista 2', estado: 'libre', dispositivo: null, potencia: 20, inicio: null, minRestantes: 0, cobroAcum: 0 },
      { id: 'p3', nombre: 'Pista 3', estado: 'libre', dispositivo: null, potencia: 20, inicio: null, minRestantes: 0, cobroAcum: 0 }
    ])
  },
  {
    id: 'sol-03', nombre: 'Solinera Varadero', tipo: 'solinera',
    provincia: 'Matanzas', coords: [23.1580, -81.2380],
    direccion: 'Primera Avenida entre Calle 13 y 15, Varadero',
    estado: 'operativo', horario: '7:00 – 22:00',
    descripcion: 'Estación solar frente a la playa, con alquiler de power banks.',
    servicios: ['Teléfonos', 'Power banks', 'Cámaras', 'Alquiler de baterías'],
    tarifa: { concepto: 'Carga por sesión', valor: 35, unidad: 'sesión' },
    gestion: gestionSolinera([
      { id: 'p1', nombre: 'Pista 1', estado: 'ocupada', dispositivo: 'Power bank – 20 000 mAh', potencia: 15, inicio: '12:30', minRestantes: 12, cobroAcum: 35 },
      { id: 'p2', nombre: 'Pista 2', estado: 'libre', dispositivo: null, potencia: 20, inicio: null, minRestantes: 0, cobroAcum: 0 },
      { id: 'p3', nombre: 'Pista 3', estado: 'libre', dispositivo: null, potencia: 65, inicio: null, minRestantes: 0, cobroAcum: 0 }
    ])
  },
  {
    id: 'sol-04', nombre: 'Solinera Santa Clara', tipo: 'solinera',
    provincia: 'Villa Clara', coords: [22.4075, -79.9655],
    direccion: 'Carretera Central esq. Circunvalación, Santa Clara',
    estado: 'operativo', horario: '6:30 – 20:30',
    descripcion: 'Solinera de gran capacidad junto al terminal de ómnibus.',
    servicios: ['Teléfonos', 'Laptops', 'Ruedas eléctricas'],
    tarifa: { concepto: 'Carga por sesión', valor: 25, unidad: 'sesión' },
    gestion: gestionSolinera([
      { id: 'p1', nombre: 'Pista 1', estado: 'libre', dispositivo: null, potencia: 20, inicio: null, minRestantes: 0, cobroAcum: 0 },
      { id: 'p2', nombre: 'Pista 2', estado: 'libre', dispositivo: null, potencia: 20, inicio: null, minRestantes: 0, cobroAcum: 0 }
    ])
  },
  {
    id: 'sol-05', nombre: 'Solinera Camagüey Centro', tipo: 'solinera',
    provincia: 'Camagüey', coords: [21.3830, -77.9180],
    direccion: 'Calle República esq. Ignacio Agramonte, Camagüey',
    estado: 'operativo', horario: '7:30 – 20:00',
    descripcion: 'Punto solar del centro histórico, con paneles bifaciales.',
    servicios: ['Teléfonos', 'Power banks', 'Lámparas recargables'],
    tarifa: { concepto: 'Carga por sesión', valor: 25, unidad: 'sesión' },
    gestion: gestionSolinera([
      { id: 'p1', nombre: 'Pista 1', estado: 'libre', dispositivo: null, potencia: 20, inicio: null, minRestantes: 0, cobroAcum: 0 },
      { id: 'p2', nombre: 'Pista 2', estado: 'libre', dispositivo: null, potencia: 20, inicio: null, minRestantes: 0, cobroAcum: 0 },
      { id: 'p3', nombre: 'Pista 3', estado: 'libre', dispositivo: null, potencia: 20, inicio: null, minRestantes: 0, cobroAcum: 0 }
    ])
  },
  {
    id: 'sol-06', nombre: 'Solinera Santiago de Cuba', tipo: 'solinera',
    provincia: 'Santiago de Cuba', coords: [20.0260, -75.8290],
    direccion: 'Avenida Victoriano Garzón, Santiago de Cuba',
    estado: 'mantenimiento', horario: 'Reabre el lunes 8:00',
    descripcion: 'Ampliación en curso: de 3 a 6 pistas. Servicio reducido.',
    servicios: ['Teléfonos', 'Power banks'],
    tarifa: { concepto: 'Carga por sesión', valor: 20, unidad: 'sesión' },
    gestion: gestionSolinera([
      { id: 'p1', nombre: 'Pista 1', estado: 'mantenimiento', dispositivo: null, potencia: 20, inicio: null, minRestantes: 0, cobroAcum: 0 },
      { id: 'p2', nombre: 'Pista 2', estado: 'mantenimiento', dispositivo: null, potencia: 20, inicio: null, minRestantes: 0, cobroAcum: 0 }
    ])
  },

  /* ------------------------ SERVICENTROS ------------------------ */
  {
    id: 'ser-01', nombre: 'Servicentro 19 y B', tipo: 'servicentro', miPunto: true,
    provincia: 'La Habana', coords: [23.1375, -82.4130],
    direccion: 'Calle 19 esq. B, Playa, La Habana',
    estado: 'operativo', horario: '24 horas',
    descripcion: 'Tres dispensadores: gasolina 90 y 95, y diésel.',
    servicios: ['Gasolina 90', 'Gasolina 95', 'Diésel', 'Tienda'],
    tarifa: { concepto: 'Precio por litro', valor: 132, unidad: 'litro' },
    gestion: gestionServicentro()
  },
  {
    id: 'ser-02', nombre: 'Servicentro Vía Blanca', tipo: 'servicentro',
    provincia: 'Matanzas', coords: [23.0510, -81.5850],
    direccion: 'Vía Blanca km 3, Matanzas',
    estado: 'operativo', horario: '6:00 – 23:00',
    descripcion: 'Estación sobre la Vía Blanca, con diésel para flotas.',
    servicios: ['Gasolina 90', 'Diésel'],
    tarifa: { concepto: 'Precio por litro', valor: 132, unidad: 'litro' },
    gestion: gestionServicentro()
  },
  {
    id: 'ser-03', nombre: 'Servicentro Cienfuegos Sur', tipo: 'servicentro',
    provincia: 'Cienfuegos', coords: [22.1340, -80.4600],
    direccion: 'Calle 37 e/ 54 y 56, Cienfuegos',
    estado: 'operativo', horario: '6:00 – 22:00',
    descripcion: 'Servicentro urbano con kiosco y carga solar para clientes.',
    servicios: ['Gasolina 90', 'Gasolina 95', 'Diésel'],
    tarifa: { concepto: 'Precio por litro', valor: 132, unidad: 'litro' },
    gestion: gestionServicentro()
  },
  {
    id: 'ser-04', nombre: 'Servicentro Holguín Norte', tipo: 'servicentro',
    provincia: 'Holguín', coords: [20.8990, -76.2600],
    direccion: 'Avenida Jorge Dimitrov, Holguín',
    estado: 'operativo', horario: '24 horas',
    descripcion: 'Acceso rápido desde la carretera de Gibara, con surtidores dobles.',
    servicios: ['Gasolina 90', 'Diésel'],
    tarifa: { concepto: 'Precio por litro', valor: 132, unidad: 'litro' },
    gestion: gestionServicentro()
  },
  {
    id: 'ser-05', nombre: 'Servicentro Martí', tipo: 'servicentro',
    provincia: 'Santiago de Cuba', coords: [20.0380, -75.8330],
    direccion: 'Avenida Martí esq. San Basilio, Santiago de Cuba',
    estado: 'mantenimiento', horario: 'Reabre el jueves 6:00',
    descripcion: 'Reparación de dispensadores en curso.',
    servicios: ['Gasolina 90', 'Diésel'],
    tarifa: { concepto: 'Precio por litro', valor: 132, unidad: 'litro' },
    gestion: gestionServicentro()
  },

  /* -------------------------- BIOGÁS ---------------------------- */
  {
    id: 'bio-01', nombre: 'Biodigestor Viñales', tipo: 'biogas',
    provincia: 'Pinar del Río', coords: [22.6150, -83.7130],
    direccion: 'Carretera a Viñales km 12, Pinar del Río',
    estado: 'operativo', horario: 'Lunes a sábado, 8:00 – 17:00',
    descripcion: 'Planta comunitaria: residuos de finca convertidos en biogás para cocinar.',
    servicios: ['Venta de biogás', 'Abono orgánico'],
    tarifa: { concepto: 'Precio por m³', valor: 18, unidad: 'm³' },
    gestion: gestionBiogas()
  },
  {
    id: 'bio-02', nombre: 'Biogás San José', tipo: 'biogas',
    provincia: 'Mayabeque', coords: [22.9890, -82.1530],
    direccion: 'Reparto Ernesto Guevara, San José de las Lajas',
    estado: 'operativo', horario: 'Diario, 7:00 – 19:00',
    descripcion: 'Biodigestor que suministra biogás a la cooperativa y a familias cercanas.',
    servicios: ['Venta de biogás', 'Cocción comunitaria'],
    tarifa: { concepto: 'Precio por m³', valor: 15, unidad: 'm³' },
    gestion: gestionBiogas()
  },
  {
    id: 'bio-03', nombre: 'Biogás Yayabo', tipo: 'biogas',
    provincia: 'Sancti Spíritus', coords: [21.9310, -79.4450],
    direccion: 'Circunvalación sur, Sancti Spíritus',
    estado: 'operativo', horario: 'Lunes a sábado, 8:00 – 18:00',
    descripcion: 'Planta demostrativa con capacitaciones para productores de la región.',
    servicios: ['Venta de biogás', 'Capacitaciones'],
    tarifa: { concepto: 'Precio por m³', valor: 16, unidad: 'm³' },
    gestion: gestionBiogas()
  },
  {
    id: 'bio-04', nombre: 'Biogás La Chivera', tipo: 'biogas',
    provincia: 'Ciego de Ávila', coords: [21.3780, -78.7600],
    direccion: 'Carretera de Ceballos, Ciego de Ávila',
    estado: 'operativo', horario: 'Lunes a viernes, 8:00 – 16:00',
    descripcion: 'Biogás por volumen y digestado comercializado como abono.',
    servicios: ['Venta de biogás', 'Abono orgánico'],
    tarifa: { concepto: 'Precio por m³', valor: 15, unidad: 'm³' },
    gestion: gestionBiogas()
  },
  {
    id: 'bio-05', nombre: 'Biodigestor Bayamo', tipo: 'biogas',
    provincia: 'Granma', coords: [20.3980, -77.1225],
    direccion: 'Perímetro urbano norte, Bayamo',
    estado: 'operativo', horario: 'Diario, 6:00 – 20:00',
    descripcion: 'Almacenamiento de baja presión y venta a hogares y cafeterías.',
    servicios: ['Venta de biogás', 'Recarga de cilindros'],
    tarifa: { concepto: 'Precio por m³', valor: 17, unidad: 'm³' },
    gestion: gestionBiogas()
  }
];

/* ---------------------------------------------------------------------
   Cursos de capacitación (demo)
   --------------------------------------------------------------------- */

const CURSOS = [
  {
    id: 'cur-01', tipo: 'plataforma', destacado: true,
    titulo: 'Manejo de la plataforma EcoPuntos',
    descripcion: 'Navega el mapa, publica puntos y opera la gestión interna paso a paso.',
    duracion: 6, modalidad: 'Virtual', nivel: 'Básico',
    precio: 0, cupos: 100, inscritos: 47, inicio: '13 de enero',
    docente: 'Equipo EcoPuntos',
    temario: [
      'El mapa: buscar puntos y ver fichas',
      'Publicar un punto como Pro',
      'Gestión interna: pistas, tanques y cobros',
      'Buenas prácticas en la demo'
    ]
  },
  {
    id: 'cur-02', tipo: 'negocio',
    titulo: 'Modelo de negocio de tu punto',
    descripcion: 'Tarifas, costos y rentabilidad para solineras, servicentros y biogás.',
    duracion: 8, modalidad: 'Híbrida', nivel: 'Básico',
    precio: 900, cupos: 30, inscritos: 12, inicio: '20 de enero',
    docente: 'Lic. Dayana Fuentes (EcoEnergía S.A.)',
    temario: [
      'Tipos de punto y cómo se cobra cada uno',
      'Fijación de tarifas y estructura de costos',
      'Registro de cobros en la plataforma',
      'Lectura de ingresos y proyecciones'
    ]
  },
  {
    id: 'cur-03', tipo: 'plataforma',
    titulo: 'Módulos, reportes y facturación',
    descripcion: 'Contrata módulos, revisa reportes y controla la facturación de tus puntos.',
    duracion: 4, modalidad: 'Virtual', nivel: 'Intermedio',
    precio: 500, cupos: 40, inscritos: 22, inicio: '27 de enero',
    docente: 'Ing. Yusmel Rodríguez (EcoEnergía S.A.)',
    temario: [
      'Módulos de la plataforma y cuándo contratarlos',
      'Reportes de ingresos por punto',
      'Libro de movimientos y facturación del día',
      'Revisión y exportación de datos (demo)'
    ]
  }
];

const CURSO_TIPOS = {
  plataforma: { label: 'Plataforma', color: '#22A85B', texto: '#157A45', icono: 'fa-map-location-dot' },
  negocio:    { label: 'Negocio',    color: '#2563EB', texto: '#1D4ED8', icono: 'fa-chart-line' }
};

/* ---------------------------------------------------------------------
   Lugares habilitados para inversión extranjera (demo)
   Datos de ejemplo para el prototipo: montos y contactos ficticios.
   --------------------------------------------------------------------- */

const INVERSIONES = [
  {
    id: 'inv-01', nombre: 'Parque fotovoltaico Mariel Este', sector: 'solinera',
    provincia: 'Artemisa', coords: [22.9620, -82.9580],
    estado: 'disponible', montoMin: 45, montoMax: 60,
    descripcion: 'Ampliación del parque solar de la ZED Mariel para la industria del polo y una red de solineras comunitarias.',
    oportunidad: [
      'Construcción y operación de 60 MW fotovoltaicos adicionales',
      'Estaciones de carga solar para la zona industrial y urbana',
      'Contrato de venta de energía a largo plazo con garantía estatal'
    ],
    responsable: { nombre: 'Lic. Marta Fernández', cargo: 'Coordinadora de inversiones · ZED Mariel', email: 'inversiones@ecopuntos.cu', telefono: '+53 7 806 4412' }
  },
  {
    id: 'inv-02', nombre: 'Franquicia de solineras Habana – Matanzas', sector: 'solinera',
    provincia: 'La Habana', coords: [23.1280, -82.3910],
    estado: 'negociacion', montoMin: 2.5, montoMax: 4,
    descripcion: 'Red de 40 solineras urbanas y turísticas bajo franquicia, con monitoreo centralizado desde la plataforma.',
    oportunidad: [
      'Modelo de franquicia replicable con retorno estimado a 4 años',
      'Equipamiento incluido: paneles, baterías y pistas de carga',
      'Zonas ya reservadas: Habana Vieja, Vedado, Varadero y Matanzas centro'
    ],
    responsable: { nombre: 'Ing. Yusmel Rodríguez', cargo: 'Director de operaciones · EcoEnergía S.A.', email: 'y.rodriguez@ecopuntos.cu', telefono: '+53 5 214 8830' }
  },
  {
    id: 'inv-03', nombre: 'Modernización de servicentros del centro', sector: 'servicentro',
    provincia: 'Cienfuegos', coords: [22.1400, -80.4520],
    estado: 'disponible', montoMin: 6, montoMax: 9,
    descripcion: 'Conversión de 12 servicentros del centro del país a autoservicio, con medición y control en tiempo real.',
    oportunidad: [
      'Participación en la explotación de la red por 15 años',
      'Equipamiento de medición y control de inventario en tiempo real',
      'Ingresos diversificados: combustible, tiendas y carga de dispositivos'
    ],
    responsable: { nombre: 'Lic. Ana María Pérez', cargo: 'Gerente comercial · Red de servicentros', email: 'a.perez@ecopuntos.cu', telefono: '+53 43 51 7720' }
  },
  {
    id: 'inv-04', nombre: 'Planta de biogás cooperativa Ceballos', sector: 'biogas',
    provincia: 'Ciego de Ávila', coords: [21.3900, -78.7450],
    estado: 'disponible', montoMin: 3, montoMax: 5,
    descripcion: 'Planta de biodigestores asociada a la cooperativa de Ceballos: biogás local y biol como abono.',
    oportunidad: [
      'Biodigestores de geomembrana con capacidad de 120 m³/día',
      'Venta de biogás a hogares y comedores, y de biol a viveros',
      'Certificación orgánica en curso para el digestado sólido'
    ],
    responsable: { nombre: 'Dr. Orlando Cabrera', cargo: 'Director técnico · Centro de energías renovables', email: 'o.cabrera@ecopuntos.cu', telefono: '+53 33 26 5140' }
  },
  {
    id: 'inv-05', nombre: 'Terminal de envasado de biogás Oriente', sector: 'biogas',
    provincia: 'Santiago de Cuba', coords: [20.0450, -75.8150],
    estado: 'reservado', montoMin: 8, montoMax: 12,
    descripcion: 'Terminal de compresión y envasado de biogás en cilindros para la región oriental.',
    oportunidad: [
      'Envasado de 800 cilindros diarios con logística propia',
      'Integración vertical: producción, envasado y venta minorista',
      'Negociación avanzada: grupo internacional en due diligence'
    ],
    responsable: { nombre: 'Lic. Dayana Fuentes', cargo: 'Especialista de desarrollo · EcoEnergía S.A.', email: 'd.fuentes@ecopuntos.cu', telefono: '+53 53 718 2205' }
  },
  {
    id: 'inv-06', nombre: 'Red de estaciones de carga Varadero', sector: 'solinera',
    provincia: 'Matanzas', coords: [23.1700, -81.2100],
    estado: 'disponible', montoMin: 1.5, montoMax: 2.5,
    descripcion: 'Red de 15 estaciones de carga solar para el corredor turístico de Varadero.',
    oportunidad: [
      'Alta rotación de clientes turistas durante todo el año',
      'Ingresos dobles: carga de dispositivos y pantallas publicitarias',
      'Acuerdos preliminares con 3 cadenas hoteleras'
    ],
    responsable: { nombre: 'Lic. Camila Ortega', cargo: 'Consultora de desarrollo de negocios', email: 'c.ortega@ecopuntos.cu', telefono: '+53 45 61 3390' }
  }
];

const ESTADOS_INVERSION = {
  disponible:  { label: 'Disponible',      clase: 'disponible' },
  negociacion: { label: 'En negociación',  clase: 'negociacion' },
  reservado:   { label: 'Reservado',       clase: 'reservado' }
};

/* ---------------------------------------------------------------------
   Módulos de la plataforma (modelo modular a la carta)
   El mapa es el núcleo común y siempre está incluido; el resto se
   contrata por separado desde la vista «Módulos».
   --------------------------------------------------------------------- */

const MODULOS = [
  {
    id: 'mapa', nombre: 'Mapa nacional', base: true, precio: 0,
    icono: 'fa-map-location-dot', color: '#0E5C35',
    tagline: 'El núcleo común: mapa real de Cuba con todos los puntos publicados.',
    incluye: ['Mapa interactivo', 'Buscador y filtros', 'Fichas con tarifas y estado']
  },
  {
    id: 'puntos-pro', nombre: 'Publicación de puntos', precio: 2500,
    icono: 'fa-store', color: '#22A85B',
    tagline: 'Publica y administra tus puntos en el mapa nacional.',
    incluye: ['Alta con ubicación en el mapa', 'Tarifas, horarios y servicios', 'Panel «Mis puntos»'],
    requiere: null
  },
  {
    id: 'gestion-interna', nombre: 'Gestión interna', precio: 3900,
    icono: 'fa-sliders', color: '#17804A',
    tagline: 'Pistas de carga, tanques, biodigestores y registro de cobros.',
    incluye: ['Pistas de carga en vivo', 'Tanques y dispensadores', 'Cargas y ventas con cobro'],
    requiere: 'puntos-pro'
  },
  {
    id: 'facturacion', nombre: 'Reportes y facturación', precio: 1900,
    icono: 'fa-file-invoice-dollar', color: '#2563EB',
    tagline: 'Ingresos, histórico y libros de movimientos de cada punto.',
    incluye: ['Gráfico de 7 días', 'Libro de movimientos', 'Resumen del día'],
    requiere: 'gestion-interna'
  },
  {
    id: 'inversion', nombre: 'Bolsa de inversión', precio: 4900,
    icono: 'fa-handshake', color: '#1E3A8A',
    tagline: 'Lugares habilitados para invertir, con contacto directo.',
    incluye: ['Capa en el mapa', 'Fichas con montos', 'Contacto del responsable'],
    requiere: null
  }
];

const USUARIO_PRO = { nombre: 'EcoEnergía S.A.', rol: 'Usuario Pro' };

const USUARIO_ADMIN = { nombre: 'Equipo EcoPuntos', rol: 'Administrador' };
