# Sabis Home — estructura de la web nueva (diseño)

Fecha: 2026-11-26 · Estado: borrador para aprobación

## 1. Intención

sabis.pro ha cambiado de dueño. La web antigua desapareció hace un mes, así
que no hay que conservar sus URLs. Se construye una web nueva desde cero con
tres objetivos:

1. **Captar clientes por búsqueda local**: aparecer cuando alguien busca
   «fontanero en Salobreña», «fontanero en Motril», etc. La gente busca
   «fontanero»/«fontanería», no «localización de fugas».
2. **Diferenciarse por la localización de fugas**: una vez dentro, el texto
   lleva al servicio estrella (localizar con instrumentos antes de romper).
3. **Ser citable por buscadores con IA** (ChatGPT, Perplexity, AI Overviews):
   datos estructurados, respuestas claras y `llms.txt`.

Única acción de conversión: **escribir por WhatsApp**.

## 2. Objetivos, no objetivos y anti-objetivos

**Objetivos**
- Una página por localidad con texto orientado a esa localidad.
- Página propia para comunidades, administradores de fincas y empresas.
- Responsive y conforme a WCAG 2.1 AA.
- SEO técnico completo y preparado para buscadores con IA.

**No objetivos**
- Blog, tienda, formulario de contacto, analítica de terceros, varios idiomas.
- Conservar URLs o redirecciones de la web antigua.

**Anti-objetivos** (aunque funcione, sería un fracaso)
- Páginas de localidad que son la misma plantilla con otro nombre de pueblo.
- Prometer urgencias, 24 h o plazos de respuesta.
- Mencionar MAPFRE o cualquier aseguradora.
- Teléfono o correo como canal de contacto visible (botones, «Llámanos»).
- Inventar testimonios, reseñas, cifras de casos, precios o certificaciones.

## 3. Restricciones (de la toma de requisitos)

- Nombre comercial **Sabis Home**. Logo actual obligatorio (`public/brand/`).
- Prioridad: fontanería, localización de fugas y cámara de arquetas.
- Público: la home se dirige a particulares (Motril, principal); La Herradura
  orientada a comunidades y administradores.
- Tono de tú a tú, factual. «20 años de experiencia. Nuestra experiencia nos
  avala.» es publicable.
- Mensaje del cliente, versión WhatsApp: «¿Tienes un problema? Escríbenos y
  te lo solucionamos».
- Un solo idioma: español.
- **Se empieza de cero.** Todo lo que hay hoy en el repositorio (código,
  `PRODUCT.md`, `docs/PUBLICATION_CHECKLIST.md`, `.impeccable/`) es anterior
  y solo sirve de referencia. No se reutiliza su checklist ni sus variables.
- **Todo el contenido se escribe como definitivo.** Nada de «demo»,
  «pendiente» ni marcadores entre corchetes. Los datos que aún no ha dado el
  cliente se rellenan con valores verosímiles y quedan centralizados en un
  único fichero de datos del negocio y listados en
  `docs/datos-a-confirmar.md` para que el cliente los cambie.

## 3b. Datos del negocio (reales, dados por el cliente)

| Dato | Valor |
|---|---|
| Nombre comercial | Sabis Home |
| Titular | Francisco Rodríguez González |
| WhatsApp | +34 744 475 415 (enlace `https://wa.me/34744475415`) |
| Sede Motril | C. Ancha, 18600 Motril, Granada |
| Sede Almuñécar | Av. Costa del Sol, 18690 Almuñécar, Granada |
| Razón social | Sabis Mantenimiento y Reparaciones, S.L. |
| NIF | B10679108 |
| Domicilio social (solo textos legales) | Calle Gabriela Mistral, 14, 18600 Motril (Granada) |
| CNAE | 4399 (otras actividades de construcción especializada); también 43.21 |
| Google Maps, sede Motril | https://maps.app.goo.gl/PMg7VPBw5P3FF7v37 |
| Google Maps, sede Almuñécar | https://maps.app.goo.gl/KBWZY1pgyDef3cB2A |
| Correo (solo aviso legal y privacidad) | sabislocalizacion@gmail.com |
| Perfiles de empresa de Google | Dos: Motril («Sabis mantenimiento y reparaciones SLU») y Almuñécar («SABIS mantenimientos y reparaciones S.L.U.») |

