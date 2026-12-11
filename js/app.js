/* =====================================================================
   EcoPuntos Cuba — Lógica del prototipo
   Módulos: mapa público, modo Pro, gestión interna y cursos.
   ===================================================================== */

/* --------------------------- Utilidades --------------------------- */

function seedRandom(str) {
  let h = 1779033707 ^ str.length;
  for (let i = 0; i < str.length; i++) {
    h = Math.imul(h ^ str.charCodeAt(i), 3432918353);
    h = (h << 13) | (h >>> 19);
  }
  return function () {
    h = Math.imul(h ^ (h >>> 16), 2246822507);
    h = Math.imul(h ^ (h >>> 13), 3266489909);
    h ^= h >>> 16;
    return (h >>> 0) / 4294967296;
  };
}

const fmtNum = (n) => Math.round(n).toLocaleString('es');
const fmtCUP = (n) => fmtNum(n) + ' CUP';
const fmtCompacto = (n) => (n >= 1000 ? (n / 1000).toFixed(1).replace('.0', '') + 'k' : Math.round(n));
const horaActual = () => new Date().toLocaleTimeString('es', { hour: '2-digit', minute: '2-digit' });

const DIAS = ['Dom', 'Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb'];

function esc(texto) {
  return String(texto).replace(/[&<>"']/g, (c) => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
  }[c]));
}

/* ----------------------------- Estado ----------------------------- */

const STORAGE_KEY = 'ecopuntos-demo-v1';

const state = {
  modo: 'publico',
  filtro: 'todos',
  busqueda: '',
  filtroCursos: 'todos',
  vistaAnterior: null,
  vistaActual: 'landing',
  inscritos: {},
  customPoints: [],
  customCursos: [],
  cursosEditados: {},
  cursosEliminados: [],
  capaBase: 'esri',
  modulos: MODULOS_POR_DEFECTO()
};

/* Módulos contratados por omisión en la demo: el mapa (núcleo común) más
   publicación, gestión interna y formación. Reportes y bolsa de inversión
   quedan sin contratar para poder probar la contratación. */
function MODULOS_POR_DEFECTO() {
  return { mapa: true, 'puntos-pro': true, 'gestion-interna': true, facturacion: false, cursos: true, inversion: false };
}

function moduloActivo(id) { return !!state.modulos[id]; }

/* ¿El módulo a depende (directa o indirectamente) del módulo b? */
function dependeDe(a, b) {
  const m = MODULOS.find((x) => x.id === a);
  if (!m || !m.requiere) return false;
  if (m.requiere === b) return true;
  return dependeDe(m.requiere, b);
}

function persistir() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify({
      modo: state.modo,
      inscritos: state.inscritos,
      customPoints: state.customPoints,
      customCursos: state.customCursos,
      cursosEditados: state.cursosEditados,
      cursosEliminados: state.cursosEliminados,
      capaBase: state.capaBase,
      modulos: state.modulos
    }));
  } catch (e) { /* modo incógnito: se ignora */ }
}

function cargarEstado() {
  try {
    const crudo = JSON.parse(localStorage.getItem(STORAGE_KEY) || 'null');
    if (!crudo) return;
    state.modo = ['publico', 'pro', 'admin'].includes(crudo.modo) ? crudo.modo : 'publico';
    state.inscritos = crudo.inscritos || {};
    state.customPoints = Array.isArray(crudo.customPoints) ? crudo.customPoints : [];
    state.customCursos = Array.isArray(crudo.customCursos) ? crudo.customCursos : [];
    state.cursosEditados = (crudo.cursosEditados && typeof crudo.cursosEditados === 'object') ? crudo.cursosEditados : {};
    state.cursosEliminados = Array.isArray(crudo.cursosEliminados) ? crudo.cursosEliminados : [];
    state.capaBase = typeof crudo.capaBase === 'string' ? crudo.capaBase : 'esri';
    /* Los módulos se fusionan con los valores por defecto para no perder
       capacidades nuevas al reabrir una sesión vieja guardada. */
    state.modulos = { ...MODULOS_POR_DEFECTO(), ...(crudo.modulos && typeof crudo.modulos === 'object' ? crudo.modulos : {}) };
    state.modulos.mapa = true;
  } catch (e) { /* datos corruptos: se ignoran */ }
}

function esMiPunto(p) { return !!(p.miPunto || p.creadoPorMi); }

/* Datos demo generados de forma determinista por punto */
function asegurarDemo(p) {
  if (p._demo) return p._demo;
  const r = seedRandom(p.id + p.nombre);
  const g = p.gestion;
  const demo = { movimientos: [], chart: [] };

  if (p.tipo === 'solinera') {
    g.kwhHoy = Math.round(30 + r() * 45);
    g.sesionesHoy = Math.round(15 + r() * 30);
    g.ingresosHoy = p.tarifa.unidad === 'kWh'
      ? Math.round(g.kwhHoy * p.tarifa.valor)
      : Math.round(g.sesionesHoy * p.tarifa.valor);
    const dispositivos = ['Teléfono – Samsung', 'Teléfono – Xiaomi', 'Laptop – HP', 'Power bank', 'Lámpara recargable'];
    for (let i = 0; i < 5; i++) {
      const minutos = [15, 20, 30, 45][Math.floor(r() * 4)];
      const total = p.tarifa.valor;
      demo.movimientos.push({
        hora: `0${8 + i}:${10 + Math.floor(r() * 49)}`.slice(-5),
        concepto: `Carga de ${dispositivos[Math.floor(r() * dispositivos.length)]} – Pista ${1 + Math.floor(r() * p.gestion.pistas.length)}`,
        cantidad: `${minutos} min`,
        tarifa: `${p.tarifa.valor} CUP / ${p.tarifa.unidad}`,
        total
      });
    }
  } else if (p.tipo === 'servicentro') {
    g.litrosHoy = Math.round(600 + r() * 1600);
    g.transaccionesHoy = Math.round(40 + r() * 100);
    const mix = { 'Gasolina 90': .6, 'Gasolina 95': .25, 'Diésel': .15 };
    g.ingresosHoy = Math.round(Object.entries(mix).reduce((acc, [tipo, peso]) => {
      const t = g.tanques.find((x) => x.tipo === tipo);
      return acc + g.litrosHoy * peso * (t ? t.precio : 132);
    }, 0));
    for (let i = 0; i < 5; i++) {
      const tanque = g.tanques[Math.floor(r() * g.tanques.length)];
      const litros = [10, 15, 20, 40][Math.floor(r() * 4)];
      demo.movimientos.push({
        hora: `0${7 + i}:${15 + Math.floor(r() * 44)}`.slice(-5),
        concepto: `Venta de ${tanque.tipo} – ${tanque.tipo === 'Diésel' ? 'Dispensador 3' : 'Dispensador ' + (tanque.id === 't1' ? 1 : 2)}`,
        cantidad: `${litros} L`,
        tarifa: `${tanque.precio} CUP / L`,
        total: litros * tanque.precio
      });
    }
  } else {
    g.m3VendidosHoy = Math.round(25 + r() * 55);
    g.clientesHoy = Math.round(5 + r() * 14);
    g.ingresosHoy = Math.round(g.m3VendidosHoy * p.tarifa.valor);
    const clientes = ['Familia Pérez', 'Cooperativa local', 'Cafetería El Sol', 'Familia Rojas', 'Comedor comunitario'];
    for (let i = 0; i < 5; i++) {
      const m3 = [4, 6, 8, 10][Math.floor(r() * 4)];
      demo.movimientos.push({
        hora: `0${8 + i}:${20 + Math.floor(r() * 39)}`.slice(-5),
        concepto: `Venta de biogás – ${clientes[Math.floor(r() * clientes.length)]}`,
        cantidad: `${m3} m³`,
        tarifa: `${p.tarifa.valor} CUP / m³`,
        total: m3 * p.tarifa.valor
      });
    }
  }

  for (let i = 6; i >= 0; i--) {
    const d = new Date(Date.now() - i * 86400000);
    demo.chart.push({
      dia: DIAS[d.getDay()],
      valor: i === 0 ? g.ingresosHoy : Math.round(g.ingresosHoy * (0.5 + r() * 0.8)),
      hoy: i === 0
    });
  }
  demo.movimientos.reverse();
  p._demo = demo;
  return demo;
}

/* ------------------------------ DOM -------------------------------- */

const $ = (sel) => document.querySelector(sel);
const vistas = { landing: '#vista-landing', mapa: '#vista-mapa', cursos: '#vista-cursos', 'mis-puntos': '#vista-mis-puntos', gestion: '#vista-gestion', 'admin-cursos': '#vista-admin-cursos', inversion: '#vista-inversion', modulos: '#vista-modulos' };

function showView(nombre) {
  if ((nombre === 'mis-puntos' || nombre === 'gestion') && state.modo !== 'pro') nombre = 'mapa';
  if (nombre === 'mis-puntos' && state.modo === 'pro' && !moduloActivo('puntos-pro')) {
    toast('Contrata el módulo «Publicación de puntos» para administrar tus puntos', 'rojo');
    nombre = 'modulos';
  }
  if (nombre === 'gestion' && state.modo === 'pro' && !moduloActivo('gestion-interna')) {
    toast('La gestión interna requiere contratar el módulo «Gestión interna»', 'rojo');
    nombre = 'modulos';
  }
  if (nombre === 'admin-cursos' && state.modo !== 'admin') nombre = 'mapa';
  if (state.vistaActual !== nombre) state.vistaAnterior = state.vistaActual;
  state.vistaActual = nombre;

  document.querySelectorAll('.vista').forEach((v) => v.classList.remove('activa'));
  $(vistas[nombre]).classList.add('activa');

  const objetivo = nombre === 'gestion' ? 'mis-puntos' : nombre;
  document.querySelectorAll('#navLinks a').forEach((a) => {
    a.classList.toggle('active', a.dataset.nav === objetivo);
  });
  window.scrollTo({ top: 0, behavior: 'smooth' });

  if (nombre === 'mapa' && mapa) setTimeout(() => mapa.invalidateSize(), 60);
  if (nombre === 'landing') renderLanding();
  if (nombre === 'mis-puntos') renderMisPuntos();
  if (nombre === 'cursos') renderCursos();
  if (nombre === 'admin-cursos') renderAdminCursos();
  if (nombre === 'inversion') renderInversion();
  if (nombre === 'modulos') renderModulos();
}

/* ----------------------------- Toasts ------------------------------ */

function toast(mensaje, tipo = 'success') {
  const iconos = { success: 'fa-circle-check', amarillo: 'fa-bolt', rojo: 'fa-circle-exclamation' };
  const el = document.createElement('div');
  el.className = `toast toast-${tipo}`;
  el.innerHTML = `<i class="fa-solid ${iconos[tipo] || iconos.success}"></i><span>${esc(mensaje)}</span>`;
  $('#toasts').appendChild(el);
  setTimeout(() => {
    el.classList.add('desapareciendo');
    setTimeout(() => el.remove(), 320);
  }, 3200);
}

/* ---------------------------- Modales ------------------------------ */

function abrirModal(id) { $(id).classList.remove('oculto'); }
function cerrarModal(id) { $(id).classList.add('oculto'); }

document.addEventListener('click', (e) => {
  if (e.target.closest('[data-cerrar-modal]')) {
    const back = e.target.closest('.modal-back');
    if (back) back.classList.add('oculto');
  }
});

document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape') document.querySelectorAll('.modal-back').forEach((m) => m.classList.add('oculto'));
});

document.querySelectorAll('.modal-back').forEach((back) => {
  back.addEventListener('click', (e) => { if (e.target === back) back.classList.add('oculto'); });
});

/* ------------------------ Sesión / roles --------------------------- */

const USUARIOS = { pro: USUARIO_PRO, admin: USUARIO_ADMIN };
const ETIQUETA_ROL = { publico: 'Usuario público', pro: 'Usuario Pro', admin: 'Administrador' };

function nombreSesion() {
  return state.modo === 'pro' ? USUARIO_PRO.nombre
    : state.modo === 'admin' ? USUARIO_ADMIN.nombre
    : null;
}

function aplicarSesion() {
  const pro = state.modo === 'pro';
  const admin = state.modo === 'admin';
  document.querySelectorAll('.pro-only').forEach((el) => el.classList.toggle('oculto', !pro));
  document.querySelectorAll('.admin-only').forEach((el) => el.classList.toggle('oculto', !admin));
  $('#btnModoTexto').textContent = nombreSesion() || 'Iniciar sesión';
  $('#btnModoIcono').className = pro ? 'fa-solid fa-id-card-clip'
    : admin ? 'fa-solid fa-user-gear' : 'fa-solid fa-user';
  $('#nombrePro').textContent = USUARIO_PRO.nombre;
  const btn = $('#btnModo');
  btn.classList.toggle('btn-rojo', pro);
  btn.classList.toggle('btn-azul', admin);
  btn.classList.toggle('btn-outline', !pro && !admin);
}

