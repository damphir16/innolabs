# EcoPuntos Cuba — Prototipo de plataforma de energía sostenible

Prototipo web (HTML + CSS + JS, sin backend) para presentar el modelo de negocio de una
plataforma que gestiona tres tipos de puntos de energía en Cuba:

- **Solineras** — estaciones de carga solar (cobro por sesión / kWh)
- **Servicentros** — venta de gasolina y diésel (cobro por litro)
- **Puntos de biogás** — venta de biogás por volumen (m³)

## Cómo abrirlo

1. Descarga la carpeta `ecopuntos/` completa.
2. Abre `index.html` con doble clic en cualquier navegador (Chrome, Edge, Firefox).
   - Opcional: servirla con `python3 -m http.server` y entrar a `http://localhost:8000`.
3. Se requiere conexión a internet: el mapa real, los iconos y las tipografías se cargan de CDNs.

## El mapa real (corregido: error 403 de OpenStreetMap)

Los servidores voluntarios de OpenStreetMap (`tile.openstreetmap.org`) **bloquean con HTTP 403**
las aplicaciones cuyo uso no cumple su política de mosaicos — es lo que mostraba la captura
"403 Access blocked". Además, la capa gratuita de CARTO también exige hoy una clave de API
("API KEY REQUIRED"). Por eso el prototipo ahora:

1. **Usa por defecto la capa "Calles (Esri)"** (ArcGIS Online), con mosaicos reales de mapa
   y sin necesidad de clave de API.
2. **Incluye un selector de capas** (esquina superior derecha del mapa) para alternar entre:
   Calles (Esri) · Satélite (Esri) · Topográfico (OpenTopoMap) · OpenStreetMap clásico.
3. **Cambia automáticamente de proveedor** si detecta que los mosaicos vuelven a bloquearse
   (error 403), avisando con una notificación.
4. La capa elegida se recuerda para la próxima visita (localStorage).

## Roles de usuario (botón "Iniciar sesión" del menú)

| Rol | Qué puede hacer |
| --- | --- |
| **Usuario público** | Ver el mapa de Cuba, buscar y filtrar puntos, consultar detalles y ver los cursos |
| **Usuario Pro · EcoEnergía S.A.** | Todo lo anterior + publicar puntos propios ("Añadir punto"), gestionarlos en "Mis puntos" y usar el módulo interno de cada punto (pistas de carga, tanques/dispensadores, biodigestores, registro de cobros y ventas, reportes) |
| **Administrador · Equipo EcoPuntos** | Configurar el catálogo de cursos desde "Administrar cursos" |

## Vista de administración de cursos (nueva)

Entra como **Administrador** y se abrirá "Administrar cursos", con:

- Estadísticas: cursos publicados, categorías, inscripciones y plazas ofertadas.
- Tabla del catálogo con ocupación por curso y acciones **Editar**, **Destacar/Quitar destacado** y **Eliminar** (con confirmación en dos pulsaciones).
- Formulario completo para **crear o editar cursos**: título, categoría (Solar / Combustible / Biogás / Gestión), modalidad, nivel, duración, fecha de inicio, precio, cupos, inscritos, docente, descripción, marca de "Destacado" y **temario editable** (añadir/quitar módulos numerados).
- Los cambios se reflejan al instante en la vista pública "Cursos" y quedan guardados en el navegador.

## Notas del prototipo

- Todos los datos (puntos, consumos, ingresos, cursos) son **de ejemplo** para la presentación.
- Los puntos añadidos por el Pro y los cursos configurados por el admin se guardan en
  `localStorage` (clave `ecopuntos-demo-v1`). Para reiniciar la demo, borra los datos del sitio
  desde las herramientas de desarrollador del navegador.
- Estructura: `index.html`, `css/styles.css`, `js/data.js` (datos demo) y `js/app.js` (lógica).
