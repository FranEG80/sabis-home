# AGENTS.md — Astro (DDD + Hexagonal + Feature-first)

Arquitectura de referencia: `docs/architecture.md`.
Este archivo manda. Si algo se contradice, gana este archivo.
Antes de usar una API de Astro, consulta la documentación de la versión
instalada.

## Decisiones tomadas

| Decisión | Opción |
|---|---|
| Topología | D — Sin datos propios (content collections) |
| Adaptador | Ninguno (estático, `output: 'static'`) |
| Persistencia | Ninguna en Astro (—, transacciones interactivas: —) |
| Escrituras | Ninguna |
| Framework de islas | Ninguno (`<script>` mínimo para el menú) |
| Estilos | Tailwind (tokens del lienzo B como tema en `src/styles/global.css`: azul `#10537F` y rojo `#B82F1D` del logo, junta de 4 px como token `--spacing-junta` → `gap-junta`/`p-junta`; no se escribe `gap-2` ni `8px` para la junta) |
| Tenancy | No aplica (tenant: `—`) |
| Autenticación | Ninguna |
| Fronteras | `no-restricted-imports` + `eslint-plugin-astro` |
| Tests | Vitest |

Alcance: **reducido**. Solo lo necesario, sin perder la referencia DDD +
hexagonal; TDD donde hay reglas (spec §8).

Si alguna cambia, actualiza este archivo en el mismo commit.

## Comandos

```bash
pnpm lint      # eslint . — linter y fronteras
pnpm check     # astro check
pnpm test      # vitest run
pnpm build     # astro build
pnpm verify    # check, lint, modo en construcción, build, tests y scripts/check-dist.mjs
```

`pnpm verify` es la puerta antes de cada commit:
`astro check && eslint . && pnpm test:uc && astro build && vitest run && node scripts/check-dist.mjs`.
El modo en construcción va antes del build normal para que los tests que comparan con `dist/` y
`check-dist` vean la web completa, y para que `dist/` quede con ella al terminar.

- `scripts/check-dist.mjs` revisa el HTML de `dist/`: un `<h1>`, `lang="es"`,
  canónica absoluta sin barra final (salvo `/`), enlaces internos sin barra final, `<title>` y descripción únicos, `alt` en
  toda `<img>`, enlaces internos existentes (resueltos contra `dist/x.html`), sin `tel:`, `mailto:` solo en
  las páginas legales y sin términos prohibidos (también en `llms.txt`,
  `robots.txt` y `sitemap*.xml`). `check-under-construction.mjs` revisa
  además la portada del modo en construcción.
- `src/contenido-prohibido.test.ts` recorre el Markdown, las plantillas
  `.astro`, `business.ts` y `seo/llms.ts` con la lista de `src/shared/domain/contenido-prohibido.ts`.

## Qué va en cada capa

| Capa | Contiene | No contiene |
|---|---|---|
| `src/pages/` | Páginas y endpoints. Leen `locals.user`, piden el caso de uso al contenedor, pasan DTO | Consultas, `getCollection()`, `fetch`, reglas, permisos |
| `src/actions/index.ts`, `src/content.config.ts`, `src/middleware.ts` | Solo agregan o delegan | Lógica |
| `domain/` | Entidades con métodos, value objects, errores, constantes, puertos de repositorio | Astro, framework, ORM, Zod, wrapper de validación, I/O, `new Date()` |
| `application/` | Casos de uso (autorizan y orquestan), puertos, DTO, schemas, mappers | Astro, framework, ORM, `astro:env`, imports de `infrastructure/` |
| `infrastructure/` | Repositorios, consultas, APIs, colecciones, actions, contenedor, dobles en memoria | Reglas de negocio, componentes |
| `presentation/` (.astro) | Templates, organisms, molecules, atoms que reciben DTO | Llamadas al contenedor, entidades, casos de uso |
| `presentation/islands/` | Interactividad. `import type` de sus DTO, `astro:actions`, UI compartida | Dominio, casos de uso, schemas, infraestructura, `astro:env/server`, `astro:content`, `astro:db` |
| `shared/` | Lo transversal: auth, tenancy, errores base, validación, config, UI genérica | Conceptos de una feature concreta |

## Cómo decidir el camino

¿Puede rechazarse la operación aunque los datos tengan el formato
correcto?

- **No** → camino CRUD: caso de uso que autoriza y delega en un puerto
  de consultas/comandos que trabaja con DTO. Sin entidad.
- **Sí** → camino de dominio: caso de uso que autoriza, carga la
  entidad, llama al método que aplica la regla y guarda.

Las lecturas van siempre por el camino CRUD, salvo que apliquen una
regla de transformación de negocio, que va en el dominio.