function abrirModalRol() {
  document.querySelectorAll('#modalRol .rol-op').forEach((b) => {
    b.classList.toggle('activo', b.dataset.rol === state.modo);
  });
  abrirModal('#modalRol');
}

function establecerRol(rol) {
  cerrarModal('#modalRol');
  if (!['publico', 'pro', 'admin'].includes(rol)) return;
  if (rol === state.modo) {
    toast(`Ya estás en sesión como ${ETIQUETA_ROL[rol]}`);
    return;
  }
  state.modo = rol;
  aplicarSesion();
  renderLista();
  refrescarMarcadores();
  if (rol === 'pro') {
    toast(`Sesión iniciada como ${USUARIO_PRO.nombre}`, 'amarillo');
    /* El guard de showView lleva a «Módulos» si aún no contrató el módulo de publicación */
    showView('mis-puntos');
  } else if (rol === 'admin') {
    toast(`Sesión iniciada como ${USUARIO_ADMIN.nombre}`, 'amarillo');
    showView('admin-cursos');
  } else {
    toast('Volviste al modo usuario público');
    showView('mapa');
  }
  persistir();
}

$('#modalRol').addEventListener('click', (e) => {
  const opcion = e.target.closest('[data-rol]');
  if (opcion) establecerRol(opcion.dataset.rol);
});

/* ------------------------ Estadísticas hero ------------------------ */

function renderHeroStats() {
  const conteo = { solinera: 0, servicentro: 0, biogas: 0 };
  const provincias = new Set();
  PUNTOS.forEach((p) => { conteo[p.tipo]++; provincias.add(p.provincia); });

  $('#heroStats').innerHTML = `
    ${statCard('amarillo', 'fa-sun', conteo.solinera, 'Solineras activas')}
    ${statCard('rojo', 'fa-gas-pump', conteo.servicentro, 'Servicentros')}
    ${statCard('azul', 'fa-fire-flame-simple', conteo.biogas, 'Puntos de biogás')}
    ${statCard('tinta', 'fa-map-pin', provincias.size, 'Provincias cubiertas')}
  `;
}

const statCard = (color, icono, num, label) => `
  <div class="stat-card">
    <span class="stat-ic ${color}"><i class="fa-solid ${icono}"></i></span>
    <span class="stat-num">${num}</span>
    <span class="stat-label">${label}</span>
  </div>
`;

/* ------------------------- Chips de filtro ------------------------- */

function renderChips() {
  const conteo = { todos: PUNTOS.length, solinera: 0, servicentro: 0, biogas: 0 };
  PUNTOS.forEach((p) => conteo[p.tipo]++);

  const defs = [
    ['todos', 'fa-layer-group', 'Todos'],
    ['solinera', 'fa-sun', 'Solineras'],
    ['servicentro', 'fa-gas-pump', 'Servicentros'],
    ['biogas', 'fa-fire-flame-simple', 'Biogás']
  ];

  /* La capa de inversión es parte del módulo «Bolsa de inversión»:
     su chip solo aparece con el módulo contratado. */
  if (moduloActivo('inversion')) defs.push(['inversion', 'fa-handshake', 'Inversión']);

  $('#chipsFiltro').innerHTML = defs.map(([key, icono, label]) => {
    const activo = state.filtro === key;
    const clase = key === 'todos' ? 'chip-activo-todos' : `chip-activo-${key}`;
    const conteoChipo = key === 'inversion' ? INVERSIONES.length : conteo[key];
    return `<button class="chip ${activo ? clase : ''}" data-filtro="${key}">
      <i class="fa-solid ${icono}"></i> ${label} <span class="contador">${conteoChipo}</span>
    </button>`;
  }).join('');
}

$('#chipsFiltro').addEventListener('click', (e) => {
  const chip = e.target.closest('[data-filtro]');
  if (!chip) return;
  state.filtro = chip.dataset.filtro;
  renderChips();
  refrescarMarcadores();
  renderLista();
});

$('#inputBuscar').addEventListener('input', (e) => {
  state.busqueda = e.target.value.trim().toLowerCase();
  renderLista();
});

/* --------------------------- Mapa Leaflet -------------------------- */

let mapa = null;
let capaMarcadores = null;
let capasBase = {};
let capaBaseActiva = null;
let erroresTiles = 0;
let cambiandoCapa = false;
const marcadoresPorId = {};
const miniMapa = { mapa: null, marcador: null, coords: null };

/* Capas base con mosaicos reales y sin clave de API. Esri ArcGIS Online y
   OpenTopoMap funcionan en pruebas locales; los servidores de OpenStreetMap
   responden 403 cuando detectan un uso fuera de su política de mosaicos y
   CARTO exige hoy una clave de API. */
const CAPAS_BASE = {
  esri: {
    nombre: 'Calles (Esri)',
    url: 'https://server.arcgisonline.com/ArcGIS/rest/services/World_Street_Map/MapServer/tile/{z}/{y}/{x}',
    maxZoom: 19,
    atribucion: 'Tiles &copy; Esri &mdash; Source: Esri, DeLorme, NAVTEQ, USGS'
  },
  sat: {
    nombre: 'Satélite (Esri)',
    url: 'https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}',
    maxZoom: 19,
    atribucion: 'Imágenes &copy; Esri &mdash; Source: Esri, Maxar, Earthstar Geographics'
  },
  topo: {
    nombre: 'Topográfico (OpenTopoMap)',
    url: 'https://tile.opentopomap.org/{z}/{x}/{y}.png',
    maxZoom: 17,
    atribucion: '&copy; <a href="https://www.opentopomap.org/credits">OpenTopoMap</a> (CC-BY-SA) &middot; &copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
  },
  osm: {
    nombre: 'OpenStreetMap clásico',
    url: 'https://tile.openstreetmap.org/{z}/{x}/{y}.png',
    maxZoom: 19,
    atribucion: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
  }
};

function initMapa() {
  if (typeof L === 'undefined') {
    $('#mapa').innerHTML = '<div style="padding:40px;text-align:center;color:#5B6B84;font-family:Inter">' +
      '<i class="fa-solid fa-wifi" style="font-size:28px"></i><p style="margin-top:10px">El mapa real requiere conexión a internet.</p></div>';
    return;
  }

  mapa = L.map('mapa', { scrollWheelZoom: true }).setView([21.52, -79.02], 6.3);

  capasBase = {};
  Object.entries(CAPAS_BASE).forEach(([clave, conf]) => {
    const capa = L.tileLayer(conf.url, {
      maxZoom: conf.maxZoom,
      attribution: conf.atribucion,
      subdomains: conf.subdominios || 'abc'
    });
    capa.__clave = clave;
    capa.on('tileerror', () => manejarErrorTiles());
    capasBase[clave] = capa;
  });

  const inicial = capasBase[state.capaBase] ? state.capaBase : 'esri';
  capaBaseActiva = capasBase[inicial];
  capaBaseActiva.addTo(mapa);

  mapa.on('baselayerchange', (e) => {
    if (e.layer && e.layer.__clave) {
      capaBaseActiva = e.layer;
      state.capaBase = e.layer.__clave;
      erroresTiles = 0;
      persistir();
    }
  });

  const capasParaControl = {};
  Object.keys(capasBase).forEach((k) => { capasParaControl[CAPAS_BASE[k].nombre] = capasBase[k]; });
  L.control.layers(capasParaControl, null, { position: 'topright', collapsed: true }).addTo(mapa);

  capaMarcadores = L.layerGroup().addTo(mapa);
  refrescarMarcadores();
}

function manejarErrorTiles() {
  if (cambiandoCapa || !mapa || !capaBaseActiva) return;
  erroresTiles++;
  if (erroresTiles < 6) return;
  erroresTiles = 0;
  const actual = capaBaseActiva.__clave;
  const alternativa = actual === 'esri' ? 'osm' : 'esri';
  cambiandoCapa = true;
  mapa.removeLayer(capaBaseActiva);
  capaBaseActiva = capasBase[alternativa];
  capaBaseActiva.addTo(mapa);
  state.capaBase = alternativa;
  persistir();
  toast('El proveedor de mapas bloqueó las imágenes (403): cambiamos a un servidor alternativo. También puedes elegir otro mapa desde el control de capas.', 'rojo');
  setTimeout(() => { cambiandoCapa = false; }, 1500);
}

function popupHtml(p) {
  const t = TIPOS[p.tipo];
  const mios = state.modo === 'pro' && esMiPunto(p) && moduloActivo('gestion-interna');
  return `
    <div class="popup-head"><span class="dot" style="background:${t.color}"></span>${esc(p.nombre)}</div>
    <div class="popup-sub">${t.label} · ${esc(p.provincia)}</div>
    <div class="popup-tags">
      <span class="badge-tipo ${p.tipo}"><i class="fa-solid ${t.icono}"></i> ${t.label}</span>
      <span class="pill-estado ${p.estado}">${estadoLabel(p.estado)}</span>
    </div>
    <div class="popup-tarifa"><strong>${p.tarifa.valor} CUP</strong> / ${p.tarifa.unidad}</div>
    <button class="btn btn-azul btn-mini" style="width:100%;justify-content:center" onclick="__app.verDetalle('${p.id}')">Ver detalles</button>
    ${mios ? `<button class="btn btn-amarillo btn-mini" style="width:100%;justify-content:center;margin-top:6px" onclick="__app.abrirGestion('${p.id}')"><i class="fa-solid fa-sliders"></i> Gestión interna</button>` : ''}
  `;
}

function refrescarMarcadores() {
  if (!mapa) return;
  capaMarcadores.clearLayers();
  Object.keys(marcadoresPorId).forEach((k) => delete marcadoresPorId[k]);

  /* Capa de inversión extranjera (módulo contratado) */
  if (state.filtro === 'inversion') {
    INVERSIONES.forEach((p) => {
      const m = L.circleMarker(p.coords, {
        radius: 10,
        weight: 2.5,
        color: '#FFFFFF',
        fillColor: '#14498F',
        fillOpacity: 1
      });
      m.bindTooltip(p.nombre, { direction: 'top', offset: [0, -6] });
      m.bindPopup(popupHtmlInversion(p), { maxWidth: 260, minWidth: 210 });
      m.addTo(capaMarcadores);
      marcadoresPorId[p.id] = m;
    });
    return;
  }

  const filtrados = PUNTOS.filter((p) => state.filtro === 'todos' || p.tipo === state.filtro);

  filtrados.forEach((p) => {
    const t = TIPOS[p.tipo];
    const m = L.circleMarker(p.coords, {
      radius: 9,
      weight: 2.5,
      color: '#FFFFFF',
      fillColor: p.estado === 'mantenimiento' ? '#9AA7B8' : t.color,
      fillOpacity: 1
    });
    m.bindTooltip(p.nombre, { direction: 'top', offset: [0, -6] });
    m.bindPopup(popupHtml(p), { maxWidth: 260, minWidth: 210 });
    m.addTo(capaMarcadores);
    marcadoresPorId[p.id] = m;
  });
}

function irAlPunto(id) {
  const p = PUNTOS.find((x) => x.id === id);
  if (!p || !mapa) return;
  showView('mapa');
  mapa.flyTo(p.coords, 11, { duration: 0.9 });
  setTimeout(() => {
    const m = marcadoresPorId[id];
    if (m) m.openPopup();
    else refrescarMarcadores();
  }, 950);
}

const estadoLabel = (estado) => ({
  operativo: 'Operativo', mantenimiento: 'En mantenimiento',
  libre: 'Libre', ocupada: 'Ocupada', activo: 'Activo', activa: 'Activa', inactivo: 'Inactivo'
}[estado] || estado);

/* --------------------------- Lista lateral ------------------------- */

