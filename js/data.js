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
    color: '#F5A800',
    icono: 'fa-sun',
    tarifaLabel: 'Carga de dispositivos',
    gestionLabel: 'Pistas de carga'
  },
  servicentro: {
    label: 'Servicentro',
    plural: 'Servicentros',
    color: '#E23B3B',
    icono: 'fa-gas-pump',
    tarifaLabel: 'Combustible',
    gestionLabel: 'Tanques y dispensadores'
  },
  biogas: {
    label: 'Punto de biogás',
    plural: 'Puntos de biogás',
    color: '#1E63C9',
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
    descripcion: 'Estación solar comunitaria con 4 pistas de carga para teléfonos, laptops y power banks. Energía 100% renovable con respaldo de baterías.',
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
    descripcion: 'Punto de carga solar en el corazón del Vedado, junto al cine Yara. Ideal para recargar mientras gestionas tus trámites en la zona.',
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
    descripcion: 'Estación solar para turistas y locales: recarga tus dispositivos frente a la playa. Servicio de alquiler de power banks disponible.',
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
    descripcion: 'Solinera de gran capacidad cerca del terminal de ómnibus. Carga rápida para la comunidad y viajeros de paso.',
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
    descripcion: 'Punto solar en el centro histórico, con paneles bifaciales y estación de monitoreo en tiempo real.',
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
    descripcion: 'Ampliación en curso: pasamos de 3 a 6 pistas de carga. Durante la obra se mantiene un servicio reducido.',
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
    descripcion: 'Servicentro con tres dispensadores, venta de gasolina 90 y 95 y diésel. Incluye punto de inflado y limpieza de parabrisas.',
    servicios: ['Gasolina 90', 'Gasolina 95', 'Diésel', 'Tienda'],
    tarifa: { concepto: 'Precio por litro', valor: 132, unidad: 'litro' },
    gestion: gestionServicentro()
  },
  {
    id: 'ser-02', nombre: 'Servicentro Vía Blanca', tipo: 'servicentro',
    provincia: 'Matanzas', coords: [23.0510, -81.5850],
    direccion: 'Vía Blanca km 3, Matanzas',
    estado: 'operativo', horario: '6:00 – 23:00',
    descripcion: 'Estación de servicio sobre la Vía Blanca, con diésel garantizado para transportadores y flotas de trabajo.',
    servicios: ['Gasolina 90', 'Diésel'],
    tarifa: { concepto: 'Precio por litro', valor: 132, unidad: 'litro' },
    gestion: gestionServicentro()
  },
  {
    id: 'ser-03', nombre: 'Servicentro Cienfuegos Sur', tipo: 'servicentro',
    provincia: 'Cienfuegos', coords: [22.1340, -80.4600],
    direccion: 'Calle 37 e/ 54 y 56, Cienfuegos',
    estado: 'operativo', horario: '6:00 – 22:00',
    descripcion: 'Servicentro urbano con venta de combustibles, kiosco y punto de carga solar para teléfonos mientras esperas.',
    servicios: ['Gasolina 90', 'Gasolina 95', 'Diésel'],
    tarifa: { concepto: 'Precio por litro', valor: 132, unidad: 'litro' },
    gestion: gestionServicentro()
  },
  {
    id: 'ser-04', nombre: 'Servicentro Holguín Norte', tipo: 'servicentro',
    provincia: 'Holguín', coords: [20.8990, -76.2600],
    direccion: 'Avenida Jorge Dimitrov, Holguín',
    estado: 'operativo', horario: '24 horas',
    descripcion: 'Servicentro de acceso rápido desde la carretera de Gibara, con surtidores dobles para reducir las filas.',
    servicios: ['Gasolina 90', 'Diésel'],
    tarifa: { concepto: 'Precio por litro', valor: 132, unidad: 'litro' },
    gestion: gestionServicentro()
  },
  {
    id: 'ser-05', nombre: 'Servicentro Martí', tipo: 'servicentro',
    provincia: 'Santiago de Cuba', coords: [20.0380, -75.8330],
    direccion: 'Avenida Martí esq. San Basilio, Santiago de Cuba',
    estado: 'mantenimiento', horario: 'Reabre el jueves 6:00',
    descripcion: 'Reparación de dispensadores en curso. Prevé reabrir con venta normalizada de gasolina y diésel.',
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
    descripcion: 'Planta comunitaria que transforman residuos de la finca en biogás para la cocción de alimentos de la comunidad.',
    servicios: ['Venta de biogás', 'Abono orgánico'],
    tarifa: { concepto: 'Precio por m³', valor: 18, unidad: 'm³' },
    gestion: gestionBiogas()
  },
  {
    id: 'bio-02', nombre: 'Biogás San José', tipo: 'biogas',
    provincia: 'Mayabeque', coords: [22.9890, -82.1530],
    direccion: 'Reparto Ernesto Guevara, San José de las Lajas',
    estado: 'operativo', horario: 'Diario, 7:00 – 19:00',
    descripcion: 'Biodigestor de mediana escala que suministra biogás a la cooperativa local y a familias cercanas por volumen medido.',
    servicios: ['Venta de biogás', 'Cocción comunitaria'],
    tarifa: { concepto: 'Precio por m³', valor: 15, unidad: 'm³' },
    gestion: gestionBiogas()
  },
  {
    id: 'bio-03', nombre: 'Biogás Yayabo', tipo: 'biogas',
    provincia: 'Sancti Spíritus', coords: [21.9310, -79.4450],
    direccion: 'Circunvalación sur, Sancti Spíritus',
    estado: 'operativo', horario: 'Lunes a sábado, 8:00 – 18:00',
    descripcion: 'Planta demostrativa con dos biodigestores gemelos. Ofrece capacitaciones prácticas para productores de la región central.',
    servicios: ['Venta de biogás', 'Capacitaciones'],
    tarifa: { concepto: 'Precio por m³', valor: 16, unidad: 'm³' },
    gestion: gestionBiogas()
  },
  {
    id: 'bio-04', nombre: 'Biogás La Chivera', tipo: 'biogas',
    provincia: 'Ciego de Ávila', coords: [21.3780, -78.7600],
    direccion: 'Carretera de Ceballos, Ciego de Ávila',
    estado: 'operativo', horario: 'Lunes a viernes, 8:00 – 16:00',
    descripcion: 'Biodigestor vinculado a una vivero de vegetales: el biogás se vende por volumen y el digestado se comercializa como abono.',
    servicios: ['Venta de biogás', 'Abono orgánico'],
    tarifa: { concepto: 'Precio por m³', valor: 15, unidad: 'm³' },
    gestion: gestionBiogas()
  },
  {
    id: 'bio-05', nombre: 'Biodigestor Bayamo', tipo: 'biogas',
    provincia: 'Granma', coords: [20.3980, -77.1225],
    direccion: 'Perímetro urbano norte, Bayamo',
    estado: 'operativo', horario: 'Diario, 6:00 – 20:00',
    descripcion: 'Planta de biogás con almacenamiento de baja presión y venta a hogares y cafeterías del entorno de Bayamo.',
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
    id: 'cur-01', tipo: 'solar', destacado: true,
    titulo: 'Solineras: implementación del modelo de negocio',
    descripcion: 'Cómo planificar, montar y rentabilizar una estación de carga solar: ubicación, equipamiento, tarifas y gestión diaria.',
    duracion: 12, modalidad: 'Presencial', nivel: 'Básico',
    precio: 1500, cupos: 20, inscritos: 14, inicio: '10 de enero',
    docente: 'Ing. Yusmel Rodríguez (EcoEnergía S.A.)',
    temario: [
      'La energía solar en Cuba: contexto y oportunidades',
      'Diseño de una solinera: paneles, baterías y pistas de carga',
      'Modelo de cobro: por kWh, por sesión o por suscripción',
      'Operación diaria: pistas, consumo y control de ingresos',
      'Trabajo final: plan de apertura de tu propia solinera'
    ]
  },
  {
    id: 'cur-02', tipo: 'combustible',
    titulo: 'Gestión eficiente de servicentros',
    descripcion: 'Administración de tanques, dispensadores y ventas de gasolina y diésel, con control de inventario y pérdidas.',
    duracion: 8, modalidad: 'Híbrida', nivel: 'Intermedio',
    precio: 1200, cupos: 25, inscritos: 9, inicio: '17 de enero',
    docente: 'Lic. Ana María Pérez (ex directora de servicentro)',
    temario: [
      'Organización de un servicentro: turnos y roles',
      'Control de tanques: mediciones, inventario y mermas',
      'Registro de ventas y cobros con la plataforma',
      'Indicadores: litros vendidos, ingresos y rentabilidad'
    ]
  },
  {
    id: 'cur-03', tipo: 'biogas',
    titulo: 'Producción y comercialización de biogás',
    descripcion: 'De la materia orgánica al negocio: construcción de biodigestores, medición por volumen y venta a comunidades.',
    duracion: 16, modalidad: 'Presencial', nivel: 'Básico',
    precio: 1800, cupos: 18, inscritos: 11, inicio: '24 de enero',
    docente: 'Dr. Orlando Cabrera (Centro de energías renovables)',
    temario: [
      'Fundamentos de la digestión anaerobia',
      'Tipos de biodigestores y construcción con materiales locales',
      'Medición del gas: caudalímetros y venta por m³',
      'Uso del biol como ingreso complementario',
      'Visita práctica a una planta en funcionamiento'
    ]
  },
  {
    id: 'cur-04', tipo: 'gestion',
    titulo: 'Cobros, tarifas y control financiero',
    descripcion: 'Cómo fijar tarifas justas, registrar cada cobro en la plataforma y leer los reportes de ingresos de tu punto.',
    duracion: 6, modalidad: 'Virtual', nivel: 'Básico',
    precio: 0, cupos: 100, inscritos: 47, inicio: '13 de enero',
    docente: 'Lic. Dayana Fuentes (EcoEnergía S.A.)',
    temario: [
      'Estructura de costos de un punto de energía',
      'Fijación de tarifas: casos de solineras y biogás',
      'Uso del módulo de gestión interna de EcoPuntos',
      'Lectura de reportes: ingresos, consumo y proyecciones'
    ]
  },
  {
    id: 'cur-05', tipo: 'gestion',
    titulo: 'Seguridad y normas técnicas',
    descripcion: 'Buenas prácticas para operar puntos de carga y combustible sin riesgos: señalización, eléctricidad y manejo de gases.',
    duracion: 4, modalidad: 'Virtual', nivel: 'Intermedio',
    precio: 800, cupos: 40, inscritos: 22, inicio: '20 de enero',
    docente: 'Ing. Reinaldo Cruz (Seguridad Industrial)',
    temario: [
      'Riesgos eléctricos en pistas de carga',
      'Manipulación segura de combustibles',
      'Ventilación y detección de fugas en biodigestores',
      'Señalización y plan de emergencia del punto'
    ]
  },
  {
    id: 'cur-06', tipo: 'gestion',
    titulo: 'Atención al cliente en estaciones de energía',
    descripcion: 'Protocolos de servicio para solineras, servicentros y puntos de biogás: rapidez, cortesía y manejo de quejas.',
    duracion: 6, modalidad: 'Híbrida', nivel: 'Básico',
    precio: 900, cupos: 30, inscritos: 12, inicio: '27 de enero',
    docente: 'Lic. Camila Ortega (Consultora de servicios)',
    temario: [
      'El ciclo del cliente en una estación de energía',
      'Comunicación efectiva y manejo de filas',
      'Resolución de quejas y fidelización',
      'Rol del operador dentro de la plataforma'
    ]
  },
  {
    id: 'cur-07', tipo: 'gestion',
    titulo: 'Marketing local para negocios de energía sostenible',
    descripcion: 'Cómo dar a conocer tu punto en la comunidad: señalización, redes locales y alianzas con vecinos y cooperativas.',
    duracion: 10, modalidad: 'Virtual', nivel: 'Avanzado',
    precio: 2000, cupos: 20, inscritos: 5, inicio: '3 de febrero',
    docente: 'MSc. Iván Ramos (Marketing y desarrollo local)',
    temario: [
      'Posicionamiento de tu punto en el mapa EcoPuntos',
      'Promoción en comunidades y medios locales',
      'Alianzas con cooperativas, CDR y escuelas',
      'Medición del impacto: nuevos clientes y retención'
    ]
  }
];