## Estructura de una feature

Solo se crean las carpetas que tienen un fichero. Una carpeta vacía es
un error.

```text
src/features/<feature>/
├── domain/                    # solo si hay reglas de transformación
├── application/
│   ├── use-cases/             # solo si aplican una regla
│   ├── ports/
│   └── dto/
├── infrastructure/
│   ├── content/  o  http/
│   ├── in-memory/
│   └── di/
└── presentation/
```
Sin base de datos, sin ORM, sin `db/`.

Estructura real del proyecto:

```text
src/
├── pages/                    rutas finas: piden datos al contenedor y pasan DTO
├── content.config.ts         solo agrega colecciones
├── content/                  zonas/, servicios/, instrumentos/ (Markdown)
├── layouts/                  base-layout.astro (convención de Astro)
├── components/
│   ├── site/                 cabecera, pie, menú (con su <script>)
│   └── ui/                   primitivas: botón, celda, baldosa, migas, FAQ, WhatsApp…
├── features/
│   ├── zonas/                domain/ (constantes), application/, infrastructure/, presentation/
│   ├── servicios/            application/, infrastructure/, presentation/
│   ├── instrumentos/         application/, infrastructure/, presentation/
│   ├── home/                 application/ (DTO de la portada), presentation/
│   ├── institucional/        presentation/ (nosotros, comunidades, contacto, legales)
│   └── under-construction/   presentation/ (página «en construcción»)
├── shared/
│   ├── domain/               catálogo (slugs y nombres), contenido prohibido
│   ├── application/          validation/ (único wrapper de Zod), contact/ (WhatsApp), dto/
│   └── infrastructure/       config/business.ts, seo/ (JSON-LD, meta, llms.txt, rutas), build/
└── styles/global.css         Tailwind + tokens del lienzo
```

## Reglas

1. `domain/` no importa nada de fuera de `domain/`. Ni `astro:*`, ni
   framework, ni ORM, ni Zod, ni el wrapper de validación. Las fechas y
   los IDs llegan por parámetro.
2. Las entidades cambian de estado solo a través de sus métodos, que
   aplican las reglas. Una entidad sin comportamiento indica que la
   feature va por el camino CRUD y no necesita `domain/`.
3. `application/` no importa `infrastructure/` ni `presentation/`, ni
   `astro:*`, ni framework, ni ORM. Los casos de uso reciben los puertos
   por constructor y el `Actor` como primer argumento.
4. No existen casos de uso que solo reenvían. Todo caso de uso
   autoriza, orquesta o aplica reglas.
5. La implementación concreta se elige **solo** en
   `infrastructure/di/<feature>-container.ts`, con una función
   `get<Feature>Module(locals)` construida **por petición**. Nada de
   instancias de casos de uso o adaptadores a nivel de módulo.
6. **Solo páginas, actions y endpoints llaman al contenedor.** Templates,
   organisms y el resto de componentes reciben DTO por props.
7. Los componentes reciben DTO planos y serializables (fechas en ISO),
   nunca entidades. Los DTO no llevan campos privados: todo lo que llega
   a una isla acaba en el HTML.
8. Las islas solo importan `import type` de `application/dto/**`,
   `astro:actions` y `shared/presentation/ui/`. Nunca dominio, casos de
   uso, puertos, schemas, infraestructura, `astro:env/server`,
   `astro:content` ni `astro:db`.
9. Todo lo que pueda ser `.astro` es `.astro`. La isla es una hoja, y su
   directiva `client:*` se decide en quien la monta.
10. Una feature solo importa de `shared/` y del `application/` de otra
    feature. Si necesita datos de otra, define un puerto propio y lo
    implementa un adaptador que llama a la aplicación de la otra.
11. Forma de la entrada con schemas en `application/schemas/`, pasados
    como `input` de la action o validados con `validate()` en
    endpoints. Invariantes de negocio en value objects y entidades.
12. Los errores de negocio son `DomainError` con `code` estable
    (`feature.regla`). Ninguna capa interna conoce códigos HTTP ni
    `ActionError`: la traducción está en `runAction` y
    `shared/infrastructure/errors/`. Los errores esperados salen de la
    action como `ActionResult`, no como `ActionError`.
13. `getCollection()` y `getEntry()` solo en `infrastructure/content/`.
    El JSON de una API externa no sale de `infrastructure/http/`: se
    valida, se mapea y sus errores se traducen.
14. Imports entre capas con el alias `@/`. Relativos solo dentro de la
    misma capa.
15. `astro:env/server` solo se importa en
    `shared/infrastructure/config/env.ts`. La configuración ajustable no
    secreta va en `shared/infrastructure/config/app-config.ts`. Ni
    dominio ni aplicación importan ninguno de los dos: reciben los
    valores por constructor.