function renderLista() {
  /* Con el filtro de inversión la lista muestra los lugares habilitados */
  if (state.filtro === 'inversion') {
    const q = state.busqueda;
    const lugares = INVERSIONES.filter((p) => !q || p.nombre.toLowerCase().includes(q) || p.provincia.toLowerCase().includes(q));
    if (!lugares.length) {
      $('#listaPuntos').innerHTML = `<div class="empty-state"><i class="fa-solid fa-magnifying-glass"></i><h3>Sin resultados</h3><p>No hay lugares que coincidan con la búsqueda.</p></div>`;
      return;
    }
    $('#listaPuntos').innerHTML = lugares.map((p) => {
      const t = TIPOS[p.sector];
      return `
      <div class="punto-item" data-inv-id="${p.id}">
        <span class="punto-dot" style="background:#14498F"></span>
        <div class="punto-info">
          <span class="punto-nombre">${esc(p.nombre)}</span>
          <span class="punto-meta"><i class="fa-solid fa-location-dot"></i>${esc(p.provincia)} · ${t.label}</span>
          <div class="punto-tags">
            <span class="pill-inv ${p.estado}">${estadoInversionLabel(p.estado)}</span>
            <span class="badge-tipo" style="background:#E8F0FB;color:#14498F"><i class="fa-solid fa-sack-dollar"></i> ${fmtMontoInversion(p)}</span>
          </div>
        </div>
      </div>
    `;
    }).join('');
    return;
  }

  const lista = PUNTOS.filter((p) => {
    const pasaFiltro = state.filtro === 'todos' || p.tipo === state.filtro;
    const q = state.busqueda;
    const pasaBusqueda = !q || p.nombre.toLowerCase().includes(q) || p.provincia.toLowerCase().includes(q) || p.direccion.toLowerCase().includes(q);
    return pasaFiltro && pasaBusqueda;
  });

  if (!lista.length) {
    $('#listaPuntos').innerHTML = `<div class="empty-state"><i class="fa-solid fa-magnifying-glass"></i><h3>Sin resultados</h3><p>No hay puntos que coincidan con la búsqueda.</p></div>`;
    return;
  }

  $('#listaPuntos').innerHTML = lista.map((p) => {
    const t = TIPOS[p.tipo];
    return `
      <div class="punto-item" data-id="${p.id}">
        <span class="punto-dot" style="background:${t.color}"></span>
        <div class="punto-info">
          <span class="punto-nombre">${esc(p.nombre)}</span>
          <span class="punto-meta"><i class="fa-solid fa-location-dot"></i>${esc(p.direccion)} · ${esc(p.provincia)}</span>
          <div class="punto-tags">
            <span class="badge-tipo ${p.tipo}"><i class="fa-solid ${t.icono}"></i> ${t.label}</span>
            <span class="pill-estado ${p.estado}">${estadoLabel(p.estado)}</span>
            ${esMiPunto(p) && state.modo === 'pro' ? '<span class="badge-tipo servicentro" style="background:#EDF1F7;color:#1B2740"><i class="fa-solid fa-star"></i> Mi punto</span>' : ''}
          </div>
        </div>
      </div>
    `;
  }).join('');
}

$('#listaPuntos').addEventListener('click', (e) => {
  const item = e.target.closest('.punto-item');
  if (!item) return;
  if (item.dataset.invId) irAInversion(item.dataset.invId);
  else irAlPunto(item.dataset.id);
});

/* ---------------------- Modal de detalle público ------------------- */

function verDetalle(id) {
  const p = PUNTOS.find((x) => x.id === id);
  if (!p) return;
  const t = TIPOS[p.tipo];
  const enlace = `https://www.openstreetmap.org/?mlat=${p.coords[0]}&mlon=${p.coords[1]}#map=16/${p.coords[0]}/${p.coords[1]}`;
  const mios = state.modo === 'pro' && esMiPunto(p) && moduloActivo('gestion-interna');

  $('#detalleContenido').innerHTML = `
    <div class="det-cab">
      <div class="det-tags">
        <span class="badge-tipo ${p.tipo}"><i class="fa-solid ${t.icono}"></i> ${t.label}</span>
        <span class="pill-estado ${p.estado}">${estadoLabel(p.estado)}</span>
        ${esMiPunto(p) ? '<span class="badge-tipo servicentro" style="background:#EDF1F7;color:#1B2740"><i class="fa-solid fa-star"></i> Mi punto</span>' : ''}
      </div>
      <div class="det-titulo">${esc(p.nombre)}</div>
      <div class="det-sub"><i class="fa-solid fa-location-dot"></i> ${esc(p.direccion)} · ${esc(p.provincia)}</div>
    </div>

    <div class="det-info">
      <div class="det-campo"><div class="etq">Horario</div><div class="val"><i class="fa-regular fa-clock"></i> ${esc(p.horario)}</div></div>
      <div class="det-campo"><div class="etq">${t.tarifaLabel}</div><div class="val"><i class="fa-solid fa-tag"></i> ${p.tarifa.valor} CUP / ${p.tarifa.unidad}</div></div>
    </div>

    <div class="det-descripcion">${esc(p.descripcion)}</div>

    <div class="det-campo" style="margin-bottom:14px"><div class="etq">Servicios</div>
      <div class="det-servicios">${p.servicios.map((s) => `<span>${esc(s)}</span>`).join('')}</div>
    </div>

    <div class="det-acciones">
      ${mios ? `<button class="btn btn-amarillo" onclick="__app.abrirGestion('${p.id}')"><i class="fa-solid fa-sliders"></i> Gestión interna</button>` : ''}
      <a class="btn btn-outline" href="${enlace}" target="_blank" rel="noopener"><i class="fa-solid fa-diamond-turn-right"></i> Cómo llegar</a>
      ${!state.modo ? '' : ''}
      ${state.modo !== 'pro' ? '<span class="nota"><i class="fa-solid fa-circle-info"></i> Activa el modo Pro para administrar puntos</span>' : ''}
    </div>
  `;
  abrirModal('#modalDetalle');
}

/* --------------------- Vista Mis puntos (Pro) ---------------------- */

function renderMisPuntos() {
  const mios = PUNTOS.filter(esMiPunto);

  if (!mios.length) {
    $('#gridMisPuntos').innerHTML = `
      <div class="empty-state">
        <i class="fa-solid fa-store-slash"></i>
        <h3>Aún no publicas puntos</h3>
        <p>Usa el botón <strong>Añadir nuevo punto</strong> para publicar tu primera solinera, servicentro o punto de biogás.</p>
      </div>`;
    return;
  }

  $('#gridMisPuntos').innerHTML = mios.map((p) => {
    asegurarDemo(p);
    const t = TIPOS[p.tipo];
    const g = p.gestion;
    const kpi = p.tipo === 'servicentro' ? `${fmtNum(g.litrosHoy || 0)} L vendidos hoy`
      : p.tipo === 'biogas' ? `${fmtNum(g.m3VendidosHoy || 0)} m³ vendidos hoy`
      : `${fmtNum(g.kwhHoy || 0)} kWh cargados hoy`;
    return `
      <div class="mp-card">
        <div class="mp-cab">
          <span class="mp-icono" style="background:${t.color}22;color:${t.color}"><i class="fa-solid ${t.icono}"></i></span>
          <div>
            <div class="mp-titulo">${esc(p.nombre)}</div>
            <div class="mp-sub"><i class="fa-solid fa-location-dot"></i> ${esc(p.provincia)} · ${estadoLabel(p.estado)}</div>
          </div>
        </div>
        <div class="mp-datos">
          <span class="badge-tipo ${p.tipo}"><i class="fa-solid ${t.icono}"></i> ${t.label}</span>
          <span class="pill-estado ${p.estado}">${estadoLabel(p.estado)}</span>
          <span class="badge-tipo" style="background:#EDF1F7;color:#1B2740"><i class="fa-solid fa-tag"></i> ${p.tarifa.valor} CUP/${p.tarifa.unidad}</span>
        </div>
        <div class="mp-sub"><i class="fa-solid fa-chart-line"></i> ${kpi} · ${fmtCUP(g.ingresosHoy || 0)}</div>
        <div class="mp-pie">
          <button class="btn btn-azul btn-mini" onclick="__app.abrirGestion('${p.id}')"><i class="fa-solid fa-sliders"></i> Gestión interna</button>
          <button class="btn btn-outline btn-mini" onclick="__app.irAlPunto('${p.id}')"><i class="fa-solid fa-map-location-dot"></i> Ver en mapa</button>
        </div>
      </div>
    `;
  }).join('');
}

/* --------------------- Vista Gestión interna ----------------------- */

function abrirGestion(id) {
  const p = PUNTOS.find((x) => x.id === id);
  if (!p) return;
  cerrarModal('#modalDetalle');
  cerrarModal('#modalCobro');
  /* La operación diaria del punto pertenece al módulo «Gestión interna» */
  if (!moduloActivo('gestion-interna')) {
    toast('La gestión interna es un módulo aparte: contrátalo para operar tus puntos', 'rojo');
    showView('modulos');
    return;
  }
  window.__appContext.punto = p;
  renderGestion(p);
  showView('gestion');
}

function volverGestion() {
  showView(state.vistaAnterior || 'mis-puntos');
}

function renderGestion(p) {
  asegurarDemo(p);
  const t = TIPOS[p.tipo];
  const g = p.gestion;
  const demo = p._demo;

  const kpis = p.tipo === 'solinera' ? `
    ${kpiCard('amarillo', 'fa-battery-three-quarters', fmtNum(g.kwhHoy) + ' kWh', 'Energía vendida hoy')}
    ${kpiCard('azul', 'fa-mobile-screen', fmtNum(g.sesionesHoy), 'Sesiones de carga')}
    ${kpiCard('tinta', 'fa-coins', fmtCUP(g.ingresosHoy), 'Ingresos del día')}
    ${kpiCard('rojo', 'fa-charging-station', `${g.pistas.filter((x) => x.estado === 'ocupada').length}/${g.pistas.length}`, 'Pistas ocupadas')}
  ` : p.tipo === 'servicentro' ? `
    ${kpiCard('rojo', 'fa-gas-pump', fmtNum(g.litrosHoy) + ' L', 'Combustible vendido hoy')}
    ${kpiCard('amarillo', 'fa-receipt', fmtNum(g.transaccionesHoy), 'Transacciones')}
    ${kpiCard('tinta', 'fa-coins', fmtCUP(g.ingresosHoy), 'Ingresos del día')}
    ${kpiCard('azul', 'fa-database', Math.round(g.tanques.reduce((a, x) => a + x.nivel / x.capacidad, 0) / g.tanques.length * 100) + '%', 'Nivel promedio de tanques')}
  ` : `
    ${kpiCard('azul', 'fa-fire-flame-simple', fmtNum(g.biodigestores.reduce((a, x) => a + x.produccionHoy, 0)) + ' m³', 'Producción de hoy')}
    ${kpiCard('amarillo', 'fa-cubes', fmtNum(g.m3VendidosHoy) + ' m³', 'Volumen vendido')}
    ${kpiCard('tinta', 'fa-coins', fmtCUP(g.ingresosHoy), 'Ingresos del día')}
    ${kpiCard('rojo', 'fa-users', fmtNum(g.clientesHoy), 'Clientes atendidos')}
  `;

  const btnPrincipal = p.tipo === 'solinera'
    ? `<button class="btn btn-amarillo" onclick="__app.abrirCobro('${p.id}')"><i class="fa-solid fa-bolt"></i> Registrar carga</button>`
    : `<button class="btn btn-amarillo" onclick="__app.abrirCobro('${p.id}')"><i class="fa-solid fa-cash-register"></i> Registrar venta</button>`;

  const moduloCentral = p.tipo === 'solinera'
    ? panelPistas(p)
    : p.tipo === 'servicentro'
      ? panelTanques(p) + panelDispensadores(p)
      : panelBiodigestores(p) + panelVentasBiogas(p);

  const moduloReportes = moduloActivo('facturacion');
  const reportes = moduloReportes
    ? panelChart(demo)
    : panelUpsellFacturacion();

  $('#gestionContenido').innerHTML = `
    <div class="gest-wrap">
      <div class="gest-cab">
        <div class="gest-izq">
          <button class="btn btn-outline btn-mini gest-volver" onclick="__app.volverGestion()"><i class="fa-solid fa-arrow-left"></i> Volver</button>
          <div class="gest-titulo-row">
            <h2 class="gest-titulo">${esc(p.nombre)}</h2>
            <span class="badge-tipo ${p.tipo}"><i class="fa-solid ${t.icono}"></i> ${t.label}</span>
            <span class="pill-estado ${p.estado}">${estadoLabel(p.estado)}</span>
            <span class="badge-tipo" style="background:#FFF4DC;color:#8A5D00"><i class="fa-solid fa-user-shield"></i> Módulo interno</span>
          </div>
          <div class="gest-sub"><i class="fa-solid fa-location-dot"></i> ${esc(p.direccion)} · ${esc(p.provincia)} · <i class="fa-regular fa-clock"></i> ${esc(p.horario)}</div>
        </div>
        <div style="display:flex;gap:10px;flex-wrap:wrap">
          ${btnPrincipal}
          <button class="btn btn-outline" onclick="__app.irAlPunto('${p.id}')"><i class="fa-solid fa-map-location-dot"></i> Ver en el mapa</button>
        </div>
      </div>

      <div class="kpi-grid">${kpis}</div>

      <div class="gest-grid">
        <div>${moduloCentral}</div>
        <div>
          ${reportes}
          ${panelTarifario(p)}
        </div>
      </div>

      ${moduloReportes ? panelMovimientos(demo, p) : ''}
    </div>
  `;
}

