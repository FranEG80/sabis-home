# Sabis Home — web nueva · Plan de implementación

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Web estática nueva de Sabis Home (fontanería y localización de fugas, Costa Tropical) con páginas por localidad, servicios e instrumentos, SEO local y para buscadores con IA, WCAG 2.1 AA y modo «en construcción».

**Architecture:** Astro (última versión, instalación limpia), salida estática, topología D de `ARCHITECTURE.astro.v2` en versión reducida: content collections por feature (`zonas`, `servicios`, `instrumentos`) leídas mediante un puerto de consultas (`*Queries`) y un adaptador de contenido; páginas finas que piden el módulo a un contenedor y pasan DTO a componentes. Datos del negocio en un único módulo tipado. Sin islas: `<script>` mínimo para el menú.

**Tech Stack:** Astro (latest), Tailwind CSS v4 (`@tailwindcss/vite`), API de fuentes de Astro (`fonts` + `<Font>`, proveedor Google, autoalojado en build), Zod vía `astro/zod`, Vitest (`getViteConfig`), ESLint flat config + `eslint-plugin-astro` + `typescript-eslint`, pnpm.

**Spec:** `docs/superpowers/specs/2026-11-26-sabis-web-estructura-design.md`

## Global Constraints

- Idioma único: español. `<html lang="es">`.
- `site: 'https://sabis.pro'`, `output: 'static'`, `trailingSlash: 'never'`, `build: { format: 'file' }`.
- Única conversión: WhatsApp `https://wa.me/34744475415`. Ningún botón ni texto «Llamar», «Llámanos», teléfono visible o correo como canal de contacto.
- Prohibido en cualquier contenido o HTML generado (sin distinguir mayúsculas ni tildes): `24 h`, `24h`, `24 horas`, `urgencia`, `urgencias`, `mapfre`, `aseguradora`, `siniestro`, `demo`, `lorem`, `pendiente`, `[`…`]` como marcador.
- Prohibido inventar testimonios, reseñas, valoraciones, cifras de casos, precios o certificaciones.
- Todo el texto se escribe como definitivo. Datos no facilitados: valor verosímil en `business.ts` y entrada en `docs/datos-a-confirmar.md`.
- Tono de tú a tú, factual. Frase de experiencia permitida: «20 años de experiencia. Nuestra experiencia nos avala.»
- Mensaje del cliente: «¿Tienes un problema? Escríbenos y te lo solucionamos».
- Titular H1 de la home: «Levantamos lo mínimo.» / «No todo el suelo.»
- Tokens de diseño (lienzo B · Muestrario original, con el azul y el rojo del logo por decisión del cliente, Task 18): junta `#D9D4C9`, celda `#F2F0EB`, celda secundaria `#E7E3DA`, marino y marino botón `#10537F` (hover `#0B3E60`), rojo `#B82F1D` (hover `#93251A`), texto `#1C1B1A`, texto azul `#1E3550`, gris `#5A5853`, gris claro `#77736B`, foco `#B82F1D`. Junta entre celdas `4px` (token `--spacing-junta`: `gap-junta`, `p-junta`). Radio de botón `2px`. Etiquetas del mapa de baldosas sobre placa de celda (el azul del logo directamente sobre el mapa no llega a 3:1).
- Tipografía: Archivo (anchura 62–125, peso 500–900; titulares H2, navegación, botones, `font-stretch` 68–84 %) y Figtree (400/500/600/800; cuerpo y H1).
- WCAG 2.1 AA: contraste ≥ 4.5:1 (3:1 a ≥ 24 px), foco visible, enlace «Saltar al contenido», teclado completo, objetivos ≥ 44 px, `prefers-reduced-motion`, `alt` en fotos reales y `alt=""` en baldosas.
- Imports entre capas con alias `@/`. Ficheros de solo tipos con sufijo `.type.ts`. Zod solo en `src/shared/application/validation/validation.ts`.
- URLs exactas (ver spec §4). Slugs de zona: `motril`, `salobrena`, `almunecar`, `la-herradura`, `castell-de-ferro`, `alpujarra`; ruta `/fontanero-<slug>/`.

## Review Focus

1. **Móvil y menú desplegable con teclado** — al tabular por «Servicios ▾» en 375 px, el submenú se abre con Enter/Espacio, se cierra con Escape y el foco vuelve al botón. Test en Task 5.
2. **Mensaje de WhatsApp con tildes y signos** — el texto precargado («Hola, escribo desde Almuñécar…») llega bien codificado en la URL. Test en Task 3.
3. **Modo en construcción con rutas profundas** — con `UNDER_CONSTRUCTION=true`, `dist/` no contiene `fontanero-motril.html` ni `sitemap.xml` ni `llms.txt`, y `robots.txt` es `Disallow: /`. Test en Task 2.
4. **Contenido prohibido colado en el texto definitivo** — un redactor escribe «atendemos urgencias» en una zona: el test de contenido falla. Test en Task 14.
5. **Coherencia NAP** — nombre, dirección y teléfono de cada sede idénticos en JSON-LD, `/contacto/`, pie y `llms.txt`, todos leídos de `business.ts`. Test en Task 6.

---

## Paralelismo

- Tareas 0 y 1: secuenciales, en la sesión principal.
- **Tras el commit de la Task 1, lanzar un subagente en paralelo con la Task 2 (modo en construcción).** Solo toca sus propios ficheros (lista en la tarea). El resto de tareas sigue en la línea principal (3 → 14). La Task 2 debe estar fusionada antes de la Task 13.

---

### Task 0: Archivar la app anterior e instalar Astro desde cero

**Files:**
- Move to `old_app/`: `src/`, `public/_redirects`, `public/.htaccess`, `astro.config.mjs`, `package.json`, `pnpm-lock.yaml`, `pnpm-workspace.yaml`, `tsconfig.json`, `README.md`, `PRODUCT.md`, `docs/PUBLICATION_CHECKLIST.md`, `docs/legacy-url-map.csv`, `docs/cuestionario-cliente.md`
- Keep in place: `public/brand/`, `archivo-sabis/`, `.impeccable/`, `docs/superpowers/`, `.gitignore`
- Delete: `dist/`, `node_modules/`, `.astro/`
- Create: `package.json`, `pnpm-lock.yaml`, `astro.config.mjs`, `tsconfig.json`, `src/pages/index.astro` (vacío de plantilla)