Las direcciones van sin número de portal, tal cual, y **no se muestran en la web**: las sedes no son locales visitables (el fontanero va al cliente). En la web se habla de «nuestra base en Motril / Almuñécar». En los datos estructurados `PostalAddress` lleva solo localidad, código postal, provincia y país (sin calle ni coordenadas). El domicilio social sí aparece en las páginas legales porque la LSSI lo exige. En los datos
estructurados: `name` «Sabis Home», `legalName` la razón social.

Datos aún no facilitados (se rellenan con valores verosímiles y van a
`docs/datos-a-confirmar.md`): horario, redes sociales, coordenadas, datos
registrales (tomo, folio, hoja). Los nombres de los perfiles de Google los
unifica el cliente más adelante; no afecta a la web.

Fuentes: Archivo y Figtree descargadas y servidas desde el propio proyecto,
con la API de fuentes de Astro si la versión instalada la trae estable; si
no, ficheros `woff2` en `public/fonts/` con `@font-face`.

## 4. Mapa del sitio y URLs (opción A elegida)

Localidades en la raíz con la palabra que se busca. La agrupación por
comarca vive en la navegación y la miga de pan, no en la URL.
**URLs sin barra final** (decisión del cliente): `trailingSlash: 'never'` y `build.format: 'file'`; canonical, sitemap y enlaces internos sin barra (`/fontanero-motril`). La portada es `/`.

```text
/                                         Home (particulares)
/nosotros/
/comunidades-y-empresas/

/zonas/                                   Página que agrupa: Costa Tropical + Alpujarra
/fontanero-motril/
/fontanero-salobrena/
/fontanero-almunecar/
/fontanero-la-herradura/
/fontanero-castell-de-ferro/
/fontanero-alpujarra/

/servicios/
/servicios/localizacion-de-fugas/         servicio estrella
/servicios/reparaciones/
/servicios/mantenimiento/
/servicios/instalaciones-de-fontaneria/
/servicios/otros-servicios/               albañilería, electricidad, pintura, climatización, impermeabilizaciones

/instrumentos/                            en el menú: «Cómo localizamos»
/instrumentos/gas-trazador/
/instrumentos/geofono/
/instrumentos/termografia/
/instrumentos/camara-de-arquetas/
/instrumentos/medidor-de-humedad/

/contacto/                                WhatsApp + zonas; sin formulario
/aviso-legal/
/politica-de-privacidad/
/politica-de-cookies/
/404
/sitemap.xml  /robots.txt  /llms.txt
```

Migas de pan (lógicas, independientes de la URL):
- Inicio › Zonas › Fontanero en Salobreña
- Inicio › Servicios › Localización de fugas
- Inicio › Cómo localizamos › Geófono

### Navegación

Menú principal (escritorio):
`Servicios ▾ · Zonas ▾ · Cómo localizamos ▾ · Comunidades y empresas · Nosotros · [WhatsApp]`

- En móvil: menú desplegable accesible y un **botón de WhatsApp fijo** al
  alcance del pulgar.
- Pie de página: variante B del lienzo (columnas Servicios, Zonas, Contacto
  + franja legal). Las páginas legales solo están en el pie.

## 5. Páginas de localidad: contenido propio

Cada página de localidad comparte estructura y **difiere en el contenido**.
El texto de cada localidad se escribe completo y como definitivo con estos
ángulos. Sin inventar hechos verificables (número de trabajos, clientes
concretos, reseñas): lo local sale del tipo de vivienda, las averías típicas
y el público. Motril y Almuñécar mencionan su sede y enlazan a su perfil de
Google.