/* Panel de venta cruzada cuando el módulo de reportes no está contratado */
function panelUpsellFacturacion() {
  const m = MODULOS.find((x) => x.id === 'facturacion');
  return `
    <div class="panel panel-upsell">
      <div class="panel-titulo"><h3><i class="fa-solid fa-file-invoice-dollar icono-azul"></i> Reportes y facturación</h3></div>
      <div class="upsell-cuerpo">
        <i class="fa-solid fa-lock"></i>
        <div>
          <strong>Módulo no contratado</strong>
          <p>Con este módulo verás el gráfico de ingresos de los últimos 7 días, el libro de movimientos de este punto y el resumen de facturación del día.</p>
          <button class="btn btn-azul btn-mini" onclick="__app.contratarModulo('facturacion')"><i class="fa-solid fa-bolt"></i> Contratar por ${fmtCUP(m.precio)}/mes (demo)</button>
        </div>
      </div>
    </div>
  `;
}

const kpiCard = (color, icono, num, label) => `
  <div class="kpi-card">
    <span class="kpi-ic ${color}"><i class="fa-solid ${icono}"></i></span>
    <div><div class="kpi-num">${num}</div><div class="kpi-label">${label}</div></div>
  </div>
`;

/* --- Panel: pistas de carga (solinera) --- */
function panelPistas(p) {
  const g = p.gestion;
  const filas = g.pistas.map((pista) => {
    const accion = pista.estado === 'libre'
      ? `<button class="btn btn-azul btn-mini" onclick="__app.abrirCobro('${p.id}','${pista.id}')"><i class="fa-solid fa-bolt"></i> Registrar carga</button>`
      : pista.estado === 'ocupada'
        ? `<button class="btn btn-outline btn-mini" onclick="__app.liberarPista('${p.id}','${pista.id}')"><i class="fa-solid fa-user-slash"></i> Liberar</button>`
        : `<button class="btn btn-outline btn-mini" onclick="__app.habilitarPista('${p.id}','${pista.id}')"><i class="fa-solid fa-screwdriver-wrench"></i> Habilitar</button>`;
    return `
      <tr>
        <td><strong>${pista.nombre}</strong></td>
        <td><span class="pill-estado ${pista.estado}">${estadoLabel(pista.estado)}</span></td>
        <td>${pista.dispositivo ? esc(pista.dispositivo) : '—'}</td>
        <td>${pista.potencia} W</td>
        <td>${pista.inicio || '—'}</td>
        <td>${pista.minRestantes ? pista.minRestantes + ' min' : '—'}</td>
        <td class="num">${pista.cobroAcum ? fmtCUP(pista.cobroAcum) : '—'}</td>
        <td><div class="acciones-cell">${accion}</div></td>
      </tr>
    `;
  }).join('');

  return `
    <div class="panel">
      <div class="panel-titulo">
        <h3><i class="fa-solid fa-charging-station icono-amarillo"></i> Pistas de carga</h3>
        <button class="btn btn-amarillo btn-mini" onclick="__app.abrirCobro('${p.id}')"><i class="fa-solid fa-plus"></i> Nueva carga</button>
      </div>
      <div class="tabla-scroll">
        <table class="tabla">
          <thead><tr><th>Pista</th><th>Estado</th><th>Dispositivo</th><th>Potencia</th><th>Inicio</th><th>Restante</th><th>Cobro acumulado</th><th>Acciones</th></tr></thead>
          <tbody>${filas}</tbody>
        </table>
      </div>
    </div>
  `;
}

/* --- Panel: tanques (servicentro) --- */
function panelTanques(p) {
  const colores = { 'Gasolina 90': '#E23B3B', 'Gasolina 95': '#B02424', 'Diésel': '#1B2740' };
  const cards = p.gestion.tanques.map((tanque) => {
    const pct = Math.round(tanque.nivel / tanque.capacidad * 100);
    return `
      <div class="tanque-card">
        <div class="tanque-cab">
          <span class="tanque-nombre">${tanque.tipo}</span>
          <span class="tanque-precio">${tanque.precio} CUP/L</span>
        </div>
        <div class="tanque-bar"><div class="tanque-fill" style="width:${pct}%;background:${colores[tanque.tipo] || '#1E63C9'}"></div></div>
        <div class="tanque-nivel"><span>${fmtNum(tanque.nivel)} L</span><strong>${pct}%</strong></div>
      </div>
    `;
  }).join('');

  return `
    <div class="panel">
      <div class="panel-titulo"><h3><i class="fa-solid fa-database icono-rojo"></i> Tanques de combustible</h3></div>
      <div class="tanque-grid">${cards}</div>
    </div>
  `;
}

function panelDispensadores(p) {
  const filas = p.gestion.dispensadores.map((d) => `
    <tr>
      <td><strong>${d.nombre}</strong></td>
      <td>${d.combustible}</td>
      <td><span class="pill-estado activo">${d.estado}</span></td>
      <td class="num">${fmtNum(d.litrosHoy)} L</td>
      <td class="num">${fmtCUP(d.ingresosHoy)}</td>
    </tr>
  `).join('');

  return `
    <div class="panel">
      <div class="panel-titulo"><h3><i class="fa-solid fa-gas-pump icono-rojo"></i> Dispensadores</h3></div>
      <div class="tabla-scroll">
        <table class="tabla">
          <thead><tr><th>Dispensador</th><th>Combustible</th><th>Estado</th><th>Ventas hoy</th><th>Ingresos hoy</th></tr></thead>
          <tbody>${filas}</tbody>
        </table>
      </div>
    </div>
  `;
}

/* --- Panel: biodigestores (biogás) --- */
function panelBiodigestores(p) {
  const cards = p.gestion.biodigestores.map((b) => `
    <div class="bio-card">
      <div class="bio-nombre"><span>${esc(b.nombre)}</span><span class="pill-estado activo">${estadoLabel(b.estado)}</span></div>
      <div class="bio-num">${b.produccionHoy} <small>m³ producidos hoy</small></div>
      <div class="bio-meta"><i class="fa-solid fa-gauge-high"></i> Capacidad del digestor: ${b.capacidad} m³</div>
      <div class="progress"><div class="progress-bar" style="width:${Math.round(b.produccionHoy / b.capacidad * 100)}%"></div></div>
    </div>
  `).join('');

  return `
    <div class="panel">
      <div class="panel-titulo"><h3><i class="fa-solid fa-fire-flame-simple icono-azul"></i> Biodigestores</h3></div>
      <div class="bio-grid">${cards}</div>
    </div>
  `;
}

function panelVentasBiogas(p) {
  const demo = p._demo;
  const filas = demo.movimientos.slice(0, 4).map((m) => `
    <tr><td><strong>${esc(m.concepto.replace('Venta de biogás – ', ''))}</strong></td><td class="num">${m.cantidad}</td><td class="num">${fmtCUP(m.total)}</td></tr>
  `).join('');
  return `
    <div class="panel">
      <div class="panel-titulo"><h3><i class="fa-solid fa-truck-ramp-box icono-azul"></i> Entregas recientes</h3></div>
      <div class="tabla-scroll">
        <table class="tabla" style="min-width:340px">
          <thead><tr><th>Cliente / destino</th><th>Volumen</th><th>Importe</th></tr></thead>
          <tbody>${filas}</tbody>
        </table>
      </div>
    </div>
  `;
}

/* --- Panel: gráfico últimos 7 días --- */
function panelChart(demo) {
  const max = Math.max(...demo.chart.map((c) => c.valor), 1);
  const barras = demo.chart.map((c) => `
    <div class="barra-col ${c.hoy ? 'hoy' : ''}">
      <span class="barra-valor">${fmtCompacto(c.valor)}</span>
      <div class="barra ${c.hoy ? 'hoy' : ''}" style="height:${Math.max(6, c.valor / max * 100)}%" title="${c.dia}: ${fmtCUP(c.valor)}"></div>
      <span class="barra-label">${c.dia}</span>
    </div>
  `).join('');

  return `
    <div class="panel">
      <div class="panel-titulo"><h3><i class="fa-solid fa-chart-column icono-azul"></i> Ingresos últimos 7 días</h3></div>
      <div class="chart-cab"><span>Importes en CUP</span><span><span class="dot" style="background:var(--amarillo)"></span> hoy</span></div>
      <div class="chart-barras">${barras}</div>
    </div>
  `;
}

/* --- Panel: tarifario y servicios --- */
function panelTarifario(p) {
  const t = TIPOS[p.tipo];
  const filas = [
    [t.tarifaLabel, `${p.tarifa.valor} CUP / ${p.tarifa.unidad}`],
    ['Horario de atención', esc(p.horario)],
    ['Provincia', esc(p.provincia)],
    ...p.servicios.map((s) => [s, '<i class="fa-solid fa-check icono-azul"></i>'])
  ];
  return `
    <div class="panel">
      <div class="panel-titulo"><h3><i class="fa-solid fa-file-invoice-dollar icono-azul"></i> Tarifario del punto</h3></div>
      <div class="tarifario">
        ${filas.map(([k, v]) => `<div class="tarifario-fila"><span>${k}</span><span class="tarifario-valor">${v}</span></div>`).join('')}
      </div>
    </div>
  `;
}

/* --- Panel: movimientos --- */
function panelMovimientos(demo, p) {
  const filas = demo.movimientos.map((m) => `
    <tr>
      <td>${m.hora}</td>
      <td>${esc(m.concepto)}</td>
      <td class="num">${m.cantidad}</td>
      <td>${m.tarifa}</td>
      <td class="num">${fmtCUP(m.total)}</td>
    </tr>
  `).join('');

  return `
    <div class="panel">
      <div class="panel-titulo"><h3><i class="fa-solid fa-clock-rotate-left icono-azul"></i> Movimientos de hoy</h3>
        <span class="nota">${demo.movimientos.length} operaciones registradas</span></div>
      <div class="tabla-scroll">
        <table class="tabla">
          <thead><tr><th>Hora</th><th>Concepto</th><th>Cantidad</th><th>Tarifa</th><th>Importe</th></tr></thead>
          <tbody>${filas}</tbody>
        </table>
      </div>
    </div>
  `;
}

/* ------------------ Registrar carga / venta (modal) ------------------ */