- [ ] **Step 1:** `git mv` de cada ruta listada a `old_app/` (mantener rutas relativas: `old_app/src/`, `old_app/docs/PUBLICATION_CHECKLIST.md`…). El fichero borrado ya en el índice (`src/pages/siniestros-de-agua.astro`) se queda borrado.
- [ ] **Step 2:** `rm -rf dist node_modules .astro`
- [ ] **Step 3:** Crear el proyecto en una carpeta temporal y traerlo a la raíz:

```bash
pnpm create astro@latest _nuevo -- --template minimal --no-install --no-git --skip-houston --yes
cp -R _nuevo/. . && rm -rf _nuevo
pnpm install
```

Si `_nuevo/.gitignore` choca con el existente, conservar el existente.
- [ ] **Step 4:** Anotar la versión instalada (`node -p "require('astro/package.json').version"`) y comprobar en esa versión: (a) existe la opción de configuración `fonts` y `astro/components/Font.astro`; (b) `astro/zod` está exportado; (c) `envField` en `astro/config`. Si falta (a), usar `woff2` en `public/fonts/` con `@font-face` y anotarlo como desviación en `AGENTS.md` (Task 14).
- [ ] **Step 5:** `pnpm build` → Expected: build OK con la página de plantilla.
- [ ] **Step 6:** Commit

```bash
git add -A old_app package.json pnpm-lock.yaml astro.config.mjs tsconfig.json src public .gitignore
git commit -m "chore: archivar app anterior en old_app e instalar Astro desde cero"
```

---

### Task 1: Base del proyecto (config, estilos, fuentes, lint, tests, validación)

**Files:**
- Modify: `astro.config.mjs`, `tsconfig.json`, `package.json` (scripts)
- Create: `src/styles/global.css`, `eslint.config.mjs`, `vitest.config.ts`, `src/shared/application/validation/validation.ts`, `src/shared/application/validation/validation.type.ts`, `src/shared/application/validation/validation.test.ts`

**Interfaces:**
- Produces: `v` (builder Zod), `validate<S>(schema, raw): ValidationResult<Infer<S>>`, tipos `Schema`, `Infer`, `ValidationResult`, `FieldErrors` (forma exacta en `ARCHITECTURE.astro.v2.md` Parte 3 «Wrapper de validación»). Variable de entorno `UNDER_CONSTRUCTION` (boolean, `context: 'server'`, `access: 'public'`, `default: false`). Variables CSS de fuentes `--font-archivo`, `--font-figtree`. Clases de tema Tailwind: `bg-junta`, `bg-celda`, `bg-celda-2`, `text-marino`, `bg-marino-boton`, `text-rojo`, `bg-rojo`, `text-tinta`, `text-azul`, `text-gris`, `text-gris-claro`, `font-archivo`, `font-figtree`.
- Scripts: `dev`, `build`, `preview`, `check` (`astro check`), `lint` (`eslint .`), `test` (`vitest run`).

- [ ] **Step 1:** `astro.config.mjs`: `site`, `output: 'static'`, `trailingSlash: 'never'`, `build: { format: 'file' }`, `vite.plugins: [tailwindcss()]`, `env.schema.UNDER_CONSTRUCTION`, `fonts` con dos familias del proveedor Google (`Archivo` pesos `500 900`, estilos normal, `cssVariable: '--font-archivo'`, incluir eje de anchura si el proveedor lo admite; `Figtree` pesos `400 500 600 800`, `cssVariable: '--font-figtree'`), subset `latin`.
- [ ] **Step 2:** Dependencias: `pnpm add -D tailwindcss @tailwindcss/vite vitest eslint eslint-plugin-astro typescript-eslint @astrojs/check typescript`.
- [ ] **Step 3:** `tsconfig.json`: `compilerOptions.baseUrl: "."`, `paths: { "@/*": ["src/*"] }`.
- [ ] **Step 4:** `src/styles/global.css`: `@import "tailwindcss";` y `@theme` con los tokens de Global Constraints (nombres del bloque Produces), `--font-archivo`/`--font-figtree` mapeados a `font-archivo`/`font-figtree`; base: `body` fondo junta, color tinta, Figtree; `:focus-visible { outline: 2px solid #B8352A; outline-offset: 3px }`; `@media (prefers-reduced-motion: reduce)` desactiva animaciones y transiciones.
- [ ] **Step 5: Write the failing test** `validation.test.ts`:

```ts
import { describe, expect, it } from 'vitest'
import { v, validate } from '@/shared/application/validation/validation'

describe('validate', () => {
  const schema = v.object({ nombre: v.string().min(1) })
  it('devuelve los datos si son válidos', () => {
    expect(validate(schema, { nombre: 'Motril' })).toEqual({ ok: true, data: { nombre: 'Motril' } })
  })
  it('devuelve errores por campo si no lo son', () => {
    const r = validate(schema, { nombre: '' })
    expect(r.ok).toBe(false)
    if (!r.ok) expect(Object.keys(r.fieldErrors)).toEqual(['nombre'])
  })
})
```

- [ ] **Step 6:** `pnpm test` → Expected: FAIL (módulo no existe).
- [ ] **Step 7:** Implementar `validation.ts` / `validation.type.ts` importando de `astro/zod` (usar la API de aplanado de errores de la versión de Zod que traiga Astro).
- [ ] **Step 8:** `vitest.config.ts` con `getViteConfig` de `astro/config`. `pnpm test` → PASS.
- [ ] **Step 9:** `eslint.config.mjs`: `typescript-eslint` recomendado + `eslint-plugin-astro` recomendado + `no-restricted-imports` por capa (apéndice A de `ARCHITECTURE.astro.v2.md`, ruta en el spec): `src/features/*/domain/**` y `src/shared/domain/**` no importan `astro`, `astro:*`, `astro/zod`, `zod`, `@/shared/application/validation/*`, `**/infrastructure/**`, `**/presentation/**`; `src/**/application/**` no importa `astro:*`, `**/infrastructure/**`, `**/presentation/**`; `zod` y `astro/zod` prohibidos en todo `src/` salvo `src/shared/application/validation/validation.ts` y `validation.type.ts`; `src/features/*/presentation/**` solo importa de `application` los `**/application/dto/**` (las piezas de `src/layouts/**` y `src/components/**` pueden importar `@/shared/application/**` y `@/shared/infrastructure/config/**`).
- [ ] **Step 10:** Verificar que el lint falla: añadir temporalmente `import 'astro/zod'` en un fichero `src/features/zonas/domain/_tmp.ts` → `pnpm lint` debe fallar; borrar el fichero → `pnpm lint` pasa.
- [ ] **Step 11:** `pnpm check && pnpm lint && pnpm test && pnpm build` → todo OK.
- [ ] **Step 12:** Commit `feat: base del proyecto con Tailwind, fuentes, lint, tests y validación`.