16. No se introducen buses, `commands/`/`queries/` con handlers, ni
    event sourcing. Para leer, puerto de consultas que devuelve DTO.
17. Ningún string ni número con significado suelto en el código. Las
    constantes de negocio (límites, estados, códigos de error, permisos)
    van en `features/<feature>/domain/<feature>.constants.ts`, declaradas
    `as const`, y los tipos se derivan de ellas. Nunca junto a las
    variables de entorno.
18. Todo fichero que solo contiene tipos o interfaces lleva el sufijo
    `.type.ts` y se importa con `import type`. Clases y funciones en
    `.ts`.
19. Zod se importa **solo** en `shared/application/validation/`. El resto
    usa `v`, `validate`, `Schema` e `Infer` del wrapper, también en
    colecciones y respuestas de APIs.

## Prerender

20. En una ruta prerenderizada el frontmatter y el middleware se
    ejecutan en build, sin petición real. Nada que dependa del usuario,
    la sesión o la hora actual vive en una ruta prerenderizada.
21. Llevan `export const prerender = false` las páginas que leen
    `locals.user` o datos por usuario, y las que tienen formularios HTML
    sin JavaScript hacia una action con `Astro.getActionResult()`. Una
    isla que llama a una action no obliga a desactivar el prerender.
22. Antes de prerenderizar una ruta, comprueba que su caso de uso puede
    ejecutarse en build: sin sesión, sin bindings de runtime y sin APIs
    que exijan token de usuario.

## Seguridad y tenancy

No aplica: sin autenticación, sin tenancy y sin escrituras.

## Consistencia

- Emails, webhooks y colas se lanzan después de confirmar, por un
  puerto.

## Entrada

- No hay escrituras propias. Un formulario que reenvía a un tercero es
  una action pública que valida y llama a un puerto.
- No hay framework de islas. La interactividad se resuelve con
  `<script>` en el `.astro` y formularios HTML hacia actions. No instales
  React, Preact, Svelte ni Vue sin plantearlo antes.

## Componentes: buscar antes de crear

1. Busca en `src/shared/presentation/ui/`. Si sirve, úsalo.
2. Si le falta algo, amplíalo con una prop o variante. No crees uno
   parecido.
3. Busca en `src/features/<feature>/presentation/`.
4. Solo si no existe, créalo: genérico → `shared/presentation/ui/`;
   con conceptos del dominio → `features/<feature>/presentation/`,
   nombrado por lo que es, no por cómo se ve.

Nunca escribas `<button>`, `<input>`, `<select>`, `<textarea>` o
`<dialog>` con estilos propios fuera de `shared/presentation/ui/`,
tampoco en una isla. Si una isla necesita una primitiva, su versión del
framework de islas vive junto a la `.astro` en `shared/presentation/ui/`
con las mismas clases. Nunca crees `Button2`, `NewButton` o
`CustomButton`. Un componente que aparece en una tercera feature se sube
a `shared/`.

(En este proyecto `shared/presentation/ui/` es `src/components/ui/` y la
UI del sitio es `src/components/site/`; ver «Desviaciones».)

## Tests

- Toda regla de dominio tiene un test unitario puro.
- Todo caso de uso tiene al menos el test de **acceso denegado** (si hay
  usuarios). Los que aplican reglas prueban además el camino feliz y
  cada rechazo.
- Los dobles en memoria viven en `infrastructure/in-memory/` y
  `shared/testing/`. El código de producción no los importa.
- Cada repositorio real tiene un test de contrato compartido con su
  doble.
- Los adaptadores de APIs se prueban con `fetch` simulado o respuestas
  grabadas.
- Los componentes `.astro`, si se prueban, con la Container API y DTO de
  ejemplo.

## Antes de terminar una tarea

- [ ] `pnpm lint` sin errores de fronteras.
- [ ] `pnpm check` sin errores.
- [ ] `pnpm test` en verde.
- [ ] `pnpm build` pasa (incluidas las rutas prerenderizadas).
- [ ] `pnpm verify` en verde (incluye `check-dist` y el modo en construcción).
- [ ] Ninguna carpeta vacía, ningún caso de uso que solo reenvía.
- [ ] Ninguna isla importa dominio, casos de uso ni infraestructura; ningún organism o template llama al contenedor.
- [ ] Ningún literal con significado suelto: constantes en `*.constants.ts`, datos del negocio en `business.ts`.
- [ ] Ficheros solo de tipos con sufijo `.type.ts`; ningún import de Zod fuera del wrapper.
- [ ] Ningún componente duplicado de `src/components/ui/`.

## Desviaciones