function abrirCobro(puntoId, pistaId = null) {
  const p = PUNTOS.find((x) => x.id === puntoId);
  if (!p) return;
  const g = p.gestion;
  const C = window.__appContext;
  C.punto = p;
  C.pistaId = pistaId;

  if (p.tipo === 'solinera') {
    $('#cobroTitulo').innerHTML = '<i class="fa-solid fa-bolt icono-amarillo"></i> Registrar carga';
    const libres = g.pistas.filter((x) => x.estado === 'libre');
    if (!libres.length && !pistaId) {
      toast('No hay pistas libres en este momento', 'rojo');
      return;
    }
    const opciones = libres.map((x) => `<option value="${x.id}">${x.nombre} (${x.potencia} W)</option>`).join('');
    $('#cobroCuerpo').innerHTML = `
      <div class="campo" style="margin-bottom:12px">
        <label>Pista</label>
        <select id="cbPista">${opciones}</select>
      </div>
      <div class="campo" style="margin-bottom:12px">
        <label>Dispositivo</label>
        <input type="text" id="cbDispositivo" placeholder="Ej.: Teléfono – Samsung" value="Teléfono móvil" />
      </div>
      <div class="campo" style="margin-bottom:12px">
        <label>Duración de la carga (minutos)</label>
        <input type="number" id="cbMinutos" min="5" step="5" value="30" ${p.tarifa.unidad === 'sesión' ? 'disabled' : ''} />
      </div>
      <div class="campo" style="margin-bottom:16px">
        <label>Cobro estimado</label>
        <div class="kpi-num" id="cbTotal" style="font-size:26px">${fmtCUP(p.tarifa.unidad === 'sesión' ? p.tarifa.valor : 15)}</div>
      </div>
      <div class="form-acciones">
        <button class="btn btn-outline" data-cerrar-modal>Cancelar</button>
        <button class="btn btn-azul" onclick="__app.confirmarCobro()"><i class="fa-solid fa-circle-check"></i> Registrar y ocupar pista</button>
      </div>
    `;
    const calcular = () => {
      if (p.tarifa.unidad === 'sesión') return;
      const pist = g.pistas.find((x) => x.id === $('#cbPista').value);
      const min = Math.max(5, parseInt($('#cbMinutos').value || '0', 10));
      const kwh = (pist.potencia * min / 60) / 1000;
      $('#cbTotal').textContent = fmtCUP(Math.max(1, Math.round(kwh * p.tarifa.valor)));
    };
    $('#cbPista').addEventListener('change', calcular);
    $('#cbMinutos').addEventListener('input', calcular);
  } else if (p.tipo === 'servicentro') {
    $('#cobroTitulo').innerHTML = '<i class="fa-solid fa-cash-register icono-rojo"></i> Registrar venta de combustible';
    $('#cobroCuerpo').innerHTML = `
      <div class="campo" style="margin-bottom:12px">
        <label>Combustible</label>
        <select id="cbTanque">${g.tanques.map((x) => `<option value="${x.id}">${x.tipo} — ${x.precio} CUP/L (${fmtNum(x.nivel)} L)</option>`).join('')}</select>
      </div>
      <div class="campo" style="margin-bottom:12px">
        <label>Cantidad de litros</label>
        <input type="number" id="cbLitros" min="1" value="10" />
      </div>
      <div class="campo" style="margin-bottom:16px">
        <label>Cobro total</label>
        <div class="kpi-num" id="cbTotal" style="font-size:26px">${fmtCUP(10 * g.tanques[0].precio)}</div>
      </div>
      <div class="form-acciones">
        <button class="btn btn-outline" data-cerrar-modal>Cancelar</button>
        <button class="btn btn-rojo" onclick="__app.confirmarCobro()"><i class="fa-solid fa-circle-check"></i> Cobrar y descontar tanque</button>
      </div>
    `;
    const calcular = () => {
      const tanque = g.tanques.find((x) => x.id === $('#cbTanque').value);
      const litros = Math.max(0, parseFloat($('#cbLitros').value || '0'));
      $('#cbTotal').textContent = fmtCUP(Math.round(litros * tanque.precio));
    };
    $('#cbTanque').addEventListener('change', calcular);
    $('#cbLitros').addEventListener('input', calcular);
  } else {
    $('#cobroTitulo').innerHTML = '<i class="fa-solid fa-fire-flame-simple icono-azul"></i> Registrar venta de biogás';
    $('#cobroCuerpo').innerHTML = `
      <div class="campo" style="margin-bottom:12px">
        <label>Cliente / destino</label>
        <input type="text" id="cbCliente" placeholder="Ej.: Cafetería El Sol" value="Cliente local" />
      </div>
      <div class="campo" style="margin-bottom:12px">
        <label>Volumen (m³)</label>
        <input type="number" id="cbM3" min="1" step="0.5" value="5" />
      </div>
      <div class="campo" style="margin-bottom:16px">
        <label>Cobro total</label>
        <div class="kpi-num" id="cbTotal" style="font-size:26px">${fmtCUP(5 * p.tarifa.valor)}</div>
      </div>
      <div class="form-acciones">
        <button class="btn btn-outline" data-cerrar-modal>Cancelar</button>
        <button class="btn btn-azul" onclick="__app.confirmarCobro()"><i class="fa-solid fa-circle-check"></i> Cobrar volumen</button>
      </div>
    `;
    $('#cbM3').addEventListener('input', () => {
      const m3 = Math.max(0, parseFloat($('#cbM3').value || '0'));
      $('#cbTotal').textContent = fmtCUP(Math.round(m3 * p.tarifa.valor));
    });
  }

  abrirModal('#modalCobro');
}

function confirmarCobro() {
  const C = window.__appContext;
  const p = C.punto;
  if (!p) return;
  const g = p.gestion;
  const demo = p._demo;
  let total = 0;

  if (p.tipo === 'solinera') {
    const pista = g.pistas.find((x) => x.id === $('#cbPista').value);
    const dispositivo = $('#cbDispositivo').value.trim() || 'Dispositivo';
    const minutos = Math.max(5, parseInt($('#cbMinutos').value || '30', 10));
    const energia = (pista.potencia * minutos / 60) / 1000;
    total = p.tarifa.unidad === 'sesión'
      ? p.tarifa.valor
      : Math.max(1, Math.round(energia * p.tarifa.valor));

    pista.estado = 'ocupada';
    pista.dispositivo = `${dispositivo}`;
    pista.inicio = horaActual();
    pista.minRestantes = minutos;
    pista.cobroAcum = total;
    g.kwhHoy += energia;
    g.sesionesHoy += 1;
    g.ingresosHoy += total;
    demo.movimientos.unshift({
      hora: horaActual(),
      concepto: `Carga de ${dispositivo} – ${pista.nombre}`,
      cantidad: `${minutos} min`,
      tarifa: `${p.tarifa.valor} CUP / ${p.tarifa.unidad}`,
      total
    });
    toast(`Carga registrada en ${pista.nombre}: ${fmtCUP(total)}`);
  } else if (p.tipo === 'servicentro') {
    const tanque = g.tanques.find((x) => x.id === $('#cbTanque').value);
    const litros = Math.max(0, parseFloat($('#cbLitros').value || '0'));
    if (litros > tanque.nivel) { toast('El tanque no tiene suficiente combustible', 'rojo'); return; }
    total = Math.round(litros * tanque.precio);
    tanque.nivel = Math.max(0, tanque.nivel - litros);
    g.litrosHoy += litros;
    g.ingresosHoy += total;
    g.transaccionesHoy += 1;
    const dispensador = g.dispensadores.find((d) => d.combustible === tanque.tipo);
    if (dispensador) { dispensador.litrosHoy += litros; dispensador.ingresosHoy += total; }
    demo.movimientos.unshift({
      hora: horaActual(),
      concepto: `Venta de ${tanque.tipo}`,
      cantidad: `${litros} L`,
      tarifa: `${tanque.precio} CUP / L`,
      total
    });
    toast(`Venta registrada: ${litros} L de ${tanque.tipo} por ${fmtCUP(total)}`);
  } else {
    const cliente = $('#cbCliente').value.trim() || 'Cliente local';
    const m3 = Math.max(0, parseFloat($('#cbM3').value || '0'));
    total = Math.round(m3 * p.tarifa.valor);
    g.m3VendidosHoy += m3;
    g.ingresosHoy += total;
    g.clientesHoy += 1;
    demo.movimientos.unshift({
      hora: horaActual(),
      concepto: `Venta de biogás – ${cliente}`,
      cantidad: `${m3} m³`,
      tarifa: `${p.tarifa.valor} CUP / m³`,
      total
    });
    toast(`Venta registrada: ${m3} m³ por ${fmtCUP(total)}`);
  }

  cerrarModal('#modalCobro');
  renderGestion(p);
}

function liberarPista(puntoId, pistaId) {
  const p = PUNTOS.find((x) => x.id === puntoId);
  const pista = p && p.gestion.pistas.find((x) => x.id === pistaId);
  if (!pista) return;
  pista.estado = 'libre';
  pista.dispositivo = null;
  pista.inicio = null;
  pista.minRestantes = 0;
  pista.cobroAcum = 0;
  toast(`${pista.nombre} liberada`);
  renderGestion(p);
}

function habilitarPista(puntoId, pistaId) {
  const p = PUNTOS.find((x) => x.id === puntoId);
  const pista = p && p.gestion.pistas.find((x) => x.id === pistaId);
  if (!pista) return;
  pista.estado = 'libre';
  toast(`${pista.nombre} reparada y disponible`, 'amarillo');
  renderGestion(p);
}

/* ------------------------- Añadir punto (Pro) ---------------------- */

function initMiniMapa() {
  if (typeof L === 'undefined') return;
  if (!miniMapa.mapa) {
    miniMapa.mapa = L.map('miniMapa', { scrollWheelZoom: false }).setView(PROVINCIAS[0].coords, 9);
    L.tileLayer('https://server.arcgisonline.com/ArcGIS/rest/services/World_Street_Map/MapServer/tile/{z}/{y}/{x}', {
      maxZoom: 18,
      attribution: 'Tiles &copy; <a href="https://www.esri.com">Esri</a> &mdash; Source: Esri, DeLorme, NAVTEQ, USGS'
    }).addTo(miniMapa.mapa);
    miniMapa.mapa.on('click', (e) => colocarMarcadorMini([e.latlng.lat, e.latlng.lng]));
  }
}

function colocarMarcadorMini(coords) {
  if (!miniMapa.mapa) return;
  miniMapa.coords = coords;
  if (miniMapa.marcador) {
    miniMapa.marcador.setLatLng(coords);
  } else {
    miniMapa.marcador = L.marker(coords, { draggable: true }).addTo(miniMapa.mapa);
    miniMapa.marcador.on('dragend', () => {
      const ll = miniMapa.marcador.getLatLng();
      miniMapa.coords = [ll.lat, ll.lng];
      actualizarCoordsInfo();
    });
  }
  actualizarCoordsInfo();
}

function actualizarCoordsInfo() {
  if (miniMapa.coords) {
    $('#coordsInfo').textContent = `Lat ${miniMapa.coords[0].toFixed(4)} · Lon ${miniMapa.coords[1].toFixed(4)}`;
  }
}

function abrirAnadirPunto() {
  if (state.modo !== 'pro') { toast('Necesitas el modo Pro para publicar puntos', 'rojo'); return; }
  if (!moduloActivo('puntos-pro')) {
    toast('La publicación de puntos es un módulo aparte: contrátalo para añadir puntos', 'rojo');
    showView('modulos');
    return;
  }
  $('#formAnadir').reset();
  $('#fProvincia').innerHTML = PROVINCIAS.map((p) => `<option value="${p.nombre}">${p.nombre}</option>`).join('');
  actualizarUnidadTarifa();
  abrirModal('#modalAnadir');
  initMiniMapa();
  if (miniMapa.mapa) {
    setTimeout(() => {
      miniMapa.mapa.invalidateSize();
      colocarMarcadorMini(PROVINCIAS[0].coords);
      miniMapa.mapa.setView(PROVINCIAS[0].coords, 9);
    }, 80);
  }
}

function actualizarUnidadTarifa() {
  const tipo = document.querySelector('input[name="tipo"]:checked').value;
  const unidad = { solinera: 'sesión', servicentro: 'litro', biogas: 'm³' }[tipo];
  $('#fTarifaUnidad').textContent = `CUP / ${unidad}`;
  const sugerencias = { solinera: 25, servicentro: 132, biogas: 16 };
  $('#fTarifa').value = sugerencias[tipo];
}

$('#fTipo').addEventListener('change', actualizarUnidadTarifa);

$('#fProvincia').addEventListener('change', (e) => {
  const prov = PROVINCIAS.find((p) => p.nombre === e.target.value);
  if (prov && miniMapa.mapa) {
    colocarMarcadorMini(prov.coords);
    miniMapa.mapa.setView(prov.coords, 9);
  }
});

$('#formAnadir').addEventListener('submit', (e) => {
  e.preventDefault();
  const tipo = document.querySelector('input[name="tipo"]:checked').value;
  const nombre = $('#fNombre').value.trim();
  const provincia = $('#fProvincia').value;
  const direccion = $('#fDireccion').value.trim();
  const tarifa = parseFloat($('#fTarifa').value);

  if (!nombre || !direccion || !miniMapa.coords) {
    toast('Completa los campos obligatorios y marca la ubicación', 'rojo');
    return;
  }

  const unidad = { solinera: 'sesión', servicentro: 'litro', biogas: 'm³' }[tipo];
  const serviciosPorTipo = {
    solinera: ['Teléfonos', 'Power banks'],
    servicentro: ['Gasolina 90', 'Diésel'],
    biogas: ['Venta de biogás']
  };

  const nuevo = {
    id: 'usr-' + Date.now(),
    nombre,
    tipo,
    creadoPorMi: true,
    provincia,
    coords: miniMapa.coords,
    direccion,
    estado: 'operativo',
    horario: $('#fHorario').value.trim() || '24 horas',
    descripcion: $('#fDescripcion').value.trim() || `Punto de ${TIPOS[tipo].label.toLowerCase()} publicado por ${USUARIO_PRO.nombre} a través de EcoPuntos.`,
    servicios: serviciosPorTipo[tipo],
    tarifa: { concepto: TIPOS[tipo].tarifaLabel, valor: tarifa, unidad },
    gestion: tipo === 'solinera'
      ? gestionSolinera([
          { id: 'p1', nombre: 'Pista 1', estado: 'libre', dispositivo: null, potencia: 20, inicio: null, minRestantes: 0, cobroAcum: 0 },
          { id: 'p2', nombre: 'Pista 2', estado: 'libre', dispositivo: null, potencia: 20, inicio: null, minRestantes: 0, cobroAcum: 0 }
        ])
      : tipo === 'servicentro' ? gestionServicentro() : gestionBiogas()
  };

  PUNTOS.push(nuevo);
  state.customPoints.push(nuevo);
  persistir();
  cerrarModal('#modalAnadir');

  renderHeroStats();
  renderChips();
  refrescarMarcadores();
  renderLista();
  irAlPunto(nuevo.id);
  toast(`«${nombre}» publicado en el mapa`, 'amarillo');
});