---

### Task 2 (SUBAGENTE EN PARALELO): Modo «en construcción»

Lanzar en cuanto termine la Task 1. Solo crea o modifica estos ficheros; no toca nada más.

**Files:**
- Create: `src/features/under-construction/presentation/under-construction-page.astro`, `src/shared/infrastructure/build/under-construction.ts`, `src/shared/infrastructure/build/under-construction.test.ts`, `src/shared/infrastructure/build/under-construction-integration.ts`, `scripts/check-under-construction.mjs`
- Modify: `astro.config.mjs` (añadir la integración), `src/pages/index.astro` (rama al principio), `package.json` (script `test:uc`)

**Interfaces:**
- Consumes: `UNDER_CONSTRUCTION` de `astro:env/server` (Task 1); tokens Tailwind (Task 1); logo en `public/brand/logo.png`.
- Produces: `KEEP_PATTERNS: readonly RegExp[]`; `filesToRemove(relPaths: string[]): string[]`; `underConstructionIntegration(enabled: boolean): AstroIntegration`; componente `UnderConstructionPage` (sin props). La Task 10 debe conservar la rama `if (UNDER_CONSTRUCTION) return <UnderConstructionPage/>` al reescribir `index.astro`.

- [ ] **Step 1: Write the failing test** `under-construction.test.ts`:

```ts
import { describe, expect, it } from 'vitest'
import { filesToRemove } from '@/shared/infrastructure/build/under-construction'

describe('filesToRemove', () => {
  const built = [
    'index.html', '404.html', 'robots.txt', 'favicon.svg', 'brand/logo.png',
    '_astro/index.abc.css', '_astro/fonts/archivo.woff2',
    'fontanero-motril.html', 'servicios/localizacion-de-fugas.html', 'servicios.html', 'sitemap.xml', 'llms.txt',
  ]
  it('conserva solo portada, 404, robots y recursos estáticos', () => {
    expect(filesToRemove(built)).toEqual([
      'fontanero-motril.html', 'servicios/localizacion-de-fugas.html', 'servicios.html', 'sitemap.xml', 'llms.txt',
    ])
  })
})
```

- [ ] **Step 2:** `pnpm test` → FAIL.
- [ ] **Step 3:** Implementar `filesToRemove` en `under-construction.ts`: conserva `index.html`, `404.html`, `robots.txt`, `favicon.*`, `brand/**`, `_astro/**`; todo lo demás se elimina. Orden de salida = orden de entrada.
- [ ] **Step 4:** `pnpm test` → PASS.
- [ ] **Step 5:** `underConstructionIntegration(enabled)`: hook `astro:build:done` → si `enabled`, recorre `dir` (recursivo), borra `filesToRemove(...)`, borra carpetas vacías y escribe `robots.txt` = `User-agent: *\nDisallow: /\n`. En `astro.config.mjs` leer el valor con `loadEnv(process.env.NODE_ENV ?? 'production', process.cwd(), '')` de Vite: `UNDER_CONSTRUCTION === 'true'`.
- [ ] **Step 6:** `UnderConstructionPage`: documento completo propio (no usa el layout de la Task 5, que aún no existe): `lang="es"`, `<meta name="robots" content="noindex, nofollow">`, título `Sabis Home · Web en construcción`, fondo junta, celda central `bg-celda` con logo (`alt="Sabis Home"`), H1 «Estamos renovando la web», párrafo «Mientras tanto, cuéntanos tu avería por WhatsApp: tu pueblo y qué notas.», botón marino «Escríbenos por WhatsApp» a `https://wa.me/34744475415` (≥ 44 px, foco visible), una franja de 8 celdas `aria-hidden` con fondo `celda-2` como guiño a las baldosas. Fuentes vía `<Font>`.
- [ ] **Step 7:** `index.astro`: si `UNDER_CONSTRUCTION`, renderizar `UnderConstructionPage`; si no, el contenido actual.
- [ ] **Step 8:** `scripts/check-under-construction.mjs`: tras un build, falla (exit 1) si en `dist/` existe algún `.html` distinto de `index.html`/`404.html`, o `sitemap.xml`, o `llms.txt`, o si `robots.txt` no contiene `Disallow: /`. Script `test:uc` = `UNDER_CONSTRUCTION=true astro build && node scripts/check-under-construction.mjs`.
- [ ] **Step 9:** Crear temporalmente `src/pages/prueba/index.astro`, `pnpm test:uc` → PASS (la página de prueba no sobrevive). Borrar el fichero de prueba. `pnpm build` normal → `dist/prueba` no existe porque se borró; `dist/index.html` sin `noindex`.
- [ ] **Step 10:** Commit `feat: modo en construcción controlado por UNDER_CONSTRUCTION`.

---

### Task 3: Datos del negocio y enlace de WhatsApp

**Files:**
- Create: `src/shared/domain/catalogo.type.ts` (`ZonaSlug`, `ServicioSlug`, `InstrumentoSlug`), `src/shared/application/dto/miga.type.ts` (`Miga`), `src/shared/infrastructure/config/business.ts`, `src/shared/infrastructure/config/business.type.ts`, `src/shared/application/contact/whatsapp.ts`, `src/shared/application/contact/whatsapp.test.ts`, `docs/datos-a-confirmar.md`

**Interfaces:**
- Produces:
  - `type Sede = { id: 'motril' | 'almunecar'; nombre: string; calle: string; codigoPostal: string; localidad: string; provincia: 'Granada'; pais: 'ES'; mapsUrl: string; geo: { lat: number; lng: number }; zonasAtendidas: ZonaSlug[] }`
  - En `src/shared/domain/catalogo.type.ts`: `type ZonaSlug = 'motril' | 'salobrena' | 'almunecar' | 'la-herradura' | 'castell-de-ferro' | 'alpujarra'`; `type InstrumentoSlug = 'gas-trazador' | 'geofono' | 'termografia' | 'camara-de-arquetas' | 'medidor-de-humedad'`; `type ServicioSlug = 'localizacion-de-fugas' | 'reparaciones' | 'mantenimiento' | 'instalaciones-de-fontaneria' | 'otros-servicios'`.
  - En `src/shared/application/dto/miga.type.ts`: `type Miga = { nombre: string; href: string }`.
  - `type Business = { nombreComercial: 'Sabis Home'; razonSocial: string; nif: string; titular: string; domicilioSocial: string; cnae: string; email: string; whatsapp: { e164: string; display: string }; sedes: readonly [Sede, Sede]; horario: { dias: string; abre: string; cierra: string }[]; redes: string[]; datosRegistrales: string; experienciaAnios: 20 }`
  - `export const business: Business`
  - `buildWhatsAppUrl(e164: string, mensaje?: string): string` en `whatsapp.ts` (capa application, recibe el número por parámetro).
  - `mensajeWhatsApp(localidad?: string): string`