| Localidad | Ángulo | Público |
|---|---|---|
| Motril | Sede y página con más búsquedas. Pisos, casas y locales | Particulares (principal) |
| La Herradura | Comunidades, urbanizaciones, redes comunitarias y arquetas | Comunidades y administradores |
| Almuñécar | Edificios de apartamentos y segundas residencias: fugas con el piso cerrado | Particulares y propietarios ausentes |
| Salobreña | Casco antiguo con instalaciones viejas: abrir lo mínimo importa | Particulares |
| Castell de Ferro | Casas y urbanizaciones de costa (por confirmar) | Particulares |
| Alpujarra | Cortijos y casas rurales, depósitos, tramos largos de tubería | Particulares rurales |

Estructura de cada página de localidad:
1. H1 «Fontanero en <Localidad>» y entradilla con el ángulo local.
2. Síntomas típicos en esa localidad.
3. Cómo localizamos (instrumentos más usados allí, con enlace).
4. Servicios (enlaces a `/servicios/...`).
5. Preguntas frecuentes propias (mínimo 3).
6. Zonas cercanas (enlaces cruzados) y cierre de WhatsApp.

Un test comprueba que cada localidad tiene entradilla propia, enfoque y al
menos 3 preguntas frecuentes (red de seguridad, no filtro de publicación).

## 6. SEO y buscadores con IA

- **Títulos**: `Fontanero en Salobreña · Localización de fugas | Sabis Home`.
  Servicios: `<Servicio> en la Costa Tropical | Sabis Home`.
- **Meta descripción** propia por página, sin promesas de urgencia.
- **Canonical** absoluto, `site: https://sabis.pro`.
- **Datos estructurados (JSON-LD)**:
  - Dos `Plumber` (LocalBusiness), uno por sede (Motril y Almuñécar), cada
    uno con su dirección, `telephone` +34744475415, `sameAs` a su perfil de
    Google y `areaServed`. Una `Organization` Sabis Home los agrupa
    (`subOrganization`). Nombre, dirección y teléfono idénticos a los
    perfiles de Google. El teléfono va en los datos estructurados por
    coherencia con los perfiles, pero la web no muestra botón «Llamar».
  - `areaServed`: Motril, Salobreña, Castell de Ferro y la Alpujarra para la
    sede de Motril; Almuñécar y La Herradura para la de Almuñécar (corregido
    por el cliente: Castell de Ferro depende de Motril).
  - `Service` en cada servicio, con `provider` y `areaServed`.
  - `BreadcrumbList` en todas las páginas internas.
  - `FAQPage` en localidades, servicios e instrumentos (Google limita su
    resultado enriquecido, pero sigue siendo útil para buscadores con IA).
- **`llms.txt`** generado en build: qué es Sabis Home, zonas, servicios,
  instrumentos y enlaces a cada página.
- **Sitemap** generado desde las colecciones. La web es indexable salvo en
  modo «en construcción» (§8b).
- **Enlazado interno**: localidad ↔ servicios ↔ instrumentos, y localidades
  cercanas entre sí.
- Respuestas directas al inicio de cada sección (formato pregunta → respuesta
  breve), útil para Google y para buscadores con IA.

## 7. Diseño visual

Referencia: lienzo «Sabis Home · opciones de home», artboard **«B ·
Muestrario original»** (`MuestrarioOriginal.dc.html`) en
https://claude.ai/artifact/AGvm4LzSdzzMv6t89mDMaX. Pie: variante B del
artboard «Pie de página (4 opciones)». Cierre: el que trae el artboard B.

Rasgos a respetar:
- Retícula de baldosas: celdas separadas por juntas de 4 px (token
  `--spacing-junta`), fondo de junta `#D9D4C9`, celdas `#F2F0EB`, baldosas
  hidráulicas fotográficas.