/* ----------------------------- Cursos ------------------------------ */

/* Lista efectiva de cursos: base del prototipo + creaciones/ediciones/
   eliminaciones hechas por el administrador. */
function cursosEfectivos() {
  const base = CURSOS
    .filter((c) => !state.cursosEliminados.includes(c.id))
    .map((c) => (state.cursosEditados[c.id] ? { ...c, ...state.cursosEditados[c.id] } : c));
  return [...base, ...state.customCursos];
}

function renderChipsCursos() {
  const defs = [
    ['todos', 'fa-layer-group', 'Todos'],
    ['solar', 'fa-sun', 'Solar'],
    ['combustible', 'fa-gas-pump', 'Combustible'],
    ['biogas', 'fa-fire-flame-simple', 'Biogás'],
    ['gestion', 'fa-chart-line', 'Gestión']
  ];
  $('#chipsCursos').innerHTML = defs.map(([key, icono, label]) => {
    const activo = state.filtroCursos === key;
    const clase = key === 'todos' ? 'chip-activo-todos' : key === 'solar' ? 'chip-activo-solinera' : key === 'combustible' ? 'chip-activo-servicentro' : key === 'biogas' ? 'chip-activo-biogas' : 'chip-activo-todos';
    return `<button class="chip ${activo ? clase : ''}" data-curso-filtro="${key}"><i class="fa-solid ${icono}"></i> ${label}</button>`;
  }).join('');
}

$('#chipsCursos').addEventListener('click', (e) => {
  const chip = e.target.closest('[data-curso-filtro]');
  if (!chip) return;
  state.filtroCursos = chip.dataset.cursoFiltro;
  renderChipsCursos();
  renderCursos();
});

function renderCursos() {
  /* El catálogo público pertenece al módulo «Formación» */
  if (!moduloActivo('cursos')) {
    $('#chipsCursos').innerHTML = '';
    $('#gridCursos').innerHTML = paywallHtml('cursos');
    return;
  }
  renderChipsCursos();

  const lista = cursosEfectivos().filter((c) => state.filtroCursos === 'todos' || c.tipo === state.filtroCursos);

  if (!lista.length) {
    $('#gridCursos').innerHTML = '<div class="empty-state"><i class="fa-solid fa-graduation-cap"></i><h3>Sin cursos</h3><p>No hay cursos en esta categoría por ahora.</p></div>';
    return;
  }

  $('#gridCursos').innerHTML = lista.map((c) => {
    const ct = CURSO_TIPOS[c.tipo];
    const inscrito = !!state.inscritos[c.id];
    const cuposRestantes = c.cupos - c.inscritos;
    return `
      <div class="curso-card">
        <div class="curso-banda" style="background:${ct.color}"></div>
        <div class="curso-cuerpo">
          <div class="curso-card-top">
            <span class="badge-curso" style="background:${ct.color}1c;color:${ct.color === '#F5A800' ? '#8A5D00' : ct.color}"><i class="fa-solid ${ct.icono}"></i> ${ct.label}</span>
            ${c.destacado ? '<span class="tag-destacado"><i class="fa-solid fa-star"></i> Destacado</span>' : ''}
            ${inscrito ? '<span class="inscrito-pill"><i class="fa-solid fa-check"></i> Inscrito</span>' : ''}
          </div>
          <div class="curso-titulo">${esc(c.titulo)}</div>
          <div class="curso-desc">${esc(c.descripcion)}</div>
          <div class="curso-meta">
            <span><i class="fa-regular fa-clock"></i>${c.duracion} horas</span>
            <span><i class="fa-solid fa-signal"></i>Nivel ${c.nivel}</span>
            <span><i class="fa-solid fa-laptop"></i>${c.modalidad}</span>
            <span><i class="fa-regular fa-calendar"></i>Inicia: ${c.inicio}</span>
          </div>
          <div class="curso-docente"><i class="fa-solid fa-chalkboard-user"></i> ${esc(c.docente)}</div>
          <button class="btn-icono" data-temario="${c.id}" style="align-self:flex-start;padding-left:0"><i class="fa-solid fa-list-ul"></i> Ver temario (${c.temario.length} módulos)</button>
          <div class="temario" id="temario-${c.id}">
            <h4>Temario del curso</h4>
            <ul>${c.temario.map((t) => `<li><i class="fa-solid fa-angle-right"></i> ${esc(t)}</li>`).join('')}</ul>
          </div>
          <div class="curso-pie">
            ${inscrito ? `
              <div class="curso-inscrito">
                <div class="curso-inscrito-fila">
                  <span class="nota">Progreso del curso</span>
                  <span class="nota"><i class="fa-regular fa-calendar-check"></i> Te esperamos el ${c.inicio}</span>
                </div>
                <div class="progress"><div class="progress-bar" style="width:0%"></div></div>
              </div>
            ` : `
              <div class="curso-precio ${c.precio === 0 ? 'gratis' : ''}">
                ${c.precio === 0 ? 'Gratuito' : fmtCUP(c.precio)}
                <small>${cuposRestantes > 0 ? cuposRestantes + ' cupos disponibles' : 'Cupos agotados'}</small>
              </div>
              <div class="curso-acciones">
                <button class="btn ${c.precio === 0 ? 'btn-azul' : 'btn-amarillo'} btn-mini" data-inscribir="${c.id}" ${cuposRestantes <= 0 ? 'disabled' : ''}>
                  <i class="fa-solid fa-pen-to-square"></i> Inscribirme
                </button>
              </div>
            `}
          </div>
        </div>
      </div>
    `;
  }).join('');
}

document.addEventListener('click', (e) => {
  const btnTemario = e.target.closest('[data-temario]');
  if (btnTemario) {
    const panel = $('#temario-' + btnTemario.dataset.temario);
    if (panel) panel.classList.toggle('abierto');
    return;
  }
  const btnInscribir = e.target.closest('[data-inscribir]');
  if (btnInscribir) {
    const curso = cursosEfectivos().find((c) => c.id === btnInscribir.dataset.inscribir);
    if (!curso) return;
    state.inscritos[curso.id] = true;
    persistir();
    renderCursos();
    toast(`Inscripción confirmada: «${curso.titulo}»`, 'amarillo');
  }
});

/* ------------------- Administración de cursos ---------------------- */

let cursoEditandoId = null;
const confirmaEliminar = {};

function renderAdminCursos() {
  const cursos = cursosEfectivos();
  const totalInscritos = cursos.reduce((a, c) => a + (c.inscritos || 0), 0);
  const totalCupos = cursos.reduce((a, c) => a + (c.cupos || 0), 0);
  const categorias = new Set(cursos.map((c) => c.tipo));

  $('#adminCursosStats').innerHTML = `
    ${kpiCard('amarillo', 'fa-graduation-cap', cursos.length, 'Cursos publicados')}
    ${kpiCard('azul', 'fa-layer-group', categorias.size, 'Categorías con contenido')}
    ${kpiCard('tinta', 'fa-users', fmtNum(totalInscritos), 'Inscripciones totales')}
    ${kpiCard('rojo', 'fa-chair', fmtNum(totalCupos), 'Plazas ofertadas')}
  `;

  if (!cursos.length) {
    $('#adminCursosLista').innerHTML = `
      <div class="empty-state">
        <i class="fa-solid fa-graduation-cap"></i>
        <h3>No hay cursos configurados</h3>
        <p>Usa el botón <strong>Nuevo curso</strong> para publicar el primero. Aparecerá al instante en la vista pública «Cursos».</p>
      </div>`;
    return;
  }

  const filas = cursos.map((c) => {
    const ct = CURSO_TIPOS[c.tipo] || CURSO_TIPOS.gestion;
    const ocupacion = c.cupos ? Math.min(100, Math.round((c.inscritos || 0) / c.cupos * 100)) : 0;
    const esNuevo = String(c.id).startsWith('cur-usr');
    return `
      <tr>
        <td>
          <strong>${esc(c.titulo)}</strong>
          <div class="admin-curso-sub"><i class="fa-solid fa-chalkboard-user"></i> ${esc(c.docente || '—')}${esNuevo ? ' · <span class="pill-estado activo">creado por el admin</span>' : ''}</div>
        </td>
        <td><span class="badge-curso" style="background:${ct.color}1c;color:${ct.color === '#F5A800' ? '#8A5D00' : ct.color}"><i class="fa-solid ${ct.icono}"></i> ${ct.label}</span></td>
        <td>${esc(c.modalidad)}<div class="admin-curso-sub">Nivel ${esc(c.nivel)}</div></td>
        <td class="num">${c.duracion} h</td>
        <td>${esc(c.inicio)}</td>
        <td class="num">${c.precio === 0 ? '<span class="pill-estado activo">Gratis</span>' : fmtCUP(c.precio)}</td>
        <td style="min-width:110px">
          <div class="admin-ocupacion"><span>${c.inscritos}/${c.cupos}</span><span>${ocupacion}%</span></div>
          <div class="progress"><div class="progress-bar" style="width:${ocupacion}%"></div></div>
        </td>
        <td>${c.destacado ? '<i class="fa-solid fa-star icono-amarillo"></i>' : '<i class="fa-regular fa-star" style="color:var(--gris-suave)"></i>'}</td>
        <td>
          <div class="acciones-cell">
            <button class="btn btn-azul btn-mini" onclick="__app.editarCurso('${c.id}')"><i class="fa-solid fa-pen"></i> Editar</button>
            <button class="btn btn-outline btn-mini" title="${c.destacado ? 'Quitar destacado' : 'Marcar como destacado'}" onclick="__app.alternarDestacado('${c.id}')"><i class="fa-${c.destacado ? 'solid fa-star icono-amarillo' : 'regular fa-star'}"></i></button>
            <button class="btn btn-outline btn-mini admin-borrar" title="Eliminar curso" onclick="__app.eliminarCurso('${c.id}', this)"><i class="fa-solid fa-trash-can"></i></button>
          </div>
        </td>
      </tr>
    `;
  }).join('');

  $('#adminCursosLista').innerHTML = `
    <div class="panel">
      <div class="panel-titulo">
        <h3><i class="fa-solid fa-list-check icono-azul"></i> Catálogo de cursos</h3>
        <span class="nota">${cursos.length} cursos · los cambios se reflejan al instante en la vista pública</span>
      </div>
      <div class="tabla-scroll">
        <table class="tabla">
          <thead><tr><th>Curso</th><th>Categoría</th><th>Modalidad</th><th>Duración</th><th>Inicio</th><th>Precio</th><th>Ocupación</th><th>Destacado</th><th>Acciones</th></tr></thead>
          <tbody>${filas}</tbody>
        </table>
      </div>
    </div>
  `;
}

function guardarCurso(id, datos) {
  const idx = state.customCursos.findIndex((c) => c.id === id);
  if (idx >= 0) {
    state.customCursos[idx] = { ...state.customCursos[idx], ...datos };
  } else {
    state.cursosEditados[id] = { ...(state.cursosEditados[id] || {}), ...datos };
  }
  persistir();
}

function restaurarBoton(btnEl) {
  if (btnEl && btnEl.dataset.original) {
    btnEl.innerHTML = btnEl.dataset.original;
    btnEl.classList.remove('btn-rojo');
  }
}

function eliminarCurso(id, btnEl) {
  if (!confirmaEliminar[id]) {
    confirmaEliminar[id] = setTimeout(() => {
      delete confirmaEliminar[id];
      restaurarBoton(btnEl);
    }, 4000);
    if (btnEl) {
      btnEl.dataset.original = btnEl.innerHTML;
      btnEl.innerHTML = '<i class="fa-solid fa-triangle-exclamation"></i> ¿Seguro?';
      btnEl.classList.add('btn-rojo');
    }
    toast('Pulsa de nuevo para confirmar la eliminación del curso', 'rojo');
    return;
  }
  clearTimeout(confirmaEliminar[id]);
  delete confirmaEliminar[id];
  const curso = cursosEfectivos().find((c) => c.id === id);
  if (!curso) return;
  if (state.customCursos.some((c) => c.id === id)) {
    state.customCursos = state.customCursos.filter((c) => c.id !== id);
  } else {
    state.cursosEliminados.push(id);
    delete state.cursosEditados[id];
  }
  persistir();
  renderAdminCursos();
  renderCursos();
  toast(`Curso eliminado: «${curso.titulo}»`);
}