Valores (spec §3b): razón social `Sabis Mantenimiento y Reparaciones, S.L.`, NIF `B10679108`, titular `Francisco Rodríguez González`, domicilio social `Calle Gabriela Mistral, 14, 18600 Motril (Granada)`, CNAE `4399`, email `sabislocalizacion@gmail.com`, WhatsApp `+34744475415` / `744 475 415`. Sede Motril: `C. Ancha`, `18600`, `Motril`, `https://maps.app.goo.gl/PMg7VPBw5P3FF7v37`, zonas `motril`, `salobrena`, `castell-de-ferro`, `alpujarra`. Sede Almuñécar: `Av. Costa del Sol`, `18690`, `Almuñécar`, `https://maps.app.goo.gl/KBWZY1pgyDef3cB2A`, zonas `almunecar`, `la-herradura`. Valores verosímiles (a confirmar): horario L–V 08:00–18:00, `geo` del centro de cada calle, `redes: []`, datos registrales `Inscrita en el Registro Mercantil de Granada`.

- [ ] **Step 1: Write the failing test** `whatsapp.test.ts`:

```ts
import { describe, expect, it } from 'vitest'
import { buildWhatsAppUrl, mensajeWhatsApp } from '@/shared/application/contact/whatsapp'

describe('WhatsApp', () => {
  it('construye la URL sin mensaje', () => {
    expect(buildWhatsAppUrl('+34744475415')).toBe('https://wa.me/34744475415')
  })
  it('codifica tildes y signos', () => {
    expect(buildWhatsAppUrl('+34744475415', '¿Hola? Almuñécar'))
      .toBe('https://wa.me/34744475415?text=%C2%BFHola%3F%20Almu%C3%B1%C3%A9car')
  })
  it('incluye la localidad en el mensaje', () => {
    expect(mensajeWhatsApp('Salobreña')).toBe('Hola, escribo desde Salobreña. Os cuento qué noto: ')
    expect(mensajeWhatsApp()).toBe('Hola, os cuento qué noto: ')
  })
})
```

- [ ] **Step 2:** `pnpm test` → FAIL.
- [ ] **Step 3:** Implementar `whatsapp.ts` (`encodeURIComponent`, quitar `+`) y `business.ts` con los valores de arriba.
- [ ] **Step 4:** `pnpm test` → PASS.
- [ ] **Step 5:** `docs/datos-a-confirmar.md`: tabla `Dato | Fichero y campo | Valor puesto` con horario, `geo` de ambas sedes, `redes`, `datosRegistrales`, y la nota «Primer enlace de Maps asignado a Motril, segundo a Almuñécar».
- [ ] **Step 6:** Commit `feat: datos del negocio y enlace de WhatsApp`.

---

### Task 4: Recursos visuales

**Files:**
- Create: `src/assets/baldosas/*.{png,jpg,webp}`, `src/assets/fotos/*.jpg`, `src/assets/brand/logo.png`, `src/assets/README.md`

- [ ] **Step 1:** Descargar los recursos del lienzo con la herramienta Artifact (`action: "read"`, `url: "https://claude.ai/artifact/AGvm4LzSdzzMv6t89mDMaX"`, `path: <id>`), un id cada vez, a la carpeta de scratchpad. Ids usados por «B · Muestrario original»: `0a05dc053a41ee539f604da2543a6e93`, `1f98760ebc7b08a34acf9fef6a139190`, `2485eb59e72c58db78a54a05a7ece8b8`, `372c571a4b5c5abd9e3a5847d717f9c5`, `4389b86ee93963c94a052a7a70cda701`, `48dcc58ec2a98a2ab0bf2115d803bafd`, `6122be3ad3784a58a0b8633929cfdd9b` (logo), `678fd5fb818ef4cf45f5e5f497339b7c`, `d1e8595f7c20e59edcc0676622e38094`, `d628c64bae207c2c0c3f82a8b2347fad`, `fa6241cc99285b4ebaa350d2740ceb1f`, `ff81503c280331bac31fe1fa809f1fab`, `ffb5bbeff864b2e309811fe5c6551541`. Para saber qué es cada uno, leer `project/MuestrarioOriginal.dc.html` del mismo lienzo y mirar dónde se usa cada `/_blob/<id>`.
- [ ] **Step 2:** Copiar a `src/assets/` con nombres descriptivos (`baldosas/estrella-oxblood.png`, `fotos/geofono-cascos.jpg`…). Fotos reales desde `archivo-sabis/imagenes/2024/01/` (versión de mayor resolución): técnico con geófono y cascos, sonda de geófono en camino, pantalla termográfica, maletín de cámara de inspección, maletín del geófono.
- [ ] **Step 3:** `src/assets/README.md`: tabla `fichero | origen | uso | alt`. Alt descriptivo en español para cada foto; baldosas decorativas sin alt.
- [ ] **Step 4:** Commit `chore: recursos visuales del diseño B`.

---

### Task 5: Piezas compartidas de presentación y layout

**Files:**
- Create en `src/` (convención Astro: `layouts/`, `components/`): `layouts/base-layout.astro`, `ui/celda.astro`, `ui/reticula.astro`, `ui/boton.astro`, `ui/whatsapp-boton.astro`, `ui/whatsapp-fijo.astro`, `ui/migas.astro`, `ui/faq.astro`, `ui/cierre-whatsapp.astro`, `ui/baldosa.astro`, `site/site-header.astro`, `site/site-footer.astro`, `site/nav.type.ts`, `site/nav.ts`, `site/menu.client.ts`, `site/menu.client.test.ts`, `site/site-header.test.ts`, `ui/migas.test.ts`

