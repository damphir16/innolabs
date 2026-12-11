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

## Vista de administración de cursos

Entra como **Administrador** y se abrirá "Administrar cursos", con:

- Estadísticas: cursos publicados, categorías, inscripciones y plazas ofertadas.
- Tabla del catálogo con ocupación por curso y acciones **Editar**, **Destacar/Quitar destacado** y **Eliminar** (con confirmación en dos pulsaciones).
- Formulario completo para **crear o editar cursos**: título, categoría (Solar / Combustible / Biogás / Gestión), modalidad, nivel, duración, fecha de inicio, precio, cupos, inscritos, docente, descripción, marca de "Destacado" y **temario editable** (añadir/quitar módulos numerados).
- Los cambios se reflejan al instante en la vista pública "Cursos" y quedan guardados en el navegador.

## Landing page (nueva)

La entrada del prototipo es ahora una **landing de presentación** (`Inicio` en el menú) con:

- Portada con propuesta de valor, gráfico decorativo del mapa y accesos directos.
- Contadores en vivo: puntos demo, provincias, cursos y lugares de inversión.
- Tarjetas de **las 6 capacidades** de la plataforma con sus precios.
- Secciones "Cómo funciona" (3 pasos), "¿Para quién es?" (4 roles) y llamada final a la acción.

## Bolsa de inversión extranjera (nuevo módulo)

Vista `Inversión` + capa propia en el mapa (marcadores azul oscuro, filtro "Inversión" en la lista lateral):

- 6 lugares habilitados (parque solar de Mariel, franquicia de solineras, modernización de servicentros, plantas de biogás y red turística de Varadero) con estado **Disponible / En negociación / Reservado**.
- Cada lugar tiene **ficha completa**: descripción, oportunidad de inversión en viñetas, monto estimado en USD y **contacto directo del responsable** (cargo, correo y teléfono con enlaces `mailto:` / `tel:`).
- Desde la ficha o el popup del mapa se vuela a la ubicación exacta.
- Nota: lugares, montos y contactos son datos de ejemplo del prototipo.

## Plataforma modular a la carta (nuevo)

La plataforma se contrata por **módulos**; el **mapa nacional es el núcleo común** (incluido siempre y no cancelable). La vista `Módulos` permite **Contratar** y **Cancelar** (confirmación en dos pulsaciones) cada capacidad, con costo mensual simulado:

| Módulo | Precio demo | Qué habilita |
| --- | --- | --- |
| Mapa nacional | Incluido | Mapa real de Cuba, buscador, fichas públicas |
| Publicación de puntos | 2 500 CUP/mes | "Añadir punto", panel "Mis puntos" |
| Gestión interna | 3 900 CUP/mes | Pistas, tanques, dispensadores, biodigestores, registro de cobros (requiere Publicación) |
| Reportes y facturación | 1 900 CUP/mes | Gráfico de 7 días y libro de movimientos dentro de la gestión (requiere Gestión interna) |
| Formación | 1 200 CUP/mes | Vista pública "Cursos" e inscripciones |
| Bolsa de inversión | 4 900 CUP/mes | Vista "Inversión" y su capa en el mapa |

- El **bloqueo es real**: sin el módulo, la vista muestra un paywall con el botón de contratar, y las acciones (publicar, gestionar) llevan a "Módulos" con un aviso.
- Las **dependencias se resuelven solas**: contratar Gestión interna incluye Publicación de puntos; no se puede cancelar un módulo del que depende otro contratado.
- El KPI "Costo mensual actual" suma los módulos contratados. Estado inicial de la demo: mapa + publicación + gestión + formación contratados; reportes y bolsa de inversión sin contratar para poder probar la contratación.

## Notas del prototipo

- Todos los datos (puntos, consumos, ingresos, cursos, inversiones) son **de ejemplo** para la presentación.
- Los puntos añadidos por el Pro, los cursos del admin y los módulos contratados se guardan en
  `localStorage` (clave `ecopuntos-demo-v1`). Para reiniciar la demo, borra los datos del sitio
  desde las herramientas de desarrollador del navegador.
- Estructura: `index.html`, `css/styles.css`, `js/data.js` (datos demo) y `js/app.js` (lógica).