function alternarDestacado(id) {
  const curso = cursosEfectivos().find((c) => c.id === id);
  if (!curso) return;
  const nuevoEstado = !curso.destacado;
  guardarCurso(id, { destacado: nuevoEstado });
  renderAdminCursos();
  renderCursos();
  toast(nuevoEstado ? `«${curso.titulo}» marcado como destacado` : `«${curso.titulo}» ya no es destacado`, 'amarillo');
}

/* --- Formulario crear / editar curso --- */

function filaModulo(valor) {
  return `
    <div class="temario-fila">
      <span class="temario-num"></span>
      <input type="text" class="temario-input" value="${esc(valor)}" placeholder="Describe el módulo…" />
      <button type="button" class="temario-borrar" title="Quitar módulo" onclick="__app.quitarFilaModulo(this)"><i class="fa-solid fa-trash-can"></i></button>
    </div>
  `;
}

function agregarFilaModulo(valor = '') {
  $('#temarioEditor').insertAdjacentHTML('beforeend', filaModulo(valor));
  if (valor === '') {
    const inputs = document.querySelectorAll('#temarioEditor .temario-input');
    if (inputs.length) inputs[inputs.length - 1].focus();
  }
}

function abrirCursoForm(curso) {
  cursoEditandoId = curso ? curso.id : null;
  $('#cursoFormTitulo').innerHTML = curso
    ? '<i class="fa-solid fa-pen-to-square icono-azul"></i> Editar curso'
    : '<i class="fa-solid fa-plus icono-amarillo"></i> Nuevo curso';
  $('#cursoFormEnviar').innerHTML = curso
    ? '<i class="fa-solid fa-floppy-disk"></i> Guardar cambios'
    : '<i class="fa-solid fa-paper-plane"></i> Crear curso';
  const c = curso || {};
  $('#cTitulo').value = c.titulo || '';
  $('#cTipo').value = c.tipo || 'gestion';
  $('#cModalidad').value = c.modalidad || 'Presencial';
  $('#cNivel').value = c.nivel || 'Básico';
  $('#cDuracion').value = c.duracion != null ? c.duracion : 8;
  $('#cInicio').value = c.inicio || '';
  $('#cPrecio').value = c.precio != null ? c.precio : 900;
  $('#cCupos').value = c.cupos != null ? c.cupos : 30;
  $('#cInscritos').value = c.inscritos != null ? c.inscritos : 0;
  $('#cDocente').value = c.docente || '';
  $('#cDescripcion').value = c.descripcion || '';
  $('#cDestacado').checked = !!c.destacado;
  $('#temarioEditor').innerHTML = '';
  const temario = c.temario && c.temario.length ? c.temario : [''];
  temario.forEach((m) => agregarFilaModulo(m));
  abrirModal('#modalCurso');
  setTimeout(() => $('#cTitulo').focus(), 80);
}

function editarCurso(id) {
  const curso = cursosEfectivos().find((c) => c.id === id);
  if (curso) abrirCursoForm(curso);
}

$('#btnNuevoCurso').addEventListener('click', () => abrirCursoForm(null));
$('#btnAgregarModulo').addEventListener('click', () => agregarFilaModulo());

$('#formCurso').addEventListener('submit', (e) => {
  e.preventDefault();
  const titulo = $('#cTitulo').value.trim();
  const descripcion = $('#cDescripcion').value.trim();
  const duracion = parseInt($('#cDuracion').value, 10);
  if (!titulo || !descripcion || !duracion) {
    toast('Completa el título, la descripción y la duración del curso', 'rojo');
    return;
  }
  const temario = [...document.querySelectorAll('#temarioEditor .temario-input')]
    .map((i) => i.value.trim())
    .filter(Boolean);
  if (!temario.length) {
    toast('Añade al menos un módulo al temario', 'rojo');
    return;
  }

  const datos = {
    titulo,
    tipo: $('#cTipo').value,
    descripcion,
    duracion,
    modalidad: $('#cModalidad').value,
    nivel: $('#cNivel').value,
    inicio: $('#cInicio').value.trim() || 'Por confirmar',
    precio: Math.max(0, parseInt($('#cPrecio').value || '0', 10)),
    cupos: Math.max(1, parseInt($('#cCupos').value || '30', 10)),
    inscritos: Math.max(0, parseInt($('#cInscritos').value || '0', 10)),
    docente: $('#cDocente').value.trim() || 'Equipo EcoPuntos',
    destacado: $('#cDestacado').checked,
    temario
  };

  if (cursoEditandoId) {
    guardarCurso(cursoEditandoId, datos);
    toast(`Cambios guardados: «${titulo}»`, 'amarillo');
  } else {
    state.customCursos.push({ id: 'cur-usr-' + Date.now(), ...datos });
    toast(`Curso creado: «${titulo}» — ya visible en la vista pública`, 'amarillo');
  }
  persistir();
  cerrarModal('#modalCurso');
  renderAdminCursos();
  renderCursos();
});

/* =====================================================================
   Plataforma modular: paywall, bolsa de inversión, vista de módulos
   y landing de presentación.
   ===================================================================== */

/* --- Paywall reutilizable para vistas bloqueadas por un módulo --- */

function paywallHtml(moduloId) {
  const m = MODULOS.find((x) => x.id === moduloId);
  if (!m) return '';
  return `
    <div class="paywall">
      <span class="paywall-ic"><i class="fa-solid fa-lock"></i></span>
      <h3>«${m.nombre}» es un módulo aparte</h3>
      <p>${m.tagline} El mapa es el núcleo común de EcoPuntos; esta capacidad se contrata por separado y se activa al instante en la demo.</p>
      <ul>${m.incluye.map((f) => `<li><i class="fa-solid fa-check icono-azul"></i> ${esc(f)}</li>`).join('')}</ul>
      <div class="paywall-precio">${fmtCUP(m.precio)} <small>/ mes</small></div>
      <button class="btn btn-amarillo" onclick="__app.contratarModulo('${m.id}')"><i class="fa-solid fa-bolt"></i> Contratar módulo (demo)</button>
    </div>
  `;
}

/* ------------------- Bolsa de inversión extranjera ------------------ */

const fmtMonto = (v) => (v % 1 === 0 ? String(v) : v.toFixed(1));
const fmtMontoInversion = (p) => `USD ${fmtMonto(p.montoMin)}–${fmtMonto(p.montoMax)} M`;
const estadoInversionLabel = (estado) => ESTADOS_INVERSION[estado] ? ESTADOS_INVERSION[estado].label : estado;

function iniciales(nombre) {
  const titulos = ['Lic.', 'Ing.', 'Dr.', 'Dra.', 'MSc.', 'Msc.'];
  const palabras = nombre.split(' ').filter((w) => !titulos.includes(w));
  return (palabras[0][0] + (palabras[1] ? palabras[1][0] : '')).toUpperCase();
}

function renderInversion() {
  /* Sin el módulo contratado la vista muestra el paywall */
  if (!moduloActivo('inversion')) {
    $('#inversionContenido').innerHTML = paywallHtml('inversion');
    return;
  }

  const disponibles = INVERSIONES.filter((p) => p.estado === 'disponible').length;
  const potencial = INVERSIONES.reduce((a, p) => a + p.montoMax, 0);
  const sectores = new Set(INVERSIONES.map((p) => p.sector));

  const tarjetas = INVERSIONES.map((p) => {
    const t = TIPOS[p.sector];
    const r = p.responsable;
    return `
      <div class="inv-card">
        <div class="inv-cab">
          <span class="inv-ic" style="background:${t.color}1c;color:${t.color}"><i class="fa-solid ${t.icono}"></i></span>
          <div>
            <div class="inv-nombre">${esc(p.nombre)}</div>
            <div class="inv-sub"><i class="fa-solid fa-location-dot"></i>${esc(p.provincia)} · ${t.label}</div>
          </div>
          <span class="pill-inv ${p.estado}">${estadoInversionLabel(p.estado)}</span>
        </div>
        <div class="inv-monto"><i class="fa-solid fa-sack-dollar"></i> ${fmtMontoInversion(p)} <small>inversión estimada</small></div>
        <p class="inv-desc">${esc(p.descripcion)}</p>
        <div class="inv-resp">
          <span class="inv-avatar">${iniciales(r.nombre)}</span>
          <div><strong>${esc(r.nombre)}</strong><span>${esc(r.cargo)}</span></div>
        </div>
        <div class="inv-acciones">
          <button class="btn btn-azul btn-mini" onclick="__app.verDetalleInversion('${p.id}')"><i class="fa-solid fa-file-lines"></i> Ficha completa</button>
          <button class="btn btn-outline btn-mini" onclick="__app.irAInversion('${p.id}')"><i class="fa-solid fa-map-location-dot"></i> Ver en el mapa</button>
        </div>
      </div>
    `;
  }).join('');

  $('#inversionContenido').innerHTML = `
    <div class="admin-kpis" style="margin-top:14px">
      ${kpiCard('azul', 'fa-handshake', INVERSIONES.length, 'Lugares habilitados')}
      ${kpiCard('amarillo', 'fa-door-open', disponibles, 'Disponibles ahora')}
      ${kpiCard('tinta', 'fa-sack-dollar', 'USD ' + fmtNum(potencial) + ' M', 'Potencial máximo')}
      ${kpiCard('rojo', 'fa-layer-group', sectores.size, 'Sectores cubiertos')}
    </div>
    <div class="inv-grid">${tarjetas}</div>
    <div class="inv-nota-demo"><span class="nota"><i class="fa-solid fa-circle-info"></i> Lugares, montos y contactos son datos de ejemplo del prototipo.</span></div>
  `;
}

function popupHtmlInversion(p) {
  const t = TIPOS[p.sector];
  return `
    <div class="popup-head"><span class="dot" style="background:#14498F"></span>${esc(p.nombre)}</div>
    <div class="popup-sub">Inversión extranjera · ${esc(p.provincia)}</div>
    <div class="popup-tags">
      <span class="badge-tipo ${p.sector}"><i class="fa-solid ${t.icono}"></i> ${t.label}</span>
      <span class="pill-inv ${p.estado}">${estadoInversionLabel(p.estado)}</span>
    </div>
    <div class="popup-tarifa"><strong>${fmtMontoInversion(p)}</strong> · contacto directo disponible</div>
    <button class="btn btn-azul btn-mini" style="width:100%;justify-content:center" onclick="__app.verDetalleInversion('${p.id}')">Ver ficha y contacto</button>
  `;
}

function verDetalleInversion(id) {
  const p = INVERSIONES.find((x) => x.id === id);
  if (!p) return;
  const t = TIPOS[p.sector];
  const r = p.responsable;
  const enlace = `https://www.openstreetmap.org/?mlat=${p.coords[0]}&mlon=${p.coords[1]}#map=14/${p.coords[0]}/${p.coords[1]}`;

  $('#inversionDetalle').innerHTML = `
    <div class="det-cab">
      <div class="det-tags">
        <span class="badge-tipo ${p.sector}"><i class="fa-solid ${t.icono}"></i> ${t.label}</span>
        <span class="pill-inv ${p.estado}">${estadoInversionLabel(p.estado)}</span>
        <span class="badge-tipo" style="background:#E8F0FB;color:#14498F"><i class="fa-solid fa-globe"></i> Habilitado para inversión extranjera</span>
      </div>
      <div class="det-titulo">${esc(p.nombre)}</div>
      <div class="det-sub"><i class="fa-solid fa-location-dot"></i> ${esc(p.provincia)} · <strong>${fmtMontoInversion(p)}</strong> de inversión estimada</div>
    </div>

    <div class="det-descripcion">${esc(p.descripcion)}</div>

    <div class="det-campo" style="margin-bottom:14px"><div class="etq">Oportunidad de inversión</div>
      <ul class="inv-oportunidad">${p.oportunidad.map((o) => `<li><i class="fa-solid fa-circle-check"></i> ${esc(o)}</li>`).join('')}</ul>
    </div>

    <div class="inv-contacto">
      <div class="inv-contacto-titulo"><i class="fa-solid fa-address-card"></i> Contacto del responsable</div>
      <div class="inv-contacto-fila">
        <span class="inv-avatar grande">${iniciales(r.nombre)}</span>
        <div><strong>${esc(r.nombre)}</strong><span>${esc(r.cargo)}</span></div>
      </div>
      <div class="inv-contacto-datos">
        <a href="mailto:${esc(r.email)}"><i class="fa-solid fa-envelope"></i> ${esc(r.email)}</a>
        <a href="tel:${esc(r.telefono.replace(/\s/g, ''))}"><i class="fa-solid fa-phone"></i> ${esc(r.telefono)}</a>
      </div>
    </div>

    <div class="det-acciones">
      <a class="btn btn-outline" href="${enlace}" target="_blank" rel="noopener"><i class="fa-solid fa-diamond-turn-right"></i> Cómo llegar</a>
      <button class="btn btn-azul" onclick="__app.irAInversion('${p.id}')"><i class="fa-solid fa-map-location-dot"></i> Ver en el mapa</button>
    </div>
    <div class="nota" style="margin-top:10px"><i class="fa-solid fa-circle-info"></i> Datos de ejemplo para el prototipo; los correos y teléfonos son ficticios.</div>
  `;
  abrirModal('#modalInversion');
}