**Interfaces:**
- Consumes: `business`, `buildWhatsAppUrl`, `mensajeWhatsApp` (Task 3); assets (Task 4).
- Produces:
  - `BaseLayout` props: `{ title: string; description: string; canonicalPath: string; migas?: Miga[]; jsonLd?: object[]; localidad?: string; noindex?: boolean }`. Incluye `<Font>` de ambas familias, meta OG básicas, canonical absoluto sin barra final (la portada es `/`), `<a href="#contenido">Saltar al contenido</a>`, cabecera, `<main id="contenido">`, pie, `WhatsAppFijo` (solo < 900 px), `<script type="application/ld+json">` por cada objeto de `jsonLd`.
  - `Miga` se importa de `@/shared/application/dto/miga.type` (Task 3).
  - `type NavItem = { label: string; href: string; hijos?: { label: string; href: string }[] }`; `export const NAV: NavItem[]` = Servicios ▾ (los 5 servicios), Zonas ▾ (las 6 localidades + «Todas las zonas»), Cómo localizamos ▾ (5 instrumentos), Comunidades y empresas, Nosotros.
  - `Boton` props: `{ href: string; variante: 'marino' | 'rojo' | 'contorno'; icono?: 'whatsapp' }`.
  - `WhatsAppBoton` props: `{ localidad?: string; texto?: string }` (por defecto «Escríbenos por WhatsApp»).
  - `Faq` props: `{ titulo?: string; preguntas: { pregunta: string; respuesta: string }[] }` (con `<details>`/`<summary>`).
  - `CierreWhatsApp` props: `{ localidad?: string }` — «¿Dónde está tu fuga?» (con «tu fuga?» en rojo), «Cuéntanos tu pueblo y qué notas.», número grande `744 475 415` como enlace a WhatsApp con `aria-label="Escríbenos por WhatsApp al 744 475 415"`.
  - `SiteFooter`: variante B del lienzo (logo + «Fontanería y localización de fugas en la costa de Granada.»; columnas Servicios, Zonas, Contacto con las dos sedes y botón; franja legal: © año, Aviso legal, Privacidad, Cookies).

- [ ] **Step 1: Write the failing tests** con la Container API (`experimental_AstroContainer`):
  - `site-header.test.ts`: renderiza `SiteHeader` y comprueba que cada ítem con `hijos` es un `<button aria-expanded="false" aria-controls="...">` cuyo `id` controlado existe; que hay un enlace a `https://wa.me/34744475415`; que no aparece el texto `Llamar`.
  - `menu.client.test.ts` (entorno `happy-dom`, `pnpm add -D happy-dom`, cabecera `// @vitest-environment happy-dom`): monta el HTML de un desplegable, llama a `initMenu(root: HTMLElement): void` y comprueba: Enter en el botón → `aria-expanded="true"` y submenú visible; Escape → `aria-expanded="false"` y `document.activeElement` es el botón; clic fuera → cerrado.
  - `migas.test.ts`: `Migas` con `[{nombre:'Inicio',href:'/'},{nombre:'Zonas',href:'/zonas/'},{nombre:'Fontanero en Salobreña',href:'/fontanero-salobrena/'}]` renderiza `<nav aria-label="Miga de pan">`, un `<ol>`, y el último elemento con `aria-current="page"` y sin enlace.
- [ ] **Step 2:** `pnpm test` → FAIL.
- [ ] **Step 3:** Implementar los componentes con Tailwind y los tokens. Retícula del lienzo: contenedor `max-w-[1440px] mx-auto p-2 grid gap-2`, celdas `bg-celda`; a < 900 px todas las filas a una columna. `menu.client.ts` (cargado con `<script>` en `site-header.astro`): abre/cierra con clic, Enter/Espacio; Escape cierra y devuelve el foco al botón; clic fuera cierra; en móvil un botón «Menú» con `aria-expanded` muestra la navegación apilada.
- [ ] **Step 4:** `pnpm test` → PASS.
- [ ] **Step 5:** Commit `feat: layout, cabecera, pie y piezas compartidas`.

---

### Task 6: SEO, datos estructurados y metadatos

**Files:**
- Create: `src/shared/infrastructure/seo/json-ld.ts`, `src/shared/infrastructure/seo/json-ld.test.ts`, `src/shared/infrastructure/seo/meta.ts`, `src/shared/infrastructure/seo/meta.test.ts`

**Interfaces:**
- Consumes: `Business`, `Sede`, `ZonaSlug` (Task 3); `Miga` (Task 5).
- Produces:
  - `organizationLd(b: Business, site: string): object` — `Organization` con `@id` `${site}/#organizacion`, `name` «Sabis Home», `legalName`, `taxID`, `email`, `logo`, `subOrganization` = ids de las sedes.
  - `plumberLd(b: Business, sede: Sede, site: string, nombresZona: Record<ZonaSlug, string>): object` — `@type: 'Plumber'`, `@id` `${site}/#sede-${sede.id}`, `name` «Sabis Home», `telephone` `+34744475415`, `address` `PostalAddress` (calle, CP, localidad, `addressRegion: 'Granada'`, `addressCountry: 'ES'`), `geo`, `sameAs: [sede.mapsUrl]`, `areaServed` = `City` por cada zona atendida, `openingHoursSpecification` desde `horario`, `parentOrganization` → organización.
  - `serviceLd(p: { nombre: string; descripcion: string; url: string }, site: string): object` — `provider` = `{ '@id': `${site}/#organizacion` }`, `areaServed` las 6 zonas.
  - `breadcrumbLd(migas: Miga[], site: string): object`
  - `faqLd(preguntas: { pregunta: string; respuesta: string }[]): object`
  - `pageTitle(base: string): string` → `${base} | Sabis Home` (la home usa su título completo sin sufijo duplicado).
  - Constante `NOMBRE_ZONA: Record<ZonaSlug, string>` = Motril, Salobreña, Almuñécar, La Herradura, Castell de Ferro, Alpujarra (en `src/features/zonas/domain/zonas.constants.ts`, creado aquí).

- [ ] **Step 1: Write the failing tests** `json-ld.test.ts`:
  - `plumberLd` de la sede Motril: `address.streetAddress === 'C. Ancha'`, `address.postalCode === '18600'`, `telephone === '+34744475415'`, `sameAs` contiene `https://maps.app.goo.gl/PMg7VPBw5P3FF7v37`, `areaServed.map(a => a.name)` igual a `['Motril', 'Salobreña', 'Castell de Ferro', 'Alpujarra']`.
  - Sede Almuñécar: `areaServed` `['Almuñécar', 'La Herradura']`.
  - NAP: para cada sede, `plumberLd(...).address` coincide campo a campo con `business.sedes[i]`.
  - `JSON.stringify(organizationLd(...)).toLowerCase()` no contiene `mapfre` ni `aseguradora`.
  - `breadcrumbLd` con 3 migas: `itemListElement[2].position === 3` e `item` absoluto sin barra final (la portada es `/`).
  - `meta.test.ts`: `pageTitle('Fontanero en Salobreña · Localización de fugas') === 'Fontanero en Salobreña · Localización de fugas | Sabis Home'`.