1. **Topología D reducida.** Sin casos de uso ni `in-memory/`: las
   lecturas son CRUD puras (puerto `*Queries` → DTO) sobre content
   collections. Los contenedores `infrastructure/di/<feature>-container.ts`
   exponen `get<Feature>Module()` **sin `locals`** y devuelven un adaptador
   de módulo: el sitio es estático, no hay petición ni usuario (regla 5
   adaptada). No hay `Actor`, `AccessPolicy`, `DomainError` ni
   `runAction` (reglas 3, 11 y 12 sin objeto). `home/` e `institucional/`
   no tienen infraestructura propia: sus páginas componen DTO de las otras
   features y de `business.ts`.
2. **Layouts y componentes en la convención de Astro** (decisión del
   usuario): `src/layouts/` y `src/components/{site,ui}/` en lugar de
   `src/shared/presentation/`. ESLint les aplica las reglas de
   presentación compartida: no conocen features y de `shared/infrastructure/`
   solo leen `config/`. Las features siguen siendo feature-first en
   `src/features/<feature>/`.
3. **Configuración.** No hay `env.ts` ni `app-config.ts`: los datos del
   negocio (nombre, WhatsApp, sedes, datos legales) viven en un único
   módulo tipado `src/shared/infrastructure/config/business.ts`, y la única
   variable de entorno (`UNDER_CONSTRUCTION`) se lee en `astro.config.mjs`
   en build.
4. **Fuentes por la API de fuentes de Astro** (`fonts` en
   `astro.config.mjs`, proveedor Google, Archivo variable y Figtree), en
   lugar de `woff2` locales.
5. **Modo «en construcción» por integración de build**
   (`src/shared/infrastructure/build/under-construction-integration.ts`):
   con `UNDER_CONSTRUCTION=true` elimina del `dist/` todo salvo `/` y la 404
   y escribe `robots.txt` con `Disallow: /`. Se comprueba con `pnpm test:uc`.
6. **Bases sin dirección pública.** Las sedes de Motril y Almuñécar no son
   locales visitables: ni el texto ni el JSON-LD publican calle ni
   coordenadas (solo localidad y código postal). El domicilio social solo
   aparece en las páginas legales, leído de `business.domicilioSocial`. El
   test de contenido prohibido y `check-dist` vetan direcciones de calle.
7. **Tests y fronteras.** Los `*.test.ts` cumplen las fronteras de su capa;
   solo quedan exentos de la prohibición de Zod. En la presentación de las
   features se prohíbe cualquier import relativo que salga de la carpeta
   (`../`).
8. **Contenido prohibido como dominio compartido.** La lista vive en
   `src/shared/domain/contenido-prohibido.ts` (TypeScript puro sin imports)
   para que la usen tanto Vitest como `scripts/check-dist.mjs` (Node la
   carga con su soporte nativo de tipos).
9. **URLs sin barra final** (decisión del cliente, spec §4):
   `trailingSlash: 'never'` y `build.format: 'file'`. La salida es
   `dist/fontanero-motril.html`, `dist/servicios/localizacion-de-fugas.html`,
   `dist/index.html` y `dist/404.html`; canonical, sitemap, `llms.txt`,
   JSON-LD y enlaces internos van sin barra (`/fontanero-motril`); la
   portada es `/`. `check-dist` lo exige. **Despliegue:** el hosting debe
   servir `/x` desde `x.html` (Netlify, Cloudflare Pages y Vercel lo hacen
   por defecto). En Apache hay un caso especial: `/servicios` es a la vez
   `servicios.html` y el directorio `servicios/`, así que mod_dir
   redirigiría `/servicios` a `/servicios/`. Hace falta `DirectorySlash Off`
   y este `.htaccess` (el orden importa: primero la 301 de `/x/` a `/x`,
   después la reescritura a `.html`; la reescritura no lleva `!-d`
   precisamente porque `/servicios` también es un directorio, y se
   condiciona a que exista el fichero `.html`):

   ```apache
   Options -MultiViews
   DirectorySlash Off
   RewriteEngine On

   # 1. /x/ -> /x (301), salvo la portada
   RewriteRule ^(.+)/$ /$1 [R=301,L]

   # 2. /x -> x.html, si existe ese fichero (también cuando /x es un directorio)
   RewriteCond %{REQUEST_FILENAME}.html -f
   RewriteRule ^(.+)$ $1.html [L]
   ```

   Con `DirectorySlash Off`, una petición a `/servicios/` no sirve el
   directorio: la regla 1 la manda a `/servicios`, que la regla 2 resuelve
   a `servicios.html`. Comprobar tras desplegar `/servicios`, `/servicios/`
   y `/servicios/reparaciones`.