function irAInversion(id) {
  const p = INVERSIONES.find((x) => x.id === id);
  if (!p || !mapa) return;
  cerrarModal('#modalInversion');
  showView('mapa');
  if (state.filtro !== 'inversion') {
    state.filtro = 'inversion';
    renderChips();
    refrescarMarcadores();
    renderLista();
  }
  mapa.flyTo(p.coords, 10, { duration: 0.9 });
  setTimeout(() => {
    const m = marcadoresPorId[id];
    if (m) m.openPopup();
    else refrescarMarcadores();
  }, 950);
}

/* ---------------- Vista módulos: contratación a la carta ------------ */

let confirmaCancelacion = {};

function renderModulos() {
  const contratados = MODULOS.filter((m) => !m.base && moduloActivo(m.id));
  const totalMes = contratados.reduce((a, m) => a + m.precio, 0);

  $('#modKpis').innerHTML = `
    ${kpiCard('azul', 'fa-map-location-dot', 'Siempre', 'Mapa nacional incluido')}
    ${kpiCard('amarillo', 'fa-cubes', contratados.length + ' de ' + (MODULOS.length - 1), 'Módulos contratados')}
    ${kpiCard('tinta', 'fa-coins', fmtCUP(totalMes), 'Costo mensual actual')}
    ${kpiCard('rojo', 'fa-layer-group', MODULOS.length, 'Capacidades disponibles')}
  `;

  const tarjetas = MODULOS.map((m) => {
    const activo = moduloActivo(m.id);
    const estadoClase = m.base ? 'base' : activo ? 'si' : 'no';
    const estadoTexto = m.base ? 'Núcleo común' : activo ? 'Contratado' : 'No contratado';
    const requisito = m.requiere
      ? `<span class="mod-requisito"><i class="fa-solid fa-link"></i> Requiere «${MODULOS.find((x) => x.id === m.requiere).nombre}»</span>`
      : '<span class="mod-requisito">Sin requisitos</span>';

    let pie;
    if (m.base) {
      pie = `<button class="btn btn-outline btn-mini" disabled><i class="fa-solid fa-infinity"></i> Incluido siempre</button>`;
    } else if (activo) {
      pie = `
        <button class="btn btn-azul btn-mini" onclick="__app.explorarModulo('${m.id}')"><i class="fa-solid fa-eye"></i> Abrir</button>
        <button class="btn btn-outline btn-mini mod-cancelar" title="Cancelar módulo" onclick="__app.cancelarModulo('${m.id}', this)"><i class="fa-solid fa-xmark"></i> Cancelar</button>
      `;
    } else {
      pie = `
        <button class="btn btn-amarillo btn-mini" onclick="__app.contratarModulo('${m.id}')"><i class="fa-solid fa-bolt"></i> Contratar (demo)</button>
      `;
    }

    return `
      <div class="mod-card ${m.base ? 'base' : activo ? 'contratado' : ''}">
        <span class="mod-estado ${estadoClase}">${estadoTexto}</span>
        <span class="mod-icono" style="background:${m.color}1c;color:${m.color}"><i class="fa-solid ${m.icono}"></i></span>
        <h3>${m.nombre}</h3>
        <p class="mod-tagline">${m.tagline}</p>
        <ul class="mod-features">${m.incluye.map((f) => `<li><i class="fa-solid fa-check"></i>${esc(f)}</li>`).join('')}</ul>
        <div class="mod-precio">${m.base ? 'Incluido' : fmtCUP(m.precio) + ' <small>/ mes</small>'}</div>
        <div class="mod-pie">
          ${requisito}
          <div style="display:flex;gap:6px;flex-wrap:wrap;justify-content:flex-end">${pie}</div>
        </div>
      </div>
    `;
  }).join('');

  $('#modGrid').innerHTML = tarjetas;
  $('#modNotaSesion').innerHTML = state.modo === 'pro'
    ? `<i class="fa-solid fa-id-card-clip"></i> Sesión Pro · ${esc(USUARIO_PRO.nombre)}`
    : state.modo === 'admin'
      ? '<i class="fa-solid fa-circle-info"></i> La contratación de módulos la realiza el cliente (usuario Pro).'
      : '<i class="fa-solid fa-circle-info"></i> Inicia sesión como Pro para operar con tus módulos contratados.';
}

function contratarModulo(id) {
  const m = MODULOS.find((x) => x.id === id);
  if (!m || m.base) return;
  if (moduloActivo(id)) { toast(`El módulo «${m.nombre}» ya está contratado`); return; }

  /* Si el módulo necesita otro, se contrata primero automáticamente */
  if (m.requiere && !moduloActivo(m.requiere)) {
    const req = MODULOS.find((x) => x.id === m.requiere);
    state.modulos[m.requiere] = true;
    toast(`Incluimos también «${req.nombre}», requisito de este módulo`, 'amarillo');
  }

  state.modulos[id] = true;
  persistir();

  renderModulos();
  renderChips();
  if (state.vistaActual === 'inversion') renderInversion();
  if (state.vistaActual === 'cursos') renderCursos();
  if (id === 'facturacion' && state.vistaActual === 'gestion' && window.__appContext.punto) {
    renderGestion(window.__appContext.punto);
  }

  toast(`Módulo contratado: «${m.nombre}» — ${fmtCUP(m.precio)}/mes`, 'amarillo');
}

function cancelarModulo(id, btnEl) {
  const m = MODULOS.find((x) => x.id === id);
  if (!m || m.base || !moduloActivo(id)) return;

  /* Confirmación en dos pulsaciones, como la eliminación de cursos */
  if (!confirmaCancelacion[id]) {
    confirmaCancelacion[id] = setTimeout(() => {
      delete confirmaCancelacion[id];
      restaurarBoton(btnEl);
    }, 4000);
    if (btnEl) {
      btnEl.dataset.original = btnEl.innerHTML;
      btnEl.innerHTML = '<i class="fa-solid fa-triangle-exclamation"></i> ¿Seguro?';
      btnEl.classList.add('btn-rojo');
    }
    toast('Pulsa de nuevo para confirmar la cancelación del módulo', 'rojo');
    return;
  }
  clearTimeout(confirmaCancelacion[id]);
  delete confirmaCancelacion[id];

  /* No se puede cancelar un módulo del que dependen otros contratados */
  const dependientes = MODULOS.filter((x) => moduloActivo(x.id) && dependeDe(x.id, id));
  if (dependientes.length) {
    toast(`Primero cancela «${dependientes[0].nombre}»: lo utiliza este módulo`, 'rojo');
    return;
  }

  state.modulos[id] = false;
  persistir();

  /* Si se cancela la bolsa de inversión se quita su capa del mapa */
  if (id === 'inversion') {
    if (state.filtro === 'inversion') state.filtro = 'todos';
    renderChips();
    refrescarMarcadores();
    renderLista();
  }

  /* Si se cancelan los reportes, la gestión muestra el panel de venta cruzada */
  if (id === 'facturacion' && state.vistaActual === 'gestion' && window.__appContext.punto) {
    renderGestion(window.__appContext.punto);
  }

  /* Re-render de la vista actual por si quedó bloqueada */
  renderModulos();
  if (['cursos', 'inversion', 'mis-puntos', 'gestion', 'modulos'].includes(state.vistaActual)) {
    showView(state.vistaActual);
  }

  toast(`Módulo cancelado: «${m.nombre}»`);
}

/* ------------------------ Landing / presentación -------------------- */

function renderLanding() {
  const provincias = new Set(PUNTOS.map((p) => p.provincia));

  $('#landStats').innerHTML = `
    ${statCard('amarillo', 'fa-location-dot', PUNTOS.length, 'Puntos de energía demo')}
    ${statCard('rojo', 'fa-map', provincias.size, 'Provincias cubiertas')}
    ${statCard('azul', 'fa-graduation-cap', cursosEfectivos().length, 'Cursos de formación')}
    ${statCard('tinta', 'fa-handshake', INVERSIONES.length, 'Lugares para invertir')}
  `;

  $('#landMods').innerHTML = MODULOS.map((m) => `
    <div class="land-mod" data-land-mod="${m.id}" style="--mod-color:${m.color}">
      <span class="land-mod-ic" style="background:${m.color}1c;color:${m.color}"><i class="fa-solid ${m.icono}"></i></span>
      <h3>${m.nombre}${m.base ? ' <em>núcleo común</em>' : ''}</h3>
      <p>${m.tagline}</p>
      <ul>${m.incluye.map((f) => `<li><i class="fa-solid fa-check"></i>${esc(f)}</li>`).join('')}</ul>
      <div class="land-mod-pie">
        <span>${m.base ? 'Incluido siempre' : fmtCUP(m.precio) + ' / mes'}</span>
        <i class="fa-solid fa-arrow-right"></i>
      </div>
    </div>
  `).join('');
}

$('#landMods').addEventListener('click', (e) => {
  const card = e.target.closest('[data-land-mod]');
  if (!card) return;
  if (card.dataset.landMod === 'mapa') showView('mapa');
  else showView('modulos');
});

/* ----------------------------- Navegación -------------------------- */

document.querySelectorAll('[data-nav]').forEach((el) => {
  el.addEventListener('click', (e) => {
    e.preventDefault();
    const destino = el.dataset.nav;
    if (destino === 'mis-puntos' && state.modo !== 'pro') {
      establecerRol('pro');
      return;
    }
    if (destino === 'admin-cursos' && state.modo !== 'admin') {
      toast('Inicia sesión como administrador para configurar los cursos', 'rojo');
      abrirModalRol();
      return;
    }
    showView(destino);
  });
});

$('#btnModo').addEventListener('click', abrirModalRol);
$('#btnAnadirPunto').addEventListener('click', abrirAnadirPunto);
$('#btnAnadirPunto2').addEventListener('click', abrirAnadirPunto);

/* -------------------------- API pública ---------------------------- */

window.__app = {
  verDetalle,
  abrirGestion,
  irAlPunto,
  volverGestion,
  abrirCobro,
  confirmarCobro,
  liberarPista,
  habilitarPista,
  editarCurso,
  eliminarCurso,
  alternarDestacado,
  verDetalleInversion,
  irAInversion,
  contratarModulo,
  cancelarModulo,
  abrirModalRol,
  explorarModulo: (id) => {
    if (id === 'mapa') showView('mapa');
    else if (id === 'cursos') showView('cursos');
    else if (id === 'inversion') showView('inversion');
    /* Publicación, gestión y reportes se abren desde «Mis puntos» */
    else if (state.modo === 'pro') showView('mis-puntos');
    else showView('modulos');
  },
  quitarFilaModulo: (el) => { const fila = el.closest('.temario-fila'); if (fila) fila.remove(); }
};
window.__appContext = { punto: null, pistaId: null };

/* ------------------------------ Init ------------------------------- */

function init() {
  cargarEstado();
  PUNTOS.push(...state.customPoints);

  renderHeroStats();
  renderChips();
  renderLista();
  renderChipsCursos();
  renderCursos();
  aplicarSesion();
  initMapa();

  if (state.modo === 'pro') {
    toast(`Bienvenido de nuevo, ${USUARIO_PRO.nombre}`, 'amarillo');
    showView('mis-puntos');
  } else if (state.modo === 'admin') {
    toast(`Bienvenido de nuevo, ${USUARIO_ADMIN.nombre}`, 'amarillo');
    showView('admin-cursos');
  } else {
    showView('landing');
  }
}

init();