- [ ] **Step 2:** `pnpm test` → FAIL.
- [ ] **Step 3:** Implementar.
- [ ] **Step 4:** `pnpm test` → PASS.
- [ ] **Step 5:** Commit `feat: datos estructurados y metadatos`.

---

### Task 7: Feature `zonas` (colección, consultas, páginas y textos)

**Files:**
- Create: `src/features/zonas/infrastructure/content/collection.ts`, `src/features/zonas/infrastructure/content/content-zona-queries.ts`, `src/features/zonas/infrastructure/di/zonas-container.ts`, `src/features/zonas/application/dto/zona-dto.type.ts`, `src/features/zonas/application/ports/zona-queries.type.ts`, `src/features/zonas/presentation/organisms/zona-template.astro`, `src/features/zonas/presentation/organisms/zonas-index-template.astro`, `src/features/zonas/presentation/molecules/zona-mapa.astro`, `src/features/zonas/zonas-contenido.test.ts`, `src/content/zonas/{motril,salobrena,almunecar,la-herradura,castell-de-ferro,alpujarra}.md`, `src/content.config.ts`, `src/pages/[zona].astro`, `src/pages/zonas/index.astro`

**Interfaces:**
- Consumes: `NOMBRE_ZONA`, `ZonaSlug`, `business`, layout y piezas (Task 5), `plumberLd`, `breadcrumbLd`, `faqLd`, `pageTitle` (Task 6), `v` (Task 1).
- Produces:
  - Frontmatter de zona (schema con `v`): `{ slug: ZonaSlug; nombre: string; comarca: 'Costa Tropical' | 'Alpujarra'; titulo: string; descripcion: string (≤ 160); entradilla: string; enfoque: string; publico: 'particulares' | 'comunidades' | 'mixto'; sede: 'motril' | 'almunecar'; sintomas: string[] (≥ 3); instrumentos: InstrumentoSlug[] (≥ 2); servicios: ServicioSlug[] (≥ 2); faq: { pregunta: string; respuesta: string }[] (≥ 3); cercanas: ZonaSlug[] (≥ 2); orden: number }` y cuerpo Markdown (≥ 350 palabras).
  - `InstrumentoSlug` y `ServicioSlug` ya existen en `src/shared/domain/catalogo.type.ts` (Task 3).
  - `ZonaQueries { listar(): Promise<ZonaResumenDTO[]>; obtener(slug: ZonaSlug): Promise<ZonaDTO | null> }`; `ZonaResumenDTO = { slug; nombre; comarca; href }`; `ZonaDTO` = frontmatter + `href` + `html` renderizado.
  - `getZonasModule(): { queries: ZonaQueries }`.

El schema vive en `src/features/zonas/application/schemas/zona-schema.ts` (construido con `v`, sin `astro:content`) para que el test lo importe; `collection.ts` lo reutiliza. Mismo patrón en Tasks 8 y 9. Dependencia de test: `pnpm add -D gray-matter`.

- [ ] **Step 1: Write the failing test** `zonas-contenido.test.ts` (lee `src/content/zonas/*.md` con `fs` + `gray-matter` y valida con `validate(zonaSchema, data)`):
  - existen exactamente las 6 zonas con los slugs del spec;
  - cada una cumple el schema (≥ 3 FAQ, ≥ 3 síntomas, cuerpo ≥ 350 palabras);
  - entradillas distintas entre sí y primera frase del cuerpo distinta entre zonas;
  - `la-herradura.publico === 'comunidades'` y su cuerpo enlaza a `/comunidades-y-empresas/`;
  - `motril` y `almunecar` mencionan su sede («C. Ancha» / «Av. Costa del Sol»).
- [ ] **Step 2:** `pnpm test` → FAIL.
- [ ] **Step 3:** Colección, DTO, puerto, adaptador y contenedor.
- [ ] **Step 4:** Redactar las 6 zonas con los ángulos de la tabla del spec §5 (Motril: sede y particulares, pisos, casas y locales; La Herradura: comunidades, urbanizaciones, redes comunitarias y arquetas; Almuñécar: apartamentos y segundas residencias, fugas con el piso cerrado; Salobreña: casco antiguo e instalaciones viejas; Castell de Ferro: casas y urbanizaciones de costa; Alpujarra: cortijos y casas rurales, depósitos y tramos largos). Títulos `Fontanero en <Nombre> · Localización de fugas`. Sin hechos inventados (ni cifras, ni clientes, ni reseñas). Respetar Global Constraints.
- [ ] **Step 5:** `src/pages/[zona].astro`: `getStaticPaths` desde `getZonasModule().queries.listar()` con `params.zona = 'fontanero-' + slug`; frontmatter ≤ 30 líneas; pasa DTO a `zona-template.astro` (estructura spec §5: H1 «Fontanero en <Nombre>», entradilla, síntomas, instrumentos con enlace, servicios con enlace, FAQ, zonas cercanas, `CierreWhatsApp` con la localidad). JSON-LD: `plumberLd` de su sede + `breadcrumbLd` + `faqLd`. Migas: Inicio › Zonas › Fontanero en <Nombre>.
- [ ] **Step 6:** `/zonas/`: H1 «Zonas donde trabajamos», dos grupos (Costa Tropical: Motril, Salobreña, Almuñécar, La Herradura, Castell de Ferro; Alpujarra), `zona-mapa.astro` (SVG propio estático de la costa de Granada y la Alpujarra con puntos rojos en las 6 zonas, `role="img"` con `aria-label` que nombra las zonas), las dos sedes con enlace a Maps.
- [ ] **Step 7:** `pnpm test && pnpm build` → PASS; `dist/fontanero-salobrena.html` existe.
- [ ] **Step 8:** Commit `feat: páginas de zona con contenido propio`.

---

### Task 8: Feature `servicios`

**Files:**
- Create: misma estructura que Task 7 bajo `src/features/servicios/` (`collection.ts`, `content-servicio-queries.ts`, `servicios-container.ts`, `servicio-dto.type.ts`, `servicio-queries.type.ts`, `servicio-template.astro`, `servicios-index-template.astro`, `servicios-contenido.test.ts`), `src/content/servicios/{localizacion-de-fugas,reparaciones,mantenimiento,instalaciones-de-fontaneria,otros-servicios}.md`, `src/pages/servicios/index.astro`, `src/pages/servicios/[servicio].astro`
- Modify: `src/content.config.ts`