- Color (azul y rojo muestreados del logo, decisión del cliente): azul
  `#10537F` (titulares y botones primarios; hover `#0B3E60`), rojo `#B82F1D`
  (acento, diana, foco; hover `#93251A`), texto `#1C1B1A` / `#1E3550`, gris
  `#5A5853`.
- Tipografía: Archivo (anchura estrecha, titulares y navegación) y Figtree
  (cuerpo y H1). Desde Google Fonts o autoalojadas.
- Secciones de la home, en orden: hero «Levantamos lo mínimo. No todo el
  suelo.» · síntomas · comunidades y empresas · cómo trabajamos · cinco
  técnicas · quiénes somos + 20 años · servicios · zonas (mapa) · cierre
  «¿Dónde está tu fuga?» · pie.
- Las páginas interiores reutilizan las mismas piezas (celdas, cabeceras,
  cierre de WhatsApp).
- Imágenes: las baldosas y el logo están como recursos del lienzo; las fotos
  reales vienen de `archivo-sabis/imagenes/2024/01/`.

Ajustes respecto al lienzo: nada de MAPFRE, «Llamar» ni «Siniestros». El
número grande del cierre es el de **WhatsApp** (enlace `wa.me`).

Accesibilidad WCAG 2.1 AA: contraste ≥ 4.5:1 (3:1 en texto grande), foco
visible, enlace «saltar al contenido», menú usable con teclado, objetivos
táctiles ≥ 44 px, `prefers-reduced-motion`, nada que dependa solo del color,
textos alternativos en fotos reales y `alt=""` en baldosas decorativas.

## 8. Arquitectura

Decisiones tomadas (plantilla `ARCHITECTURE.astro.v2`):

| # | Decisión | Elegido |
|---|---|---|
| 0 | Topología | **D**, sin datos propios: content collections |
| 1 | Despliegue | **Estático** (`output: 'static'`) |
| 2 | Islas | **Ninguna**: `<script>` mínimo para el menú |
| 3 | Estilos | **Tailwind**, con los tokens del lienzo como tema |
| 4 | Fronteras | **`no-restricted-imports`** + `eslint-plugin-astro` |
| 5 | Tests | **Vitest** |
| 6 | Alcance | **Reducido**: solo lo necesario, sin perder la referencia DDD + hexagonal; TDD donde haya reglas |

Tenancy y autenticación: no aplican. Persistencia y escrituras: ninguna.

Estructura de destino (las carpetas se crean solo cuando tienen fichero):

```text
old_app/                      la app actual entera (src/, astro.config.mjs, package.json…), solo referencia
src/
├── pages/                    rutas finas: leen el puerto de consultas y pasan DTO
├── content.config.ts         solo agrega colecciones
├── content/                  zonas/, servicios/, instrumentos/ (Markdown/MDX con frontmatter)
├── features/
│   ├── zonas/
│   │   ├── domain/           regla de calidad de una localidad (publicable o no)
│   │   ├── application/      dto, puerto ZonaQueries
│   │   ├── infrastructure/   colección + ContentZonaQueries
│   │   └── presentation/     componentes de la página de localidad
│   ├── servicios/            igual, sin domain/ salvo que aparezca una regla
│   └── instrumentos/         igual
└── shared/
    ├── application/validation/   wrapper único de Zod (astro/zod)
    ├── infrastructure/config/    env.ts (PUBLIC_*), site config
    ├── infrastructure/seo/       JSON-LD, metadatos, llms.txt
    └── presentation/             layout, cabecera, pie, celdas, botón WhatsApp, primitivas UI
```

Datos del negocio: un único módulo tipado
(`shared/infrastructure/config/business.ts`) con nombre, titular, WhatsApp,
sedes, perfiles y datos legales. Todas las páginas, el JSON-LD, `llms.txt` y
los textos legales leen de ahí. No hay variables `PUBLIC_*` de contacto.