const CURSO_TIPOS = {
  solar:       { label: 'Solar',       color: '#F5A800', icono: 'fa-sun' },
  combustible: { label: 'Combustible', color: '#E23B3B', icono: 'fa-gas-pump' },
  biogas:      { label: 'Biogás',      color: '#1E63C9', icono: 'fa-fire-flame-simple' },
  gestion:     { label: 'Gestión',     color: '#1B2740', icono: 'fa-chart-line' }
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
    descripcion: 'Ampliación del parque solar dentro de la Zona Especial de Desarrollo Mariel, pensada para abastecer a la industria del polo y a una red de solineras comunitarias en los municipios cercanos.',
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
    descripcion: 'Despliegue de una red de 40 solineras urbanas y turísticas bajo franquicia, con equipo solar estandarizado, cobro por sesión y monitoreo centralizado desde la plataforma EcoPuntos.',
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
    descripcion: 'Programa de conversión de 12 servicentros del centro del país a formato de autoservicio: tanques nuevos, dispensadores electrónicos, tiendas asociadas y puntos de carga solar para clientes.',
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
    descripcion: 'Construcción de una planta de biodigestores asociada a la cooperativa cañera de Ceballos: biogás para la comunidad y comercialización del biol como abono orgánico de exportación.',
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
    descripcion: 'Terminal de compresión y envasado de biogás en cilindros para distribución en la región oriental, conectada con los biodigestores de Granma, Holguín y Santiago de Cuba.',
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
    descripcion: 'Red de 15 estaciones de carga solar para el corredor turístico de Varadero: hoteles, playas y centros comerciales, con cobro por sesión y publicidad digital en pantalla.',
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
    icono: 'fa-map-location-dot', color: '#1B2740',
    tagline: 'El núcleo común de EcoPuntos: mapa real de Cuba con todos los puntos de energía publicados, buscador y fichas públicas.',
    incluye: ['Mapa interactivo con imágenes satelitales y calles', 'Buscador y filtros por tipo de punto', 'Fichas públicas con tarifas y estado en tiempo real']
  },
  {
    id: 'puntos-pro', nombre: 'Publicación de puntos', precio: 2500,
    icono: 'fa-store', color: '#F5A800',
    tagline: 'Publica y administra tus solineras, servicentros y puntos de biogás en el mapa nacional.',
    incluye: ['Alta de puntos con ubicación marcada en el mapa', 'Tarifas, horarios y servicios por punto', 'Panel «Mis puntos» para tu empresa'],
    requiere: null
  },
  {
    id: 'gestion-interna', nombre: 'Gestión interna', precio: 3900,
    icono: 'fa-sliders', color: '#E23B3B',
    tagline: 'El módulo operativo de cada punto: pistas de carga, tanques, dispensadores, biodigestores y registro de cobros.',
    incluye: ['Control de pistas de carga en vivo', 'Tanques y dispensadores con niveles', 'Registro de cargas y ventas con cobro'],
    requiere: 'puntos-pro'
  },
  {
    id: 'facturacion', nombre: 'Reportes y facturación', precio: 1900,
    icono: 'fa-file-invoice-dollar', color: '#1E63C9',
    tagline: 'Ingresos diarios, histórico de la semana y libros de movimientos de cada punto, listos para revisar o exportar.',
    incluye: ['Gráfico de ingresos de los últimos 7 días', 'Libro de movimientos por punto', 'Resumen de facturación del día'],
    requiere: 'gestion-interna'
  },
  {
    id: 'cursos', nombre: 'Formación', precio: 1200,
    icono: 'fa-graduation-cap', color: '#F5A800',
    tagline: 'Cursos del modelo de negocio de cada tipo de punto, con catálogo público configurable por el administrador.',
    incluye: ['Catálogo público con inscripciones', 'Temarios, niveles y modalidades', 'Panel de administración de cursos'],
    requiere: null
  },
  {
    id: 'inversion', nombre: 'Bolsa de inversión', precio: 4900,
    icono: 'fa-handshake', color: '#14498F',
    tagline: 'Lugares habilitados para la inversión extranjera en el mapa, con ficha completa y contacto directo del responsable.',
    incluye: ['Capa de lugares habilitados en el mapa', 'Fichas con oportunidad y montos estimados', 'Contacto directo del responsable'],
    requiere: null
  }
];

const USUARIO_PRO = { nombre: 'EcoEnergía S.A.', rol: 'Usuario Pro' };

const USUARIO_ADMIN = { nombre: 'Equipo EcoPuntos', rol: 'Administrador' };