**Interfaces:**
- Consumes: `ServicioSlug`, `InstrumentoSlug` (Task 7), `serviceLd`, `breadcrumbLd`, `faqLd` (Task 6).
- Produces: frontmatter `{ slug: ServicioSlug; nombre; titulo; descripcion (≤ 160); entradilla; destacado: boolean; instrumentos: InstrumentoSlug[]; faq (≥ 3); orden }`; `ServicioQueries { listar(); obtener(slug) }`; `getServiciosModule()`.

- [ ] **Step 1: Failing test** `servicios-contenido.test.ts`: existen los 5 slugs; solo `localizacion-de-fugas` tiene `destacado: true`; `otros-servicios` menciona albañilería, electricidad, pintura, climatización e impermeabilizaciones; `localizacion-de-fugas` menciona los 5 instrumentos y enlaza a `/instrumentos/camara-de-arquetas/`; cada uno ≥ 3 FAQ.
- [ ] **Step 2:** `pnpm test` → FAIL.
- [ ] **Step 3:** Implementar capa, redactar los 5 textos completos y definitivos (≥ 400 palabras cada uno; títulos `<Nombre> en la Costa Tropical`), páginas con migas Inicio › Servicios › <Nombre>, JSON-LD `serviceLd` + `breadcrumbLd` + `faqLd`, enlaces a las zonas y `CierreWhatsApp`. Índice `/servicios/`: H1 «Servicios de fontanería», localización de fugas en cabeza.
- [ ] **Step 4:** `pnpm test && pnpm build` → PASS.
- [ ] **Step 5:** Commit `feat: páginas de servicios`.

---

### Task 9: Feature `instrumentos` («Cómo localizamos»)

**Files:**
- Create: misma estructura bajo `src/features/instrumentos/`, `src/content/instrumentos/{gas-trazador,geofono,termografia,camara-de-arquetas,medidor-de-humedad}.md`, `src/pages/instrumentos/index.astro`, `src/pages/instrumentos/[instrumento].astro`, `src/features/instrumentos/instrumentos-contenido.test.ts`
- Modify: `src/content.config.ts`

**Interfaces:**
- Produces: frontmatter `{ slug: InstrumentoSlug; nombre; titulo; descripcion; entradilla; paraQue: string; cuandoSeUsa: string[] (≥ 2); foto?: string (fichero en src/assets/fotos); faq (≥ 3); orden }`; `InstrumentoQueries`; `getInstrumentosModule()`.

- [ ] **Step 1: Failing test**: 5 slugs; `camara-de-arquetas` menciona el localizador inalámbrico; los 5 tienen `foto` y el fichero existe en `src/assets/fotos/`.
- [ ] **Step 2:** `pnpm test` → FAIL.
- [ ] **Step 3:** Generar con el skill `imagegen-codex` las fotos que faltan: `gas-trazador.jpg` (técnico con detector de gas trazador sobre un suelo de baldosa hidráulica, botella de mezcla de hidrógeno-nitrógeno al lado) y `medidor-de-humedad.jpg` (medidor de humedad de contacto apoyado en una pared con mancha de humedad y salitre). Estilo: fotografía real, luz natural, mismo registro que las fotos propias de `archivo-sabis/imagenes/2024/01/`; sin logos de marcas, sin texto, sin caras reconocibles. Añadirlas a `src/assets/README.md` con origen «generada».
- [ ] **Step 4:** Implementar y redactar (frases base del lienzo: geófono «Escuchamos el agua que se escapa.», termografía «Localizamos la tubería por temperatura.», cámara de arquetas «Recorremos el saneamiento y marcamos el punto con un localizador inalámbrico.», gas trazador «Para tuberías de presión, también enterradas.», medidor de humedad «Medimos hasta dónde llega la humedad.»). Índice `/instrumentos/`: H1 «Cómo localizamos la fuga antes de abrir». Migas Inicio › Cómo localizamos › <Nombre>. Textos completos y definitivos (≥ 300 palabras por instrumento: qué es, cómo funciona, en qué averías se usa, qué evita romper, FAQ).
- [ ] **Step 5:** `pnpm test && pnpm build` → PASS.
- [ ] **Step 6:** Commit `feat: páginas de instrumentos`.

---

### Task 10: Home

**Files:**
- Modify: `src/pages/index.astro` (conservar la rama `UNDER_CONSTRUCTION` de la Task 2)
- Create: `src/features/home/presentation/{hero,sintomas,comunidades,proceso,tecnicas,quienes-somos,servicios-lista,zonas}.astro`

**Interfaces:**
- Consumes: módulos de zonas, servicios e instrumentos; `organizationLd`, `plumberLd` (ambas sedes); piezas Task 5.

- [ ] **Step 1:** Maquetar la home siguiendo «B · Muestrario original» sección a sección y con su copy: hero («Levantamos / lo mínimo. / No todo el suelo.», sub «Tu fontanero en la Costa Tropical. Damos servicio en Motril, Salobreña, Almuñécar, La Herradura, Castell de Ferro y la Alpujarra. ¿Estás en otra zona? Escríbenos por WhatsApp.», botones «Escríbenos por WhatsApp» y «Cómo trabajamos →»); síntomas («¿Qué te está pasando?», los 7 síntomas del lienzo); comunidades («¿Llevas una comunidad o un negocio?» → `/comunidades-y-empresas/`); proceso (4 pasos); técnicas («Cinco formas de encontrar la fuga antes de abrir»); quiénes somos + 20 años + mensaje «¿Tienes un problema? Escríbenos y te lo solucionamos»; servicios; zonas (mapa de Task 7); `CierreWhatsApp`. Título: `Fontanero en Motril y la Costa Tropical · Localización de fugas | Sabis Home`.
- [ ] **Step 2:** JSON-LD: `organizationLd` + `plumberLd` de ambas sedes.
- [ ] **Step 3:** `pnpm build` y revisar en navegador a 375, 768 y 1440 px que la retícula se apila sin scroll horizontal.
- [ ] **Step 4:** Commit `feat: home`.

---

### Task 11: Nosotros, Comunidades y empresas, Contacto y 404

**Files:**
- Create: `src/pages/nosotros.astro`, `src/pages/comunidades-y-empresas.astro`, `src/pages/contacto.astro`, `src/pages/404.astro`