Reglas con test (TDD):
- Cada localidad: entradilla, enfoque y ≥ 3 preguntas frecuentes propias.
- Enlace de WhatsApp: se construye desde los datos del negocio con mensaje
  precargado que incluye la localidad de la página.
- JSON-LD: dos `Plumber` con dirección y teléfono idénticos a los datos del
  negocio; nunca menciona aseguradoras.
- Contenido prohibido: un test recorre el contenido y falla si aparece
  «24 h», «urgencia», «MAPFRE» o «aseguradora».

## 8b. Modo «en construcción»

Variable `UNDER_CONSTRUCTION=true` (declarada en `env.schema` de
`astro.config.mjs`; se lee en build porque el sitio es estático).

- Con `true`: el build publica **solo** una página «en construcción» en `/`
  con la estética del lienzo B (logo, baldosas, botón de WhatsApp si hay
  número), `noindex` y `robots.txt` con `Disallow: /`. Las demás rutas no se
  generan; `404` redirige a `/` (decisión mía).
- Con `false` o sin definir: web completa.
- Test: con la variable activa, el conjunto de rutas generadas es solo `/` y
  `404`.
- Ejecución: en el plan, un subagente la construye **en paralelo** desde el
  inicio de la implementación, en ficheros propios
  (`src/features/under-construction/`, lógica de rutas en `shared/`).

## 9. Enfoques considerados

- **URLs**: A (localidades en la raíz, elegido) frente a B (jerárquicas
  `/zonas/costa-tropical/x/`) y C (`/fontanero-costa-tropical/x/`). A gana
  porque la URL coincide con la búsqueda y es corta; la jerarquía la da la
  miga de pan.
- **Arquitectura**: plantilla completa frente a reducida (elegida). La
  completa añade casos de uso y autorización sin función en un sitio
  estático.
- **Otros servicios**: una página cada uno frente a una sola página
  (elegida, decisión mía): páginas flojas competirían con el servicio
  estrella.

## 10. Decisiones mías (revisar)

- Nombres de URL y etiqueta de menú «Cómo localizamos» para instrumentos.
- La cámara de arquetas como instrumento con página propia, destacada
  también en localización de fugas y comunidades y empresas.
- Menú principal distinto del lienzo (que tiene «Localización de fugas»
  como enlace directo): se añaden «Nosotros» y «Cómo localizamos».
- `/contacto/` se mantiene aunque el contacto sea solo WhatsApp: es una
  página que la gente y los buscadores esperan. Muestra las dos sedes.
- Reparto de `areaServed` entre las dos sedes (§6).
- El teléfono (el mismo número de WhatsApp) va en los datos estructurados
  para coincidir con los perfiles de Google, sin botón «Llamar» visible.
- El aviso legal muestra un correo del titular porque la LSSI lo exige; no
  se presenta como canal de contacto.
- Mapa de zonas estático (SVG propio, sin Google Maps).
  `archivo-sabis/` se queda donde está (no va a `old_app/`).
- Primer enlace de Maps = Motril, segundo = Almuñécar (por el orden en que
  se dieron).
- Sin checklist de publicación heredada: la puerta de publicación es el
  modo «en construcción».

## 11. Entregable de datos a confirmar

Al terminar, `docs/datos-a-confirmar.md` lista cada valor que no ha dado el
cliente y se ha rellenado (fichero y campo exactos, valor puesto). Los
valores viven todos en `business.ts`, así que cambiarlos es tocar un único
fichero. Los textos legales se redactan nuevos para el titular Francisco
Rodríguez González (los archivados eran del titular anterior).

## 12. Lo que queda al constructor

- Copy definitivo de cada página dentro de las reglas de §3 y §5.
- Exportar recursos del lienzo (baldosas, logo) y optimizar imágenes.
- Configuración exacta de Tailwind y de ESLint en la versión instalada.
- Primer paso del plan: mover la app actual a `old_app/` sin borrar nada.