- [ ] **Step 1:** `/nosotros/`: H1 «Somos de aquí y trabajamos aquí», 20 años, forma de trabajar (localizar antes de abrir), las dos sedes. Sin cifras inventadas.
- [ ] **Step 2:** `/comunidades-y-empresas/`: H1 «Fontanería para comunidades, administradores de fincas y empresas», redes comunitarias de presión y saneamiento, arquetas sin localizar, cámara de arquetas, mantenimiento, La Herradura destacada; FAQ ≥ 3 con `faqLd`; `serviceLd`.
- [ ] **Step 3:** `/contacto/`: H1 «Contacto», «Solo por WhatsApp», qué contar (localidad, tipo de inmueble, síntomas, fotos), botón grande, las dos bases (Motril y Almuñécar) con las zonas que atiende cada una y enlace a su perfil de Google, sin dirección postal (no son locales visitables). Sin teléfono visible ni correo.
- [ ] **Step 4:** `404.astro`: «Esta página no existe», enlaces a inicio, servicios, zonas y WhatsApp.
- [ ] **Step 5:** `pnpm build` → PASS. Commit `feat: nosotros, comunidades, contacto y 404`.

---

### Task 12: Páginas legales

**Files:**
- Create: `src/pages/aviso-legal.astro`, `src/pages/politica-de-privacidad.astro`, `src/pages/politica-de-cookies.astro`, `src/components/ui/texto-legal.astro`

- [ ] **Step 1:** Aviso legal (LSSI art. 10): titular `Sabis Mantenimiento y Reparaciones, S.L.`, NIF, domicilio social, correo, datos registrales, actividad; propiedad intelectual; responsabilidad; legislación. Todo leído de `business`.
- [ ] **Step 2:** Privacidad (RGPD/LOPDGDD): responsable (mismos datos), datos tratados vía WhatsApp (nombre, teléfono, localidad, fotos), finalidad (atender la consulta y prestar el servicio), base jurídica (consentimiento y medidas precontractuales), conservación, destinatarios (WhatsApp/Meta como encargado, transferencia internacional), derechos y reclamación ante la AEPD.
- [ ] **Step 3:** Cookies: la web no usa cookies propias ni de terceros (sin analítica, fuentes autoalojadas, sin mapas incrustados); qué pasa al pulsar el enlace de WhatsApp.
- [ ] **Step 4:** Las tres son indexables, fuera del menú principal, enlazadas solo desde el pie. `pnpm build` → PASS. Commit `feat: páginas legales`.

---

### Task 13: `sitemap.xml`, `robots.txt` y `llms.txt`

**Files:**
- Create: `src/pages/sitemap.xml.ts`, `src/pages/robots.txt.ts`, `src/pages/llms.txt.ts`, `src/shared/infrastructure/seo/rutas.ts`, `src/shared/infrastructure/seo/rutas.test.ts`, `src/shared/infrastructure/seo/llms.ts`, `src/shared/infrastructure/seo/llms.test.ts`

**Interfaces:**
- Produces: `rutasPublicas(zonas: ZonaResumenDTO[], servicios: ServicioResumenDTO[], instrumentos: InstrumentoResumenDTO[]): string[]` (paths sin barra final salvo `/`, sin 404); `buildLlmsTxt(b: Business, secciones: { titulo: string; enlaces: { nombre: string; url: string; descripcion: string }[] }[]): string`.

- [ ] **Step 1: Failing tests**: `rutasPublicas` devuelve 26 rutas (home, nosotros, comunidades, contacto, 3 legales, zonas + 6, servicios + 5, instrumentos + 5) y contiene `/fontanero-la-herradura/`; `buildLlmsTxt` empieza por `# Sabis Home`, incluye una línea `> ` de resumen, las dos bases (Motril y Almuñécar) con sus zonas, sin dirección postal, `https://wa.me/34744475415` y una sección por bloque con enlaces absolutos; no contiene `mapfre`.
- [ ] **Step 2:** `pnpm test` → FAIL.
- [ ] **Step 3:** Implementar. `robots.txt`: `Allow: /` + `Sitemap: https://sabis.pro/sitemap.xml` (la Task 2 lo sobrescribe en modo construcción).
- [ ] **Step 4:** `pnpm test && pnpm build && pnpm test:uc` → PASS (con el modo construcción, `sitemap.xml` y `llms.txt` desaparecen).
- [ ] **Step 5:** Commit `feat: sitemap, robots y llms.txt`.

---

### Task 14: Comprobaciones finales, contenido prohibido y documentación

**Files:**
- Create: `src/contenido-prohibido.test.ts`, `scripts/check-dist.mjs`, `AGENTS.md`, `docs/architecture.md`
- Modify: `docs/datos-a-confirmar.md`, `package.json` (script `verify`)

- [ ] **Step 1: Failing test** `contenido-prohibido.test.ts`: recorre `src/content/**/*.md` y `src/pages/**/*.astro`, normaliza (minúsculas, sin tildes) y falla si encuentra alguna palabra de la lista prohibida de Global Constraints o el texto `llamar`/`llamanos`. Probarlo añadiendo temporalmente «atendemos urgencias» a `motril.md` → FAIL; quitarlo → PASS.
- [ ] **Step 2:** `scripts/check-dist.mjs`: tras `astro build`, para cada `.html` de `dist/`: exactamente un `<h1>`, `<html lang="es">`, `<link rel="canonical">` absoluto sin barra final (la portada es `/`), `<title>` y `meta description` no vacíos y únicos, todas las `<img>` con atributo `alt`, ningún término prohibido, y todos los enlaces internos apuntan a ficheros existentes. Exit 1 si falla.
- [ ] **Step 3:** Script `verify` = `astro check && eslint . && vitest run && astro build && node scripts/check-dist.mjs && pnpm test:uc`. `pnpm verify` → todo PASS.
- [ ] **Step 4:** Revisión de accesibilidad con el skill `design:accessibility-review` sobre home, una zona, un servicio y contacto a 375 px y 1440 px (contraste, teclado, foco, objetivos táctiles). Corregir lo que salga.
- [ ] **Step 5:** `AGENTS.md` desde la plantilla del apéndice B de `ARCHITECTURE.astro.v2.md` (ruta en el spec) con las decisiones de spec §8, comandos (`pnpm verify`) y sección «Desviaciones» (topología D reducida; fuentes por API de Astro o `woff2`; modo construcción por integración de build). Copiar `ARCHITECTURE.astro.v2.md` a `docs/architecture.md`.
- [ ] **Step 6:** Completar `docs/datos-a-confirmar.md` con cualquier valor añadido durante la redacción.
- [ ] **Step 7:** Commit `chore: verificación final, AGENTS.md y documentación`.
