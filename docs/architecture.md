<!-- DOCUMENTO DE ARRANQUE v2 — adjuntar al agente al iniciar el proyecto -->

# Arquitectura Astro — DDD + Hexagonal + Feature-first (v2)

Plantilla de arquitectura para sitios y aplicaciones construidos con
Astro: desde un sitio de contenido que consume APIs externas hasta un
SaaS con base de datos propia. Sirve para dos cosas:

1. **Arranque**: el agente la lee, cierra las decisiones con el usuario,
   genera `AGENTS.md` y crea la primera feature completa.
2. **Referencia**: después vive en `docs/architecture.md` y se consulta
   cuando haya dudas sobre dónde va algo.

Cambios respecto a la v1:

- Nueva decisión 0: **quién es dueño de los datos**. El dominio vive con
  el dueño de los datos, no por defecto en Astro. Se añade la topología
  "sin datos propios" (APIs externas y content collections).
- Dos caminos explícitos: **CRUD** (sin entidad) y **dominio** (con
  reglas). Se acabaron los casos de uso que solo reenvían.
- **Autenticación, autorización y multi-tenant** como parte de la
  arquitectura: el middleware resuelve la identidad, pero no es la
  barrera; actions y endpoints son públicos y comprueban `locals.user`.
- Puertos de aplicación, puerto de consultas, `UnitOfWork` genérico,
  reloj, y escrituras condicionales cuando el motor no tiene
  transacciones interactivas (D1).
- **Contenedor por petición**, no singletons de módulo: los bindings de
  Cloudflare y el actor son de cada petición.
- **Solo páginas, actions y endpoints llaman al contenedor.** Organisms y
  templates reciben DTO.
- Las islas pueden importar los **tipos de sus DTO**
  (`application/dto/**`).
- Precisiones sobre prerender: el middleware **sí se ejecuta en build**
  en rutas prerenderizadas, sin petición real; y qué exige de verdad
  `prerender = false`.
- Convenciones nuevas: ficheros `.type.ts`, constantes de negocio en
  `<feature>.constants.ts`, wrapper de validación como único import de
  Zod.
- Lint corregido: bloques por capa sin solaparse, Zod prohibido en el
  dominio, patrón de `entrypoints` que sí casa con `src/middleware.ts` y
  `src/content.config.ts`.
- Tests de **reglas**, no de cableado. Todo caso de uso prueba su
  autorización.
- El primer slice es una **escritura con una invariante real** (o una
  lectura con una regla de transformación si no hay datos propios).
- El protocolo **se detiene y pregunta** cuando la realidad no encaja.

---

## Protocolo de arranque

Ejecuta los pasos **en orden**. No crees código hasta completar el
paso 4. Los pasos 5, 6 y 7 son obligatorios.

### 1. Lee el documento entero

Incluidos los apéndices. Consulta también la documentación de la
versión de Astro instalada antes de escribir código: las APIs cambian
entre versiones mayores (modo `hybrid` eliminado en Astro 5, ubicación de
`content.config.ts`, módulo del que se importa Zod, forma de acceder a
los bindings de Cloudflare). Cuando este documento dice "comprueba en la
versión instalada", hazlo antes de copiar el ejemplo.

### 2. Inspecciona el repositorio

Para cada entrada de "Decisiones que hay que cerrar", busca evidencia en
los sitios indicados.

- **Evidencia clara**: la decisión está tomada. No la cambies aunque
  prefieras otra.
- **Sin evidencia o repositorio vacío**: queda pendiente.
- **Evidencia contradictoria o que no encaja en ninguna opción** (por
  ejemplo, los datos están detrás de un servicio que no aparece en las
  opciones, o hay escrituras en `pages/api/` y en actions con lógica
  distinta): **detente**. Describe lo que has encontrado y pregunta. No
  inventes un patrón nuevo para encajarlo.

### 3. Pregunta lo pendiente en un único mensaje

Para cada decisión pendiente: opciones, tu recomendación y una línea con
su implicación. No elijas por el usuario ni asumas tu recomendación.

Pregunta además:

- **La primera feature**: nombre y qué hace.
  - Topologías A, B o C: **una escritura con al menos una regla de
    negocio** (algo que pueda rechazarse aunque los datos tengan el
    formato correcto) y una lectura. Si el usuario no lo sabe, propón el
    ejemplo `projects` de este documento ("un proyecto archivado no se
    puede renombrar") y dilo.
  - Topología D (sin datos propios): **una lectura con una regla de
    transformación** (algo que decide qué se muestra o cómo, más allá de
    copiar campos). Si el usuario no lo sabe, propón el ejemplo `events`
    de la Parte 5 ("un evento cuya fecha ya ha pasado no aparece como
    próximo") y dilo.
- **El nombre del tenant** si el proyecto es multi-tenant (`workspace`,
  `organization`, `team`, `account`…).

### 4. Genera `AGENTS.md`

Usa la plantilla del apéndice B:

- Sustituye cada `{{MARCADOR}}`.
- Conserva o borra enteros los bloques `[SOLO SI …]` según las
  decisiones, y borra las marcas.
- No reescribas, resumas ni reordenes las reglas.
- Si has tenido que adaptar algo porque el repositorio o la versión
  instalada lo exigían, anótalo en la sección "Desviaciones" de
  `AGENTS.md` con el motivo. Es la única sección que redactas tú.

### 5. Crea la primera feature como vertical slice

**No crees carpetas vacías ni ficheros con `TODO`.** Crear la estructura
significa crear una feature real que compile, funcione y sirva de
plantilla para las siguientes. El árbol grande de este documento es el
destino posible, no el punto de partida.

El contenido del slice depende de la topología (decisión 0). Ver la
Parte 7.

### 6. Configura la verificación de fronteras

Deja el linter funcionando con las reglas del apéndice A (incluido
`eslint-plugin-astro` para que los `.astro` se analicen) y el comando
anotado en `AGENTS.md`. **Comprueba que falla**: añade temporalmente un
import prohibido en una isla (por ejemplo, un caso de uso) y otro en el
dominio (por ejemplo, el wrapper de validación o `zod`), verifica que
`lint` rechaza los dos y quítalos.

### 7. Verifica

El proyecto debe pasar `astro check`, el linter y los tests, **hacer
build** (`astro build`) y arrancar. El build importa especialmente en
Astro: es donde se ejecutan las rutas prerenderizadas y donde falla una
isla que arrastra código de servidor. Si algo no aplica al stack, dilo
en vez de forzarlo.

### 8. Cierra

- Mueve este documento a `docs/architecture.md` (es el nombre que
  referencia la plantilla de `AGENTS.md`).
- Resume al usuario las decisiones, los ficheros creados y las
  desviaciones.

---

## Mantenimiento posterior

Si el proyecto cambia una decisión (se añaden endpoints públicos, se
separa el backend, se cambia de adaptador o de ORM), actualiza
`AGENTS.md` en el mismo cambio. Un `AGENTS.md` que describe una
arquitectura que ya no es la del código es peor que no tenerlo.

---

## Decisiones que hay que cerrar

### 0. Topología: quién es dueño de los datos

Es la decisión que determina todo lo demás. **Regla fija: el dominio
vive con el dueño de los datos.** Si las reglas de negocio están en un
sitio y los datos en otro, las reglas acaban duplicadas o escritas en
SQL dentro de un servicio sin capas.

Dónde mirar: cliente de base de datos en `src/` (`drizzle`, `prisma`,
`astro:db`, bindings de D1 en `wrangler.*`), carpetas `worker/`, `api/`,
`backend/` hermanas de `src/`, llamadas `fetch` a un backend propio,
SDKs de BaaS (`@supabase/*`, `firebase`), `src/content.config.ts` y
clientes de APIs de terceros.

- **A. Astro es el dueño** (recomendada para un equipo pequeño o una
  sola persona con datos propios) — Astro accede a la base de datos.
  Monolito modular: dominio, aplicación e infraestructura dentro de
  `src/features/`. Un despliegue. Requiere adaptador (SSR).
- **B. Backend propio separado** — otro servicio (Laravel, Symfony,
  FastAPI, un Worker…) es dueño de la base de datos y de las reglas.
  Astro es interfaz y BFF: sus features **no tienen `domain/`**, solo
  puertos de gateway y adaptadores HTTP. El backend sigue su propio
  documento de arquitectura. Justificada si hay varios clientes, equipos
  separados o un backend existente.
- **C. BaaS con seguridad en la base de datos** (Supabase, Firebase) —
  Astro accede con el SDK usando la sesión del usuario. Se trata como A,
  con los repositorios implementados sobre el SDK, y con una regla
  añadida: las políticas de seguridad de la base de datos (RLS) son
  obligatorias.
- **D. Sin datos propios** — el sitio vive de APIs externas y content
  collections. No hay base de datos ni escrituras propias (como mucho,
  formularios que reenvían a un tercero). Las features tienen
  `domain/` solo si hay reglas de transformación; los repositorios son
  adaptadores de lectura sobre HTTP o contenido. Suele ser compatible
  con salida estática.

### 1. Adaptador de despliegue

Dónde mirar: `adapter` y `output` en `astro.config.mjs`, `package.json`
(`@astrojs/node`, `@astrojs/vercel`, `@astrojs/netlify`,
`@astrojs/cloudflare`), `wrangler.*`.

- **A. Node** — sin restricciones de runtime.
- **B. Vercel / Netlify** — funciones serverless.
- **C. Cloudflare** — sin APIs de Node completas. Condiciona el ORM y el
  cliente HTTP, y los bindings (D1, KV, R2) llegan **por petición**.
- **D. Ninguno, estático puro** — no hay actions, endpoints dinámicos ni
  middleware en ejecución: todo se resuelve en build. Solo compatible
  con la topología D.

Decídelo junto con la topología: condiciona persistencia y escrituras.

### 2. Persistencia

Dónde mirar: `db/`, `prisma/`, `drizzle.config.ts`, `astro:db` en
`astro.config.mjs`, `package.json`.

- **A. Drizzle** — buena compatibilidad con runtimes sin Node y con D1.
- **B. Prisma**
- **C. Astro DB**
- **D. Ninguna en Astro** (automática si la topología es B o D)

Anota también el motor (Postgres, MySQL, SQLite/D1/libSQL…) y si soporta
**transacciones interactivas**. D1 no las tiene. Cambia cómo se protegen
las invariantes que dependen de otros datos (ver "Consistencia y
transacciones").

### 3. Escrituras

Dónde mirar: `src/actions/index.ts`, `src/pages/api/`.

- **A. Astro Actions** (recomendada) — tipado extremo a extremo, sin capa
  HTTP propia. Necesitan adaptador.
- **B. Endpoints en `src/pages/api/`** — si hay consumidores externos
  además del propio sitio.
- **C. Ambas** — actions para el sitio, endpoints para terceros.
- **D. Ninguna** (topología D sin formularios propios).

Independientemente de la opción, se permiten siempre endpoints para
**webhooks, cron, callbacks de auth y consumidores de colas**. Son
adaptadores de entrada y siguen las mismas reglas.

### 4. Framework para las islas

Dónde mirar: `integrations` en `astro.config.mjs`, `package.json`.

- **A. Ninguno** — `<script>` en los `.astro` y formularios HTML que
  envían a actions. Cero JavaScript de framework.
- **B. Preact** — ligero, suficiente para unas pocas islas.
- **C. React / Svelte / Vue** — si el equipo ya lo usa o hay islas
  complejas.

### 5. Estilos

Dónde mirar: `package.json`, `astro.config.mjs`, `src/styles/`.

- **A. CSS con ámbito + `global.css`** — sin dependencias; Astro ya aísla
  el CSS por componente.
- **B. Tailwind** — razonable si el equipo ya lo usa.

No se mezclan a medias.

### 6. Tenancy

Dónde mirar: tablas `workspaces`, `organizations`, `teams`,
`memberships`; segmentos de ruta como `[workspaceId]`.

- **A. Multi-tenant** (recomendada para SaaS) — los datos pertenecen a
  un tenant y un usuario puede pertenecer a varios con roles.
- **B. Single-tenant** — los datos pertenecen al usuario o a una única
  organización.
- **C. No aplica** — sin usuarios ni datos privados (habitual en la
  topología D).

### 7. Autenticación

Dónde mirar: `package.json` (Better Auth, Auth.js vía su integración de
Astro, Clerk, `@supabase/ssr`, sesiones propias), `src/middleware.ts`,
rutas de auth. Los nombres exactos de los paquetes: comprueba en la
versión instalada.

- **A. Better Auth** · **B. Auth.js** · **C. Clerk** · **D. Supabase
  Auth** · **E. Sesiones propias** · **F. Otro** (pregunta cuál) · **G.
  Ninguna** (sin usuarios).

La librería solo cambia el adaptador. La arquitectura de auth es la
misma en todos los casos.

### 8. Verificación de fronteras

Dónde mirar: `eslint.config.mjs`.

- **A. `no-restricted-imports`** (recomendada al empezar) — sin
  dependencias nuevas salvo `eslint-plugin-astro`. Protege las capas y
  las islas.
- **B. `eslint-plugin-boundaries`** — añade el aislamiento entre
  features. Justificada desde unas cinco features o tres personas.

### 9. Tests

Dónde mirar: `package.json`, `vitest.config.*`.

- **A. Vitest** (recomendada) — se integra con la configuración de Vite
  de Astro (`getViteConfig`), necesaria para probar actions y
  componentes con la Container API.
- **B. `node:test` con `tsx`** — suficiente para dominio y aplicación,
  que no importan `astro:*`. No sirve para componentes.

---

# Parte 1 — Conceptos

## Qué problema resuelve cada pieza

| Pieza | Para qué sirve | Qué evita |
|---|---|---|
| Feature-first | Agrupar por funcionalidad de negocio | Tres carpetas globales con cientos de ficheros mezclados |
| Domain | Reglas que son ciertas siempre, se llegue por donde se llegue | Reglas repartidas entre frontmatter, actions, islas y SQL |
| Application | Orquestar un caso de uso: quién puede, qué se carga, qué se guarda | Lógica de negocio en páginas y actions |
| Infrastructure | Hablar con el mundo: base de datos, APIs, contenido, auth, Astro | Que cambiar de ORM, proveedor o adaptador obligue a tocar reglas |
| Presentation | Pintar DTO y recoger intenciones del usuario | Componentes que consultan la base de datos o llaman a APIs |
| Islas | La única interactividad que llega al navegador | Mandar código de servidor o secretos al bundle del cliente |
| Puertos | Contratos que la aplicación necesita, definidos desde dentro | Dependencias del núcleo hacia librerías concretas |
| DTO | Datos planos y serializables que cruzan hacia fuera | Filtrar entidades o campos privados al HTML o a las props de una isla |

## Dos caminos: CRUD y dominio

No todo merece entidades. Antes de escribir una operación, responde:

> **¿Hay alguna regla que pueda rechazar esta operación aunque los datos
> tengan el formato correcto?**
> (estado que no lo permite, límite, permiso, conflicto con otros datos)

- **No** → **camino CRUD**. Caso de uso que autoriza y delega en un
  puerto de consultas o de comandos que devuelve o recibe DTO. Sin
  entidad, sin mapper de dominio.
- **Sí** → **camino de dominio**. Caso de uso que autoriza, carga la
  entidad por su repositorio, llama a un **método de la entidad** que
  aplica la regla y guarda.

```text
CRUD:     Página/Action/Endpoint → UseCase (autoriza) → Queries/Commands port → adapter → DB/API/contenido
Dominio:  Action/Endpoint        → UseCase (autoriza) → Repository → Entity.metodo() → Repository.save → DB
```

Las lecturas van **siempre** por el camino CRUD (puerto de consultas).
Hidratar entidades para pintar un listado es caro y no protege nada.

Excepción de la topología D: una lectura con **regla de
transformación** ("los eventos pasados no son próximos") aplica esa
regla en el dominio (método de la entidad o servicio de dominio con la
fecha por parámetro), porque es conocimiento de negocio aunque no haya
escritura.

Una feature puede tener los dos caminos a la vez. Empieza por CRUD y
promueve una operación a dominio cuando aparezca la primera regla.

Lo que no se hace nunca: un caso de uso que solo llama a otro objeto con
los mismos argumentos. Si un caso de uso no autoriza, no orquesta y no
aplica reglas, sobra. (En la topología D sin usuarios no hay nada que
autorizar: una lectura sin regla la hace la página contra el puerto de
consultas del contenedor, sin caso de uso.)

## Dónde va cada regla

| Tipo de regla | Ejemplo | Dónde |
|---|---|---|
| Forma del dato | "`name` es un string obligatorio" | Schema en `application/schemas/`, construido con el wrapper de validación |
| Forma de datos externos | "la API devuelve `starts_at` como ISO" | Schema en `infrastructure/http/` o en la colección, también con el wrapper |
| Invariante de un valor | "el nombre tiene entre 1 y 80 caracteres" | Value object en `domain/value-objects/` |
| Invariante de una entidad | "un proyecto archivado no se puede renombrar" | Método de la entidad |
| Regla entre entidades del mismo agregado | "un pedido no admite líneas si está pagado" | Raíz del agregado |
| Regla que depende de otros datos | "máximo 3 proyectos en el plan gratuito" | Caso de uso + repositorio, protegido con transacción o escritura condicional |
| Unicidad | "el slug es único por workspace" | Restricción `UNIQUE` en la base de datos + traducción del error a error de dominio |
| Permiso | "solo admin puede archivar" | Caso de uso, vía `AccessPolicy` |
| Regla de transformación en lectura | "un evento pasado no es próximo" | Método de la entidad o servicio de dominio, con la fecha por parámetro |
| Regla que implica a otra feature | "al crear un workspace, crear su suscripción" | Caso de uso que llama a la aplicación de la otra feature, o evento |
| Presentación | "mostrar el botón solo a admins" | Presentación, **además** del permiso en el caso de uso, nunca en su lugar |

---

# Parte 2 — Estructura

## Árbol de referencia

Es el destino posible. Las carpetas solo se crean cuando tienen un
fichero dentro. Ejemplo con la feature `projects`, el tenant `workspace`
y Drizzle sobre D1.

```text
src/
├── pages/                                  # rutas: adaptadores de entrada finos
│   ├── index.astro
│   ├── sign-in.astro
│   ├── 404.astro
│   ├── w/[workspaceId]/projects/
│   │   ├── index.astro
│   │   └── [projectId].astro
│   └── api/                                # webhooks, cron, auth, REST si se eligió
│       └── webhooks/billing.ts
│
├── actions/index.ts                        # solo agrega las actions de cada feature
├── middleware.ts                           # resuelve locals.user; no es la barrera
├── content.config.ts                       # solo agrega las colecciones de cada feature
├── env.d.ts                                # tipado de App.Locals
│
├── features/
│   └── projects/
│       ├── domain/                         # reglas puras (camino de dominio)
│       │   ├── project.constants.ts        # límites, estados, códigos de error
│       │   ├── entities/
│       │   │   ├── project.ts
│       │   │   └── project.type.ts         # ProjectState, ProjectStatus
│       │   ├── value-objects/project-name.ts
│       │   ├── repositories/project-repository.type.ts   # puerto de escritura
│       │   ├── services/                   # reglas que cruzan varias entidades
│       │   ├── events/project-archived.ts  # opcional
│       │   └── errors/
│       │       ├── project-not-found-error.ts
│       │       └── project-archived-error.ts
│       │
│       ├── application/                    # casos de uso y contratos
│       │   ├── use-cases/
│       │   │   ├── rename-project.ts
│       │   │   ├── rename-project.test.ts
│       │   │   ├── list-projects.ts
│       │   │   └── list-projects.test.ts
│       │   ├── ports/
│       │   │   ├── project-queries.type.ts # puerto de lectura
│       │   │   └── projects-unit-of-work.type.ts   # solo si hace falta
│       │   ├── dto/
│       │   │   ├── project-dto.type.ts
│       │   │   ├── project-summary-dto.type.ts
│       │   │   └── rename-project-input.type.ts
│       │   ├── schemas/rename-project-schema.ts
│       │   └── mappers/project-dto-mapper.ts
│       │
│       ├── infrastructure/                 # adaptadores
│       │   ├── persistence/
│       │   │   ├── drizzle-project-repository.ts
│       │   │   ├── drizzle-project-queries.ts
│       │   │   ├── project-persistence-mapper.ts
│       │   │   └── project-repository.contract.ts   # tests compartidos
│       │   ├── in-memory/
│       │   │   ├── in-memory-project-repository.ts
│       │   │   └── in-memory-project-queries.ts
│       │   ├── http/                       # APIs externas o backend propio
│       │   │   ├── <proveedor>-api-client.ts        # transporte
│       │   │   └── api-<algo>-queries.ts            # adaptador
│       │   ├── content/                    # content collections
│       │   │   ├── collection.ts
│       │   │   └── content-<algo>-queries.ts
│       │   ├── actions/project-actions.ts  # Astro Actions de la feature
│       │   └── di/projects-container.ts
│       │
│       └── presentation/
│           ├── atoms/project-status-badge.astro
│           ├── molecules/project-card.astro
│           ├── organisms/project-list.astro
│           ├── templates/projects-template.astro
│           └── islands/rename-project-form.tsx     # interactividad
│
├── shared/
│   ├── domain/
│   │   ├── errors/domain-error.ts
│   │   └── access/role-permissions.ts      # mapa rol → permisos, datos puros
│   ├── application/
│   │   ├── ports/
│   │   │   ├── actor.type.ts
│   │   │   ├── access-policy.type.ts
│   │   │   ├── clock.type.ts
│   │   │   ├── id-generator.type.ts
│   │   │   └── unit-of-work.type.ts
│   │   ├── errors/
│   │   │   ├── application-error.ts
│   │   │   ├── forbidden-error.ts
│   │   │   ├── not-found-error.ts
│   │   │   └── tenant-access-denied-error.ts   # extiende ForbiddenError
│   │   ├── validation/                     # wrapper de la librería de validación
│   │   │   ├── validation.ts               # único import de Zod del proyecto
│   │   │   └── validation.type.ts
│   │   ├── constants/input.constants.ts    # topes técnicos de entrada
│   │   └── dto/action-result.type.ts
│   ├── infrastructure/
│   │   ├── config/
│   │   │   ├── env.ts                      # única lectura de astro:env/server
│   │   │   └── app-config.ts               # configuración ajustable no secreta
│   │   ├── database/
│   │   │   ├── client.ts                   # getDb(locals)
│   │   │   └── schema.ts                   # esquema del ORM (o uno por feature en persistence/)
│   │   ├── di/request-scope.ts             # memoización por petición
│   │   ├── auth/
│   │   │   ├── auth.ts                     # configuración de la librería
│   │   │   ├── resolve-actor.ts            # lo usa el middleware
│   │   │   └── db-access-policy.ts
│   │   ├── actions/run-action.ts           # errores esperados → ActionResult
│   │   ├── errors/
│   │   │   └── to-response.ts
│   │   ├── http/
│   │   │   ├── http-client.ts              # timeouts, reintentos
│   │   │   └── http-error.ts
│   │   ├── clock/system-clock.ts
│   │   └── logging/logger.ts
│   ├── presentation/
│   │   ├── layouts/base-layout.astro
│   │   ├── lib/cn.ts
│   │   └── ui/                             # primitivas genéricas (.astro y, si hay islas, su versión del framework)
│   └── testing/                            # dobles compartidos, solo para tests
│       ├── fixed-clock.ts
│       ├── fake-access-policy.ts
│       └── actors.ts
│
└── styles/global.css

content/                                    # si alguna feature usa colecciones
db/migrations/                              # migraciones (o prisma/)
astro.config.mjs                            # adapter, output, env schema
eslint.config.mjs
```

Tres convenciones de Astro quedan fuera de `features/` y **solo
agregan**: `src/actions/index.ts`, `src/content.config.ts` y
`src/middleware.ts` (que delega en `shared/infrastructure/auth/`).
`src/pages/` es el adaptador de entrada. Comprueba en la versión
instalada la ubicación de `content.config.ts` y si el middleware admite
también `src/middleware/index.ts`.

## Responsabilidad de cada capa

### `pages/` — rutas

Es el adaptador de entrada de Astro para lecturas (y para endpoints en
`pages/api/`).

Hace:

- leer `Astro.params` y `Astro.url.searchParams`;
- obtener el actor de `Astro.locals.user` y redirigir a login si es
  `null` en una ruta privada;
- pedir el caso de uso al contenedor (`get<Feature>Module(Astro.locals)`)
  y ejecutarlo;
- pasar DTO a un template u organism;
- traducir errores a 404 o redirecciones.

No hace: consultas, `getCollection()`, `fetch`, reglas, permisos,
transformar datos más allá de elegir qué pintar.

Una página tiene de 10 a 30 líneas de frontmatter. Si crece, falta un
caso de uso o un componente.

**Solo las páginas, las actions y los endpoints llaman al contenedor.**
Los organisms y templates no: reciben DTO por props. Así la frontera
de entrada es una sola capa, los componentes se prueban con la Container
API sin base de datos y el contenedor se construye con los `locals` de
la petición, que solo tiene el adaptador de entrada.

### `domain/` — reglas puras

Contiene lo que es cierto del negocio con independencia de la interfaz,
la base de datos o el framework.

- **Entidades**: objetos con identidad y **comportamiento**. Los cambios
  de estado pasan por métodos que validan (`rename`, `archive`,
  `isUpcoming`), nunca por asignar propiedades desde fuera. Tienen
  `create()` (nace una entidad nueva, valida) y `rehydrate()` (se
  reconstruye desde persistencia, no valida).
- **Value objects**: valores con reglas (`ProjectName`, `Email`,
  `Money`). Inmutables. Se construyen con `create()`, que lanza un error
  de dominio si el valor no es válido.
- **Puertos de repositorio**: interfaces para cargar y guardar
  entidades. Uno por agregado, no uno por tabla. Todos los métodos
  reciben el identificador del tenant.
- **Servicios de dominio**: reglas que implican a varias entidades y no
  pertenecen a ninguna.
- **Errores de dominio**: una clase por regla que puede fallar, con un
  `code` estable (`project.archived`).
- **Eventos de dominio** (opcional).
- **Constantes de negocio**: `<feature>.constants.ts`.

No conoce: Astro (`astro`, `astro:*`), React ni ningún framework de
islas, ORM, Zod ni el wrapper de validación, `fetch`, `astro:env`,
fechas del sistema (`new Date()` llega por parámetro), generación de IDs
(llega por parámetro). Es TypeScript síncrono: el dominio no hace I/O.

Un dominio sin métodos (entidades que son solo interfaces con campos)
significa que esa feature está en el camino CRUD y **no necesita
`domain/`**. No la crees por simetría.

### `application/` — casos de uso y contratos

Coordina una operación completa. Es la capa que responde a "qué puede
hacer el sistema".

- **Casos de uso**: una clase por operación, con un método `execute`.
  Reciben el `Actor` como primer argumento y un DTO de entrada. Pasos
  típicos: autorizar → cargar → aplicar regla → guardar → devolver DTO.
  Reciben sus dependencias por constructor.
- **Puertos de aplicación** (`ports/`): consultas (lectura que devuelve
  DTO), gateways a servicios externos (`EmailSender`, `FileStorage`,
  `Cache`), y los transversales de `shared/` (`AccessPolicy`, `Clock`,
  `IdGenerator`, `UnitOfWork`).
- **DTO**: tipos planos y serializables de entrada y salida. Fechas como
  string ISO. Nada de clases ni métodos: las props de una isla se
  serializan, y una entidad con value objects no sobrevive al paso.
- **Schemas**: validan la **forma** de la entrada en el borde, con el
  wrapper de validación. El tipo del DTO de entrada se infiere del
  schema. Se pasan como `input` de la action.
- **Mappers**: entidad → DTO.
- **Errores de aplicación**: `ForbiddenError`, `NotFoundError`, y los
  propios de la feature que no son reglas de dominio.

No conoce: Astro, framework de islas, ORM, `astro:env`. No importa nada
de `infrastructure/` ni de `presentation/`. Así se prueba con Vitest o
`node:test` sin el runtime de Astro.

### `infrastructure/` — adaptadores

Implementa los puertos y conecta con Astro y con el mundo exterior.

- **`persistence/`**: repositorios y consultas sobre el ORM, mappers
  persistencia ↔ dominio, y el contrato de tests de cada repositorio.
- **`in-memory/`**: dobles en memoria de los puertos de la feature. Solo
  los importan los tests.
- **`http/`**: APIs externas o backend propio (topología B), partidos en
  cliente de transporte y adaptador que implementa el puerto.
- **`content/`**: definición de la colección y adaptador de lectura
  sobre `getCollection()`.
- **`actions/`**: Astro Actions. Adaptadores de entrada: el schema valida
  (`input`), comprueban `locals.user`, piden el caso de uso al
  contenedor, lo ejecutan con `runAction`, que devuelve los errores esperados como
  `ActionResult` y reserva `ActionError` para sin sesión e inesperados.
- **`di/`**: el contenedor de la feature. Único sitio donde se instancian
  adaptadores y casos de uso.

Astro no tiene un equivalente de `server-only`. La protección
cliente/servidor la dan tres cosas juntas: `astro:env/server` (importarlo
desde el cliente falla en build), la regla de lint de las islas y que
las islas solo reciben DTO.

### `presentation/` — componentes

Componentes de la feature, organizados con Atomic Design (`atoms/`,
`molecules/`, `organisms/`, `templates/`) más `islands/`, compuestos con
las primitivas de `shared/presentation/ui/`. No hace falta un nivel
`pages` de Atomic Design: Astro lo proporciona.

```text
Página Astro → Template → Organism → Molecule → Atom
                               └── Isla (hoja)
```

- Reciben DTO por props. Nunca entidades. Nunca llaman al contenedor.
- De `application/` solo importan tipos de `dto/`.
- Todo lo que pueda ser `.astro` es `.astro`. Una isla solo se justifica
  si necesita estado, eventos o efectos.
- La isla es una hoja del árbol, nunca un contenedor de organisms.
- La directiva (`client:load`, `client:visible`, `client:idle`) se
  decide en el componente que monta la isla, no dentro de ella.
- Pasar a una isla solo lo que necesita: sus props acaban en el HTML.
- Pueden ocultar botones según permisos que vengan en el DTO
  (`canArchive: true`), pero eso es comodidad, no seguridad.

`islands/` está separado a propósito: es el único código que se envía
al navegador y el único con restricciones de importación propias.

### `shared/` — solo lo realmente transversal

- `shared/domain`: base de errores de dominio, mapa rol → permisos y
  value objects comunes de verdad (`Email`, `Money`).
- `shared/application`: puertos transversales, errores de aplicación,
  wrapper de validación, constantes técnicas de entrada.
- `shared/infrastructure`: configuración (`env`, `app-config`),
  cliente de base de datos, alcance por petición, auth, traducción de
  errores, cliente HTTP, reloj, logger.
- `shared/presentation`: layouts y sistema visual genérico sin conceptos
  de dominio.
- `shared/testing`: dobles compartidos. El código de producción no lo
  importa nunca.

Algo no va a `shared/` porque se use dos veces. Va cuando es transversal
por naturaleza, o cuando aparece en una tercera feature.

### Componentes: buscar antes de crear

La regla que más deuda evita en presentación es no crear dos veces el
mismo componente.

1. Mira en `shared/presentation/ui/`.
2. Si existe pero le falta una variante, amplíalo con una prop. No crees
   un segundo componente parecido.
3. Mira en el `presentation/` de la propia feature.
4. Solo entonces créalo: genérico → `shared/presentation/ui/`; con
   conceptos del dominio → `features/<feature>/presentation/`, nombrado
   por lo que es (`project-status-badge.astro`), no por cómo se ve
   (`red-badge.astro`).

No se escriben `<button>`, `<input>`, `<select>`, `<textarea>` ni
`<dialog>` con estilos propios fuera de `shared/presentation/ui/`,
tampoco dentro de una isla. Detalle de Astro: una isla de React/Preact/
Svelte/Vue no puede usar un componente `.astro`. Si hay islas, cada
primitiva que usen tiene también su versión en el framework de islas
dentro de `shared/presentation/ui/` (`button.astro` y `button.tsx`),
con las mismas clases y tokens. Es una sola primitiva con dos
implementaciones, no dos componentes distintos.

Un componente que aparece en una tercera feature se sube a `shared/`.

## Convenciones de nombres

| Qué | Convención | Ejemplo |
|---|---|---|
| Ficheros | kebab-case | `rename-project.ts`, `project-card.astro` |
| Casos de uso | verbo + sustantivo, una clase por fichero | `RenameProject` |
| Puerto de escritura | `<Agregado>Repository` | `ProjectRepository` |
| Puerto de lectura | `<Agregado>Queries` | `ProjectQueries` |
| Gateway externo | por capacidad | `EmailSender`, `FileStorage` |
| Adaptador | tecnología + puerto | `DrizzleProjectRepository`, `ContentEventQueries`, `ApiEventQueries` |
| Doble | `InMemory` / `Fake` / `Fixed` + puerto | `InMemoryProjectRepository`, `FixedClock` |
| DTO | sufijo `DTO`, entrada con sufijo `Input` | `ProjectDTO`, `RenameProjectInput` |
| Actions | `<feature>-actions.ts`, objeto `<feature>Actions` | `projectActions.rename` |
| Contenedor | `<feature>-container.ts`, función `get<Feature>Module(locals)` | `getProjectsModule` |
| Errores | sufijo `Error`, `code` en formato `feature.regla` | `ProjectArchivedError`, `project.archived` |
| Tests | junto al fichero, `*.test.ts`; integración `*.int.test.ts` | `rename-project.test.ts` |

Los imports entre capas usan siempre el alias `@/` (configurado en
`tsconfig.json`; comprueba en la versión instalada que Vite lo resuelve
sin plugin adicional). Los relativos solo dentro de la misma capa de la
misma feature.

Ficheros de tipos: todo fichero que **solo** contiene tipos o interfaces
(DTO, puertos, estados, uniones) lleva el sufijo `.type.ts`
(`project-dto.type.ts`, `project-repository.type.ts`). Las clases y
funciones van en `.ts`. Si un fichero con clases necesita tipos propios,
se sacan a su `.type.ts` hermano (`project.ts` + `project.type.ts`). Se
importan siempre con `import type`, lo que además garantiza que una isla
que importa un DTO no arrastra código.

## Configuración, constantes y variables de entorno

Ningún string ni número con significado aparece suelto en el código.
Cada valor va a uno de estos sitios, según qué es:

| Qué es | Ejemplos | Dónde | Cambia por entorno |
|---|---|---|---|
| Secreto o valor de despliegue | URL de base de datos, claves de API | Declarado en `env.schema` de `astro.config.mjs` con `context: 'server'`; leído **solo** en `shared/infrastructure/config/env.ts` desde `astro:env/server` | Sí |
| Valor público de cliente | URL pública del sitio | `envField` con `context: 'client'`, `access: 'public'` | Sí |
| Configuración ajustable no secreta | tamaño de página, TTL de caché, nombre de cookie | `shared/infrastructure/config/app-config.ts`, construida desde `env` más valores por defecto | A veces |
| Constante de negocio | longitud máxima del nombre, límites de un plan, estados, códigos de error, permisos | `features/<feature>/domain/<feature>.constants.ts` | No |
| Constante técnica transversal | tope técnico de un campo de texto | `shared/application/constants/*.constants.ts` | No |
| Binding de plataforma | D1, KV, R2 de Cloudflare | Por petición, desde los `locals` (ver "Contenedor") | Sí |

Reglas:

- Las constantes de negocio **no** van con las variables de entorno: son
  parte de la regla, y cambiarlas es un cambio de negocio con su test, no
  un cambio de despliegue.
- `env.ts` y `app-config.ts` son infraestructura: el dominio y la
  aplicación no los importan. Si un caso de uso necesita un valor
  configurable, lo recibe por constructor desde el contenedor.
- `astro:env` valida el schema de variables; no hace falta validarlas
  otra vez. `import.meta.env` no se usa para secretos.
- Las constantes se declaran `as const` y los tipos se derivan de ellas
  (`(typeof PROJECT_STATUS)[keyof typeof PROJECT_STATUS]`), para que el
  valor y el tipo no puedan divergir.
- Los códigos de error y los permisos también son constantes: nunca un
  literal repetido en dos sitios.

```js
// astro.config.mjs (fragmento)
import { defineConfig, envField } from 'astro/config'

export default defineConfig({
  env: {
    schema: {
      BILLING_API_KEY:    envField.string({ context: 'server', access: 'secret' }),
      PROJECTS_PAGE_SIZE: envField.number({ context: 'server', access: 'public', default: 20 }),
      PUBLIC_SITE_URL:    envField.string({ context: 'client', access: 'public' }),
    },
  },
})
```

## Validación: wrapper propio

La librería de validación (Zod) se usa **solo** desde
`shared/application/validation/validation.ts`, que expone el builder
`v`, los tipos `Schema`/`Infer` y la función `validate()`. El resto del
proyecto importa de ahí, incluidos los schemas de las actions, de las
content collections y de las respuestas de APIs externas. El lint
prohíbe importar Zod en cualquier otro fichero.

En Astro, Zod llega con el propio Astro: `astro/zod`, `astro:schema` o
el `z` reexportado por `astro:content`, según la versión. **Comprueba en
la versión instalada** cuál es el módulo recomendado y úsalo solo en el
wrapper. Preferencia: un módulo de paquete normal (`astro/zod`) antes
que un módulo virtual (`astro:schema`), porque el wrapper vive en
`application/` y debe poder importarse en tests sin el runtime de
Astro. No instales `zod` aparte: las actions y las colecciones esperan
la instancia de Zod de Astro.

---

# Parte 3 — Cómo encaja todo

Los ejemplos usan la feature `projects` y el tenant `workspace`.
Sustitúyelos por los del proyecto.

## Dominio

```ts
// src/shared/domain/errors/domain-error.ts
export abstract class DomainError extends Error {
  abstract readonly code: string
  /** Campo del formulario al que se refiere, si aplica. */
  readonly field?: string

  constructor(message: string, field?: string) {
    super(message)
    this.name = new.target.name
    this.field = field
  }
}
```

```ts
// src/features/projects/domain/project.constants.ts
export const PROJECT_NAME_MIN_LENGTH = 1
export const PROJECT_NAME_MAX_LENGTH = 80

export const PROJECT_STATUS = {
  active: 'active',
  archived: 'archived',
} as const

export const PROJECT_ERROR_CODE = {
  invalidName: 'project.invalid_name',
  archived: 'project.archived',
  notFound: 'project.not_found',
} as const

export const PROJECT_PERMISSION = {
  read: 'projects.read',
  update: 'projects.update',
} as const
```

```ts
// src/features/projects/domain/value-objects/project-name.ts
import { DomainError } from '@/shared/domain/errors/domain-error'
import {
  PROJECT_ERROR_CODE,
  PROJECT_NAME_MAX_LENGTH,
  PROJECT_NAME_MIN_LENGTH,
} from '@/features/projects/domain/project.constants'

export class InvalidProjectNameError extends DomainError {
  readonly code = PROJECT_ERROR_CODE.invalidName
}

export class ProjectName {
  private constructor(readonly value: string) {}

  static create(raw: string): ProjectName {
    const value = raw.trim()
    if (value.length < PROJECT_NAME_MIN_LENGTH || value.length > PROJECT_NAME_MAX_LENGTH) {
      throw new InvalidProjectNameError(
        `El nombre debe tener entre ${PROJECT_NAME_MIN_LENGTH} y ${PROJECT_NAME_MAX_LENGTH} caracteres.`,
        'name',
      )
    }
    return new ProjectName(value)
  }
}
```

```ts
// src/features/projects/domain/entities/project.type.ts
import type { PROJECT_STATUS } from '@/features/projects/domain/project.constants'

export type ProjectStatus = (typeof PROJECT_STATUS)[keyof typeof PROJECT_STATUS]

export interface ProjectState {
  id: string
  workspaceId: string
  name: string
  status: ProjectStatus
  createdAt: Date
  updatedAt: Date
}
```

```ts
// src/features/projects/domain/entities/project.ts
import { ProjectArchivedError } from '@/features/projects/domain/errors/project-archived-error'
import { PROJECT_STATUS } from '@/features/projects/domain/project.constants'
import type { ProjectState } from '@/features/projects/domain/entities/project.type'
import type { ProjectName } from '@/features/projects/domain/value-objects/project-name'

export class Project {
  private constructor(private state: ProjectState) {}

  static create(props: { id: string; workspaceId: string; name: ProjectName; now: Date }): Project {
    return new Project({
      id: props.id,
      workspaceId: props.workspaceId,
      name: props.name.value,
      status: PROJECT_STATUS.active,
      createdAt: props.now,
      updatedAt: props.now,
    })
  }

  static rehydrate(state: ProjectState): Project {
    return new Project({ ...state })
  }

  get id() { return this.state.id }
  get workspaceId() { return this.state.workspaceId }
  get name() { return this.state.name }
  get status() { return this.state.status }
  get updatedAt() { return this.state.updatedAt }

  rename(name: ProjectName, now: Date): void {
    if (this.state.status === PROJECT_STATUS.archived) throw new ProjectArchivedError(this.state.id)
    this.state = { ...this.state, name: name.value, updatedAt: now }
  }

  archive(now: Date): void {
    if (this.state.status === PROJECT_STATUS.archived) return
    this.state = { ...this.state, status: PROJECT_STATUS.archived, updatedAt: now }
  }

  toState(): ProjectState {
    return { ...this.state }
  }
}
```

```ts
// src/features/projects/domain/repositories/project-repository.type.ts
import type { Project } from '@/features/projects/domain/entities/project'

export interface ProjectRepository {
  findById(workspaceId: string, projectId: string): Promise<Project | null>
  save(project: Project): Promise<void>
}
```

Todos los métodos reciben `workspaceId`. Es defensa en profundidad:
aunque un caso de uso olvidara autorizar, el repositorio nunca devuelve
datos de otro tenant.

## Aplicación

```ts
// src/shared/application/ports/actor.type.ts
export interface Actor {
  readonly userId: string
}
```

```ts
// src/shared/application/ports/access-policy.type.ts
import type { Actor } from '@/shared/application/ports/actor.type'

/** Formato `recurso.accion`, por ejemplo `projects.update`. */
export type Permission = `${string}.${string}`

export interface AccessPolicy {
  /**
   * Lanza TenantAccessDeniedError si el actor no pertenece al tenant (se responde 404)
   * y ForbiddenError si pertenece pero su rol no tiene el permiso (se responde 403).
   */
  assertCan(actor: Actor, workspaceId: string, permission: Permission): Promise<void>
}
```

```ts
// src/shared/application/ports/clock.type.ts
export interface Clock {
  now(): Date
}
```

El `Actor` es un dato mínimo, no un objeto de sesión con métodos
`can()`. Los permisos los decide `AccessPolicy`, que consulta la
membresía del tenant: un `user.can()` sin tenant no sirve en
multi-tenant.

Wrapper de validación:

```ts
// src/shared/application/validation/validation.type.ts
import type { z } from 'astro/zod' // comprueba en la versión instalada el módulo de Zod de Astro

export type Schema<T = unknown> = z.ZodType<T>
export type Infer<S extends Schema> = z.infer<S>
export type FieldErrors = Record<string, string[]>

export type ValidationResult<T> =
  | { ok: true; data: T }
  | { ok: false; fieldErrors: FieldErrors }
```

```ts
// src/shared/application/validation/validation.ts
import { z } from 'astro/zod' // comprueba en la versión instalada el módulo de Zod de Astro

import type { FieldErrors, Infer, Schema, ValidationResult } from '@/shared/application/validation/validation.type'

/** Builder de schemas. Es el único punto del proyecto que expone Zod. */
export const v = z

/** Para validar fuera de las actions: endpoints, respuestas de APIs, colas. */
export function validate<S extends Schema>(schema: S, raw: unknown): ValidationResult<Infer<S>> {
  const parsed = schema.safeParse(raw)
  if (parsed.success) return { ok: true, data: parsed.data }
  return { ok: false, fieldErrors: z.flattenError(parsed.error).fieldErrors as FieldErrors }
}
```

Comprueba en la versión de Zod que trae Astro el nombre de la API para
aplanar errores (`z.flattenError()` en Zod 4, `error.flatten()` en
versiones anteriores). Es el único fichero que hay que tocar.

```ts
// src/shared/application/constants/input.constants.ts
export const INPUT_TEXT_MAX_LENGTH = 500
```

```ts
// src/features/projects/application/schemas/rename-project-schema.ts
import { INPUT_TEXT_MAX_LENGTH } from '@/shared/application/constants/input.constants'
import { v } from '@/shared/application/validation/validation'

export const renameProjectSchema = v.object({
  workspaceId: v.string().min(1),
  projectId: v.string().min(1),
  name: v.string().max(INPUT_TEXT_MAX_LENGTH),
})
```

```ts
// src/features/projects/application/dto/rename-project-input.type.ts
import type { Infer } from '@/shared/application/validation/validation.type'
import type { renameProjectSchema } from '@/features/projects/application/schemas/rename-project-schema'

export type RenameProjectInput = Infer<typeof renameProjectSchema>
```

```ts
// src/features/projects/application/dto/project-dto.type.ts
import type { ProjectStatus } from '@/features/projects/domain/entities/project.type'

export interface ProjectDTO {
  id: string
  workspaceId: string
  name: string
  status: ProjectStatus
  updatedAt: string // ISO
}
```

El schema comprueba forma y pone un tope técnico para no procesar
entradas absurdas. La regla de negocio (1–80 caracteres) es del value
object. No se duplica: son dos cosas distintas.

```ts
// src/features/projects/application/use-cases/rename-project.ts
import type { AccessPolicy } from '@/shared/application/ports/access-policy.type'
import type { Actor } from '@/shared/application/ports/actor.type'
import type { Clock } from '@/shared/application/ports/clock.type'
import type { ProjectRepository } from '@/features/projects/domain/repositories/project-repository.type'
import { ProjectNotFoundError } from '@/features/projects/domain/errors/project-not-found-error'
import { PROJECT_PERMISSION } from '@/features/projects/domain/project.constants'
import { ProjectName } from '@/features/projects/domain/value-objects/project-name'
import type { ProjectDTO } from '@/features/projects/application/dto/project-dto.type'
import type { RenameProjectInput } from '@/features/projects/application/dto/rename-project-input.type'
import { toProjectDTO } from '@/features/projects/application/mappers/project-dto-mapper'

export class RenameProject {
  constructor(
    private readonly projects: ProjectRepository,
    private readonly access: AccessPolicy,
    private readonly clock: Clock,
  ) {}

  async execute(actor: Actor, input: RenameProjectInput): Promise<ProjectDTO> {
    await this.access.assertCan(actor, input.workspaceId, PROJECT_PERMISSION.update)

    const project = await this.projects.findById(input.workspaceId, input.projectId)
    if (!project) throw new ProjectNotFoundError(input.projectId)

    project.rename(ProjectName.create(input.name), this.clock.now())
    await this.projects.save(project)

    return toProjectDTO(project)
  }
}
```

Camino CRUD para la lectura:

```ts
// src/features/projects/application/ports/project-queries.type.ts
import type { ProjectSummaryDTO } from '@/features/projects/application/dto/project-summary-dto.type'

export interface ProjectQueries {
  listByWorkspace(workspaceId: string): Promise<ProjectSummaryDTO[]>
}
```

```ts
// src/features/projects/application/use-cases/list-projects.ts
import type { AccessPolicy } from '@/shared/application/ports/access-policy.type'
import type { Actor } from '@/shared/application/ports/actor.type'
import { PROJECT_PERMISSION } from '@/features/projects/domain/project.constants'
import type { ProjectQueries } from '@/features/projects/application/ports/project-queries.type'

export class ListProjects {
  constructor(
    private readonly queries: ProjectQueries,
    private readonly access: AccessPolicy,
  ) {}

  async execute(actor: Actor, workspaceId: string) {
    await this.access.assertCan(actor, workspaceId, PROJECT_PERMISSION.read)
    return this.queries.listByWorkspace(workspaceId)
  }
}
```

`ListProjects` solo autoriza y delega, y es correcto: su valor es la
autorización. Lo que no se admite es un caso de uso que ni siquiera
autoriza.

## Infraestructura

### Configuración

```ts
// src/shared/infrastructure/config/env.ts
// Único fichero que importa astro:env/server.
export { BILLING_API_KEY, PROJECTS_PAGE_SIZE } from 'astro:env/server'
```

```ts
// src/shared/infrastructure/config/app-config.ts
import { PROJECTS_PAGE_SIZE } from '@/shared/infrastructure/config/env'

export const appConfig = {
  projectsPageSize: PROJECTS_PAGE_SIZE,
  sessionCookieName: 'session',
} as const
```

Si un secreto solo existe en runtime (no en build), comprueba en la
versión instalada cómo leerlo (`getSecret()` de `astro:env/server` u
otra API).

### Identidad en `locals`

```ts
// src/env.d.ts
/// <reference types="astro/client" />
type Actor = import('@/shared/application/ports/actor.type').Actor

declare namespace App {
  interface Locals {
    /** Identidad resuelta por el middleware. null = anónimo. No es autorización. */
    user: Actor | null
  }
}
```

Con el adaptador de Cloudflare, `Locals` también declara el runtime de
la plataforma (bindings, `waitUntil`). Comprueba en la versión instalada
del adaptador el tipo y cómo se accede a los bindings (en Astro 5,
`locals.runtime.env`; versiones posteriores pueden usar otra vía).

```ts
// src/middleware.ts
import { defineMiddleware } from 'astro:middleware'

import { resolveActor } from '@/shared/infrastructure/auth/resolve-actor'

export const onRequest = defineMiddleware(async (context, next) => {
  // En rutas prerenderizadas el middleware se ejecuta en build, sin petición
  // real: no hay cookies ni sesión. Comprueba en la versión instalada el
  // nombre de la bandera (context.isPrerendered).
  context.locals.user = context.isPrerendered ? null : await resolveActor(context)
  return next()
})
```

El middleware **resuelve** quién es el usuario; no decide qué puede
hacer. Puede redirigir de forma optimista a login si no hay sesión, pero
nunca es la barrera: una action o un endpoint pueden invocarse
directamente, y la autorización por tenant solo la puede hacer el caso
de uso.

### Contenedor por petición

El contenedor **no** es un módulo con singletons (`export const
renameProject = new RenameProject(...)`). En Cloudflare el binding de D1
llega con cada petición, el actor es de cada petición, y un singleton de
módulo mezclaría estado entre peticiones o no podría construirse. Se
construye por petición y se memoiza dentro de ella:

```ts
// src/shared/infrastructure/di/request-scope.ts
const scopes = new WeakMap<object, Map<string, unknown>>()

/** Construye una vez por petición: `locals` es un objeto nuevo en cada una. */
export function perRequest<T>(locals: App.Locals, key: string, build: () => T): T {
  let scope = scopes.get(locals)
  if (!scope) {
    scope = new Map()
    scopes.set(locals, scope)
  }
  if (!scope.has(key)) scope.set(key, build())
  return scope.get(key) as T
}
```

```ts
// src/shared/infrastructure/database/client.ts
import { drizzle } from 'drizzle-orm/d1'

import * as schema from '@/shared/infrastructure/database/schema'

export function getDb(locals: App.Locals) {
  // Cloudflare: binding por petición. Comprueba en la versión instalada del
  // adaptador cómo se obtiene el binding.
  return drizzle(locals.runtime.env.DB, { schema })
}
```

Con Node y un pool de conexiones, el pool sí puede ser de módulo (es un
recurso del proceso, no de la petición); lo que sigue siendo por
petición es el contenedor, porque los casos de uso y los adaptadores no
deben guardar estado entre peticiones. `getDb(locals)` mantiene la misma
firma en ambos casos.

```ts
// src/features/projects/infrastructure/di/projects-container.ts
import { perRequest } from '@/shared/infrastructure/di/request-scope'
import { getDb } from '@/shared/infrastructure/database/client'
import { DbAccessPolicy } from '@/shared/infrastructure/auth/db-access-policy'
import { systemClock } from '@/shared/infrastructure/clock/system-clock'
import { DrizzleProjectRepository } from '@/features/projects/infrastructure/persistence/drizzle-project-repository'
import { DrizzleProjectQueries } from '@/features/projects/infrastructure/persistence/drizzle-project-queries'
import { RenameProject } from '@/features/projects/application/use-cases/rename-project'
import { ListProjects } from '@/features/projects/application/use-cases/list-projects'

export function getProjectsModule(locals: App.Locals) {
  return perRequest(locals, 'projects', () => {
    const db = getDb(locals)
    const access = new DbAccessPolicy(db)

    return {
      renameProject: new RenameProject(new DrizzleProjectRepository(db), access, systemClock),
      listProjects: new ListProjects(new DrizzleProjectQueries(db), access),
    }
  })
}
```

Solo lo llaman páginas, actions y endpoints, pasándole sus `locals`.

### Astro Action

`ActionError` de Astro solo transporta un código HTTP y un mensaje. Por
eso los errores **esperados** (reglas de negocio, acceso, no encontrado)
no se lanzan como `ActionError`: el handler los **devuelve** como un
`ActionResult` tipado, idéntico al de la plantilla de Next, con `code`
estable y `fieldErrors`. `ActionError` queda solo para lo que no es un
resultado de negocio: sin sesión (`UNAUTHORIZED`) e inesperados
(`INTERNAL_SERVER_ERROR`).

```ts
// src/shared/application/dto/action-result.type.ts
export type ActionResult<T = void> =
  | { ok: true; data: T }
  | { ok: false; code: string; message: string; fieldErrors?: Record<string, string[]> }
```

```ts
// src/shared/infrastructure/actions/run-action.ts
import { ActionError } from 'astro:actions'

import type { ActionResult } from '@/shared/application/dto/action-result.type'
import { ApplicationError } from '@/shared/application/errors/application-error'
import { DomainError } from '@/shared/domain/errors/domain-error'
import { logger } from '@/shared/infrastructure/logging/logger'

export async function runAction<T>(work: () => Promise<T>): Promise<ActionResult<T>> {
  try {
    return { ok: true, data: await work() }
  } catch (error) {
    if (error instanceof ActionError) throw error
    if (error instanceof DomainError) {
      return {
        ok: false,
        code: error.code,
        message: error.message,
        fieldErrors: error.field ? { [error.field]: [error.message] } : undefined,
      }
    }
    // TenantAccessDeniedError → code 'not_found'; ForbiddenError → code 'forbidden'.
    if (error instanceof ApplicationError) {
      return { ok: false, code: error.code, message: error.message }
    }
    logger.error('action_failed', { error })
    throw new ActionError({ code: 'INTERNAL_SERVER_ERROR', message: 'Ha ocurrido un error inesperado.' })
  }
}
```

```ts
// src/features/projects/infrastructure/actions/project-actions.ts
import { ActionError, defineAction } from 'astro:actions'

import { runAction } from '@/shared/infrastructure/actions/run-action'
import { renameProjectSchema } from '@/features/projects/application/schemas/rename-project-schema'
import { getProjectsModule } from '@/features/projects/infrastructure/di/projects-container'

export const projectActions = {
  rename: defineAction({
    accept: 'form',
    input: renameProjectSchema,
    handler: async (input, context) => {
      const actor = context.locals.user
      if (!actor) throw new ActionError({ code: 'UNAUTHORIZED', message: 'Inicia sesión para continuar.' })

      const { renameProject } = getProjectsModule(context.locals)
      return runAction(() => renameProject.execute(actor, input))
    },
  }),
}
```

En la interfaz hay dos fuentes de errores y se leen así:

- `error` de la action con `isInputError(error)` → errores de forma
  (`error.fields`), producidos por Astro al validar `input`.
- `data` con `ok: false` → errores de negocio y de acceso, con `code`,
  `message` y `fieldErrors`.

Un helper de presentación (`toFormState(result)` en
`shared/presentation/lib/`) une las dos en una sola forma para los
formularios. Comprueba en la versión instalada la forma exacta del
resultado de una action (`{ data, error }`).
// src/actions/index.ts — solo agrega
import { projectActions } from '@/features/projects/infrastructure/actions/project-actions'

export const server = {
  projects: projectActions,
}
```

Las actions son **endpoints públicos**: cualquiera puede hacer un POST a
su URL aunque ningún componente las use, y el middleware no autoriza.
Por eso cada action comprueba `locals.user` **antes** de usarlo (falla
con `UNAUTHORIZED` si es `null`) y cada caso de uso autoriza por tenant.
No se confía en que la interfaz no muestre el botón.

### Endpoint

```ts
// src/shared/infrastructure/errors/to-response.ts
import { ApplicationError } from '@/shared/application/errors/application-error'
import { ForbiddenError } from '@/shared/application/errors/forbidden-error'
import { NotFoundError } from '@/shared/application/errors/not-found-error'
import { TenantAccessDeniedError } from '@/shared/application/errors/tenant-access-denied-error'
import { DomainError } from '@/shared/domain/errors/domain-error'
import { logger } from '@/shared/infrastructure/logging/logger'

const json = (status: number, body: unknown) =>
  new Response(JSON.stringify(body), { status, headers: { 'content-type': 'application/json' } })

export function toResponse(error: unknown): Response {
  // Primero la subclase: TenantAccessDeniedError extiende ForbiddenError.
  if (error instanceof TenantAccessDeniedError || error instanceof NotFoundError) return json(404, { code: 'not_found' })
  if (error instanceof ForbiddenError) return json(403, { code: 'forbidden' })
  if (error instanceof DomainError) return json(422, { code: error.code, message: error.message, field: error.field })
  if (error instanceof ApplicationError) return json(400, { code: error.code, message: error.message })
  logger.error('endpoint_failed', { error })
  return json(500, { code: 'internal' })
}
```

Un endpoint sigue el mismo guion que una action: comprueba
`context.locals.user` (401 si es `null`), valida con `validate()` del
wrapper, pide el caso de uso al contenedor con `context.locals`, lo
ejecuta y traduce errores con `toResponse`. Lleva `export const
prerender = false` si el proyecto tiene `output: 'static'`.

### Página

```astro
---
// src/pages/w/[workspaceId]/projects/index.astro
import { ForbiddenError } from '@/shared/application/errors/forbidden-error'
import { NotFoundError } from '@/shared/application/errors/not-found-error'
import { TenantAccessDeniedError } from '@/shared/application/errors/tenant-access-denied-error'
import { getProjectsModule } from '@/features/projects/infrastructure/di/projects-container'
import ProjectsTemplate from '@/features/projects/presentation/templates/projects-template.astro'

export const prerender = false

const { workspaceId } = Astro.params
const actor = Astro.locals.user
if (!actor) return Astro.redirect('/sign-in')

const { listProjects } = getProjectsModule(Astro.locals)
let projects
try {
  projects = await listProjects.execute(actor, workspaceId!)
} catch (error) {
  if (error instanceof TenantAccessDeniedError || error instanceof NotFoundError) return Astro.rewrite('/404')
  if (error instanceof ForbiddenError) return Astro.rewrite('/403')
  throw error
}
---

<ProjectsTemplate workspaceId={workspaceId!} projects={projects} />
```

Otro tenant o recurso inexistente responde 404, para no revelar que el
recurso existe; un miembro sin el permiso responde 403. `Astro.rewrite()`
pinta `src/pages/404.astro` o `src/pages/403.astro` conservando la URL;
comprueba en la versión instalada que el rewrite conserva el código de
estado y, si no, devuelve `new Response(null, { status })`.

### Presentación e isla

El template y el organism reciben DTO y montan la isla. No llaman al
contenedor:

```astro
---
// src/features/projects/presentation/organisms/project-list.astro
import type { ProjectSummaryDTO } from '@/features/projects/application/dto/project-summary-dto.type'
import ProjectCard from '@/features/projects/presentation/molecules/project-card.astro'
import RenameProjectForm from '@/features/projects/presentation/islands/rename-project-form'

interface Props { projects: ProjectSummaryDTO[] }
const { projects } = Astro.props
---

<ul>
  {projects.map((project) => (
    <li>
      <ProjectCard project={project} />
      {project.canRename && (
        <RenameProjectForm client:visible project={{ id: project.id, workspaceId: project.workspaceId, name: project.name }} />
      )}
    </li>
  ))}
</ul>
```

```tsx
// src/features/projects/presentation/islands/rename-project-form.tsx
import { actions, isInputError } from 'astro:actions'
import { useState, type FormEvent } from 'react'

import type { ProjectSummaryDTO } from '@/features/projects/application/dto/project-summary-dto.type'
import { Button } from '@/shared/presentation/ui/button'
import { TextField } from '@/shared/presentation/ui/text-field'

type Props = { project: Pick<ProjectSummaryDTO, 'id' | 'workspaceId' | 'name'> }

export default function RenameProjectForm({ project }: Props) {
  const [message, setMessage] = useState<string | null>(null)
  const [fields, setFields] = useState<Record<string, string[] | undefined>>({})

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const { error } = await actions.projects.rename(new FormData(event.currentTarget))
    setFields(error && isInputError(error) ? error.fields : {})
    setMessage(error ? error.message : null)
  }

  return (
    <form onSubmit={onSubmit}>
      <input type="hidden" name="workspaceId" value={project.workspaceId} />
      <input type="hidden" name="projectId" value={project.id} />
      <TextField name="name" label="Nombre" defaultValue={project.name} errors={fields.name} />
      <Button type="submit">Renombrar</Button>
      {message && <p role="alert">{message}</p>}
    </form>
  )
}
```

La isla importa **solo el tipo** de su DTO (`import type`), el cliente
de actions (`astro:actions`) y primitivas de `shared/presentation/ui/`.
Nunca casos de uso, puertos, dominio ni infraestructura.

Sin framework de islas (decisión 4 = Ninguno), el mismo formulario es
HTML en un `.astro` con `method="POST"` y `action={actions.projects.rename}`,
y la página lee el resultado con `Astro.getActionResult()`. Eso sí
exige que la página sea `prerender = false` (ver "Prerender").

---

# Parte 4 — Transversales

## Autenticación, autorización y tenancy

Tres preguntas distintas, tres sitios distintos:

| Pregunta | Dónde se responde | Pieza |
|---|---|---|
| ¿Quién eres? (autenticación) | Middleware, que deja `locals.user` | `resolveActor()` en `shared/infrastructure/auth/` |
| ¿Hay alguien? (exigir sesión) | Adaptador de entrada: página, action, endpoint | Comprobación de `locals.user !== null` |
| ¿En qué tenant estás trabajando? (selección) | URL (`/w/[workspaceId]`) o cookie de preferencia | Parámetro del caso de uso |
| ¿Puedes hacer esto aquí? (autorización) | Caso de uso | `AccessPolicy.assertCan()` |

Reglas:

1. **El middleware resuelve la identidad, no es la barrera.** Deja
   `locals.user` (o `null`) y como mucho redirige de forma optimista.
2. **Actions y endpoints son públicos.** Todos comprueban
   `locals.user` antes de usarlo y fallan si es `null`
   (`UNAUTHORIZED` / 401). Las páginas privadas redirigen a login.
3. **Elegir un tenant no es tener acceso a él.** El `workspaceId` de la
   URL, de una cookie o de un formulario lo manda el usuario y puede
   manipularlo. Se trata siempre como no confiable.
4. **Todo caso de uso que recibe un identificador de tenant llama a
   `AccessPolicy.assertCan()` antes de leer o escribir.** Sin
   excepciones, también en las lecturas.
5. **Todo método de repositorio y de consultas filtra por tenant.** Toda
   tabla con datos de un tenant tiene su columna `workspace_id`
   indexada.
6. Los permisos se expresan como `recurso.accion` y son constantes. El
   mapa rol → permisos es conocimiento de negocio y vive en
   `shared/domain/` como datos puros; el adaptador de `AccessPolicy`
   consulta la membresía y aplica ese mapa.
7. Un actor que no pertenece al tenant recibe 404
   (`TenantAccessDeniedError`), para no revelar que el recurso existe.
   Un miembro sin el permiso recibe 403 (`ForbiddenError`).
8. Los secretos solo se leen en `shared/infrastructure/config/env.ts`
   desde `astro:env/server`.
9. Los DTO no llevan campos privados (hashes, tokens, notas internas).
   El mapper decide qué sale. Todo lo que se pasa a una isla acaba en el
   HTML.
10. Recursos públicos (una página pública, una invitación con token): el
    caso de uso recibe el token, no un actor, y el token se guarda
    **hasheado**. Sigue siendo un caso de uso con su comprobación.
11. Nada que dependa del usuario vive en una ruta prerenderizada.

Single-tenant: la regla 4 se convierte en "el caso de uso comprueba que
el recurso pertenece al actor". Sin usuarios (tenancy "no aplica"): no
hay middleware de auth ni `AccessPolicy`, y no hay actions privadas.

## Consistencia y transacciones

Una operación que escribe varias filas o que depende de datos leídos
antes necesita atomicidad.

`shared/` define la forma genérica, sin conocer ninguna feature:

```ts
// src/shared/application/ports/unit-of-work.type.ts
export interface UnitOfWork<Repositories> {
  run<T>(work: (repos: Repositories) => Promise<T>): Promise<T>
}
```

Cada feature declara qué repositorios participan en sus transacciones:

```ts
// src/features/projects/application/ports/projects-unit-of-work.type.ts
import type { UnitOfWork } from '@/shared/application/ports/unit-of-work.type'
import type { ProjectRepository } from '@/features/projects/domain/repositories/project-repository.type'

export type ProjectsUnitOfWork = UnitOfWork<{ projects: ProjectRepository }>
```

El adaptador (en `infrastructure/persistence/`) abre la transacción del
ORM y construye los repositorios sobre ella. El caso de uso usa los
repositorios que recibe dentro de `run`, nunca los del constructor. Así
la transacción es explícita y no depende de estado global.

Si una transacción necesita repositorios de otra feature, es señal de
que las dos están demasiado acopladas: revisa si la operación pertenece
a una sola feature o si debe coordinarse con un evento después de
confirmar.

Reglas que dependen de otros datos ("máximo N elementos"):

- **Con transacciones interactivas** (Postgres, MySQL): dentro de
  `UnitOfWork.run`, lee con bloqueo (`SELECT … FOR UPDATE` o nivel de
  aislamiento adecuado), comprueba y escribe.
- **Sin transacciones interactivas** (D1 y similares): no se puede leer,
  decidir en TypeScript y escribir de forma atómica. El repositorio
  expresa la operación como **una escritura condicional atómica**
  (`INSERT … SELECT … WHERE (SELECT count(*) …) < :limite`, `UPDATE …
  WHERE status = 'active'`) o como un lote atómico (el `batch` del
  cliente; comprueba en la versión instalada del ORM), y devuelve si se
  aplicó. El caso de uso traduce el "no aplicado" a un error de dominio.
  La regla se documenta en el puerto del repositorio. En ese caso
  `UnitOfWork` se implementa como lote, no como transacción interactiva,
  o no se usa.
- **Unicidad**: siempre con restricción `UNIQUE` en la base de datos. El
  adaptador traduce la violación a un error de dominio.

La regla sigue viviendo en el dominio (la entidad sabe que un proyecto
archivado no se renombra); la escritura condicional es la garantía de
que dos peticiones simultáneas no la saltan.

## Efectos secundarios: emails, webhooks, colas

- Nunca dentro de una transacción. Se lanzan **después** de confirmar.
- Van por un puerto (`EmailSender`, `JobQueue`), nunca con el SDK
  directamente desde el caso de uso.
- En Cloudflare, un efecto que no debe retrasar la respuesta se
  encadena con `waitUntil` del contexto de ejecución, desde el adaptador
  del puerto (comprueba en la versión instalada del adaptador cómo se
  obtiene). En Node, una cola.
- Si perder el efecto es inaceptable (emails de facturación), usa una
  tabla *outbox*: se escribe el mensaje en la misma transacción o lote y
  un proceso aparte lo envía.
- Los consumidores de colas y los cron son adaptadores de entrada
  (endpoint o handler de la plataforma) que llaman a un caso de uso con
  un actor de sistema.

## Errores

| Tipo | Clase base | Dónde se crea | Cómo sale |
|---|---|---|---|
| Regla de negocio | `DomainError` | Dominio | Action: `ActionResult` con `code`, `message` y `fieldErrors`. Endpoint: 422 con `code` |
| Otro tenant | `TenantAccessDeniedError` | `AccessPolicy` | Action: `code: 'not_found'`. Página y endpoint: 404 |
| Miembro sin permiso | `ForbiddenError` | `AccessPolicy` | Action: `code: 'forbidden'`. Página y endpoint: 403 |
| Sin sesión | — | Action / endpoint / página | `ActionError` `UNAUTHORIZED`, 401, o redirección a login |
| Acceso | `ForbiddenError` | `AccessPolicy` | Action: `FORBIDDEN` con mensaje genérico. Página y endpoint: 404 |
| No existe | `NotFoundError` (o de dominio) | Caso de uso | Action: `NOT_FOUND`. Página y endpoint: 404 |
| Validación de forma | — (Zod) | Borde (`input` de la action, `validate()`) | `isInputError` + `fields`, o 400 con `fieldErrors` |
| API externa | `HttpError` | Cliente HTTP | El adaptador lo traduce a error de dominio o de aplicación. Nunca llega al caso de uso |
| Inesperado | cualquier otro | — | Se registra en el log. Mensaje genérico. Nunca el stack al cliente |

Los errores de dominio y aplicación no conocen códigos HTTP ni
`ActionError`. La traducción la hace el adaptador de entrada
(`runAction`, `toResponse`, la página).

## Frontera isla / servidor

En Astro casi todo corre en el servidor (o en el build): el frontmatter
de los `.astro`, el middleware, las actions y los endpoints. Solo las
islas y los `<script>` llegan al navegador.

Cualquier módulo que una isla importe, aunque sea transitivamente, acaba
en el bundle del cliente. Un caso de uso que arrastre el cliente de base
de datos o una clave convierte la isla en un fallo de build o en una
filtración.

```text
Página (servidor)
    ↓ contenedor → caso de uso → DTO
Template / Organism (servidor, solo DTO)
    ↓ props serializadas
Isla (navegador: import type de su DTO + astro:actions + UI compartida)
    ↓ escribe
Action (servidor: comprueba locals.user → caso de uso)
```

Reglas:

1. Las islas nunca importan `domain/`, `infrastructure/`, casos de uso,
   puertos ni schemas. De `application/` solo `dto/**`, y con
   `import type`.
2. Las islas no importan `astro:db`, `astro:env/server`,
   `astro:content` ni el ORM. Sí pueden importar `astro:actions`.
3. Los DTO son la frontera: objetos planos, fechas en ISO.
4. Todo secreto va en `astro:env` con `context: 'server'`: importarlo
   desde el cliente falla en build. Eso protege los secretos, no la
   arquitectura; lo demás lo protege el lint.

## Modo de salida y prerender

Es el punto donde una arquitectura correcta en papel se comporta de
forma inesperada.

En una página prerenderizada el frontmatter se ejecuta **en tiempo de
build**, no por petición. El caso de uso corre una vez, contra la base
de datos y las APIs accesibles desde la máquina de build, con la hora
del build, y el resultado queda congelado en el HTML.

El middleware **también se ejecuta** en las rutas prerenderizadas,
durante el build, pero **sin petición real**: no hay cookies, cabeceras
de usuario ni sesión. Por eso el middleware del ejemplo deja
`locals.user = null` cuando la ruta se está prerenderizando, en vez de
intentar leer la sesión.

Consecuencias:

- Los repositorios deben poder funcionar en build, o la página no puede
  prerenderizarse. Una API que exige el token del usuario, no. Un
  binding de Cloudflare solo existe en runtime (comprueba en la versión
  instalada si el adaptador lo emula en build).
- Nada que dependa del usuario, la sesión, el tenant del usuario o la
  hora actual puede vivir en una página prerenderizada. Una regla con
  `clock.now()` en una página prerenderizada se evalúa con la hora del
  build.

Qué exige `prerender = false`, con precisión:

- Toda página que lee `locals.user`, cookies o datos por usuario.
- Toda página con un **formulario HTML sin JavaScript** que envía a una
  action (`action={actions.x}`) y lee el resultado con
  `Astro.getActionResult()`: la respuesta al POST la renderiza la propia
  página.
- Los endpoints dinámicos, si `output` es `'static'`.

Qué **no** lo exige: llamar a una action desde una isla. La action es
un endpoint que el servidor sirve siempre bajo demanda (necesita
adaptador), aunque la página que contiene la isla sea estática. Una
página de marketing prerenderizada puede tener una isla de suscripción
que llama a una action.

Criterio:

```text
Contenido y marketing                          → prerender
Catálogos que cambian poco                     → prerender + redeploy programado
Datos por usuario, sesión, formularios sin JS  → prerender = false
Islas que escriben por action                  → la página puede seguir prerenderizada
```

Desde Astro 5 se declara `output: 'static'` o `'server'` y se ajusta
ruta a ruta con `export const prerender`. El modo `hybrid` ya no existe.
Comprueba en la versión instalada.

## Caché

La caché es infraestructura:

- Respuestas de APIs externas: detrás de un puerto `Cache` que recibe el
  adaptador o el caso de uso; la implementación decide si es memoria,
  KV o nada.
- Cabeceras HTTP de caché: las pone el adaptador de entrada (página o
  endpoint), nunca `domain/` ni `application/`.
- Nunca se cachea una respuesta que dependa del actor sin incluirlo en
  la clave. Datos de un tenant: la clave incluye el tenant.

## APIs externas

Una API externa es un adaptador de salida como cualquier otro. Se parte
en dos piezas:

```text
infrastructure/http/
├── events-api-client.ts     # transporte: fetch, cabeceras, timeouts, reintentos
└── api-event-queries.ts     # adaptador: implementa el puerto y traduce
```

Reglas:

1. **El JSON del proveedor no cruza la frontera.** Se valida con un
   schema del wrapper y el mapper lo convierte a entidad o DTO dentro de
   `infrastructure/`. Si el proveedor renombra un campo, se toca un
   fichero.
2. **Los errores HTTP se traducen.** Un 404 del proveedor se convierte
   en `null` o en un error de dominio; un 500 en un error de
   infraestructura. El caso de uso no ve códigos de estado.
3. **Los timeouts y reintentos viven en el cliente**, no en el caso de
   uso ni en la página.
4. **Las claves llegan por el contenedor**, leídas de
   `shared/infrastructure/config/env.ts`. Nunca dentro del caso de uso.
5. El cliente HTTP es compatible con el runtime del adaptador
   (Cloudflare: `fetch` nativo, sin librerías que dependan de Node).

Si una feature consume datos externos y además tiene los suyos, son dos
adaptadores del mismo puerto o dos puertos distintos, según si
representan el mismo agregado.

## Content collections

Las content collections no son una capa aparte: son **otro adaptador de
lectura**.

```ts
// src/features/events/infrastructure/content/collection.ts
import { defineCollection } from 'astro:content'
import { glob } from 'astro/loaders'

import { v } from '@/shared/application/validation/validation'

export const eventsCollection = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './content/events' }),
  schema: v.object({ title: v.string(), startsAt: v.coerce.date(), draft: v.boolean().default(false) }),
})
```

```ts
// src/features/events/infrastructure/content/content-event-repository.ts
import { getCollection } from 'astro:content'

import type { EventRepository } from '@/features/events/domain/repositories/event-repository.type'
import { toEvent } from '@/features/events/infrastructure/content/event-content-mapper'

export class ContentEventRepository implements EventRepository {
  async listPublished() {
    const entries = await getCollection('events', (entry) => !entry.data.draft)
    return entries.map(toEvent)
  }
}
```

```ts
// src/content.config.ts — solo agrega
import { eventsCollection } from '@/features/events/infrastructure/content/collection'

export const collections = { events: eventsCollection }
```

### Orígenes de datos posibles

Todos son adaptadores del mismo puerto. El dominio no sabe de dónde
vienen los datos, y una feature puede cambiar de origen tocando solo su
`infrastructure/` y su contenedor.

| Origen | Cuándo se lee | Adaptador | Ejemplo |
|---|---|---|---|
| Carpeta de `.md`/`.mdx` | Build (o en cada petición en SSR, según la configuración) | `infrastructure/content/` con loader `glob` | un post por fichero |
| Carpeta de `.json`/`.yaml` (una entrada por fichero) | Build | `infrastructure/content/` con `glob({ pattern: '**/*.json' })` | un producto por fichero |
| Un único `.json`/`.yaml` con una lista | Build | `infrastructure/content/` con loader `file('./content/team.json')` | equipo, menú, FAQ |
| API externa leída en build | Build | loader propio de content collection que llama al cliente HTTP de `infrastructure/http/` | catálogo que cambia poco + redeploy programado |
| API externa leída en cada petición | Petición (SSR) | `infrastructure/http/` (cliente + adaptador del puerto) | precios, stock, datos del usuario |
| Base de datos propia o backend | Petición (SSR) | `infrastructure/persistence/` o gateway HTTP | topologías A, B, C |

```ts
// src/features/team/infrastructure/content/collection.ts
import { defineCollection } from 'astro:content'
import { file } from 'astro/loaders'

import { v } from '@/shared/application/validation/validation'

export const teamCollection = defineCollection({
  loader: file('./content/team.json'),
  schema: v.object({ id: v.string(), name: v.string(), role: v.string() }),
})
```

Criterio: si el dato puede quedar congelado hasta el siguiente build,
content collection (más rápido, sin runtime). Si tiene que estar al día
en cada visita o depende del usuario, adaptador HTTP en SSR. Una misma
web puede mezclar los dos por feature. Comprueba en la versión instalada
los nombres de los loaders (`glob`, `file`) y la API de loaders propios.

Notas:

- El schema de la colección es **validación de infraestructura** (datos
  que entran del exterior), no el dominio. Se escribe con `v` del
  wrapper; comprueba en la versión instalada que `defineCollection`
  acepta ese schema (debe, si el wrapper usa la Zod de Astro).
- Las colecciones son de solo lectura. Una feature con escrituras
  necesita además un repositorio real.
- `getCollection()` y `getEntry()` solo se llaman desde
  `infrastructure/content/`. Nunca desde una página ni un componente.

## Comunicación entre features

Una feature **puede** importar:

- cualquier cosa de `shared/` (salvo `shared/testing` en producción);
- de otra feature, **solo su `application/`** (casos de uso, DTO,
  puertos).

Una feature **no puede** importar de otra su `domain/`,
`infrastructure/` ni `presentation/`. Un organism de `billing` no compone
un `project-card.astro`: si hace falta en dos features, pertenece a
`shared/`.

Cuando una feature necesita datos de otra:

1. Define en la feature que consume un puerto con lo que necesita
   (`WorkspacePlanReader`).
2. Implementa el adaptador en su `infrastructure/`, llamando a la capa
   `application/` de la otra feature.
3. Conéctalo en su contenedor.

En persistencia, la trampa habitual son las relaciones del ORM entre
tablas de features distintas. Guarda el id y resuelve el otro agregado
por su caso de uso.

Cuando el acoplamiento molesta, desacopla con eventos de dominio
publicados después de confirmar. El bus se introduce con el primer caso
real, no antes.

### Cuándo crear una feature nueva

Una feature es un área de negocio con vocabulario y ciclo de vida
propios, no una tabla ni una página. Señales: tiene sus propias reglas,
sus propios permisos, y podría tener su propia pantalla de gestión.
Features transversales habituales: `identity`, `workspaces` (tenant,
miembros, invitaciones, roles), `billing`, `notifications`.

---

# Parte 5 — Topologías

## Topología A — Astro es el dueño

Todo lo descrito en las partes 2 a 4. Monolito modular: cada feature es
un módulo con fronteras verificadas por el linter, pensado para que
pueda extraerse a un servicio sin reescribir su dominio.

## Topología B — Backend propio separado

Astro es interfaz y BFF. El backend es dueño de datos, reglas y
autorización, y sigue su propio documento de arquitectura.

```text
src/features/<feature>/
├── application/
│   ├── ports/<feature>-gateway.type.ts    # contrato con el backend
│   ├── dto/
│   └── schemas/                           # validación en el borde de Astro
├── infrastructure/
│   ├── http/backend-<feature>-gateway.ts  # fetch al backend
│   ├── in-memory/fake-<feature>-gateway.ts
│   ├── actions/
│   └── di/<feature>-container.ts
└── presentation/
```

Reglas específicas:

1. **Sin `domain/` en Astro.** Las reglas viven en el backend.
2. **Sin casos de uso que solo reenvían.** Actions y páginas usan el
   gateway del contenedor directamente. Solo se crea un caso de uso en
   Astro si **orquesta** varias llamadas (BFF).
3. **El backend autentica al usuario, no solo a Astro.** El gateway
   envía la identidad del usuario (su token de sesión o un token firmado
   de corta duración), y el backend autoriza con ella. Un secreto
   compartido entre servicios autentica al servicio, no al usuario.
4. **El backend comprueba la pertenencia al tenant** en cada petición.
5. **Contrato tipado**: OpenAPI generado por el backend y tipos
   generados en Astro, o un paquete de schemas compartido si el backend
   es TypeScript. El backend no importa código de `src/`.
6. El gateway traduce los errores del backend a
   `DomainError`/`ApplicationError` con el `code` del backend, para que
   `runAction` y `toResponse` funcionen igual.
7. Si Astro y el backend corren en Cloudflare, usa service bindings en
   vez de salir a internet (por petición, como los demás bindings).
8. Las actions siguen comprobando `locals.user`: aunque el backend
   autorice, no se le reenvían peticiones anónimas a operaciones
   privadas.

## Topología C — BaaS

Como A, con los repositorios y consultas implementados sobre el SDK
usando la sesión del usuario (el cliente del SDK se construye por
petición con las cookies de esa petición). Añade:

- RLS obligatoria en todas las tablas con datos de un tenant.
- `AccessPolicy` sigue existiendo en la aplicación. RLS es la segunda
  barrera, no la única.
- La clave de servicio (que salta RLS) solo se usa en adaptadores de
  sistema (cron, webhooks), nunca con peticiones de usuario, y solo se
  lee en `env.ts`.

## Topología D — Sin datos propios

El sitio vive de APIs externas y content collections. Suele ser
estático o casi.

```text
src/features/events/
├── domain/                                # solo si hay reglas de transformación
│   ├── events.constants.ts
│   ├── entities/event.ts                  # isUpcoming(now)
│   └── repositories/event-repository.type.ts
├── application/
│   ├── use-cases/list-upcoming-events.ts  # aplica la regla con el Clock
│   └── dto/event-dto.type.ts
├── infrastructure/
│   ├── content/                           # o http/, según la fuente
│   │   ├── collection.ts
│   │   └── content-event-repository.ts
│   ├── in-memory/in-memory-event-repository.ts
│   └── di/events-container.ts
└── presentation/
```

Reglas específicas:

1. Sin base de datos, sin `db/`, sin ORM.
2. Sin usuarios, no hay middleware de auth, `AccessPolicy` ni actions
   privadas. Si hay un formulario (contacto, newsletter), es una action
   pública que valida y reenvía a un tercero por un puerto
   (`NewsletterProvider`), con protección anti abuso en el adaptador.
3. Las lecturas sin regla no llevan caso de uso: la página usa el puerto
   de consultas del contenedor. Las que tienen una regla de
   transformación la aplican en el dominio a través de un caso de uso.
4. La regla que usa la hora actual en una página prerenderizada se
   evalúa en el build. Decide explícitamente: `prerender = false`,
   redeploy programado o filtrado en el cliente; y anótalo.
5. El contenedor sigue siendo por petición (o por render en build):
   `get<Feature>Module(locals)`.

Ejemplo de regla: "un evento cuya fecha ya ha pasado no aparece como
próximo".

```ts
// src/features/events/domain/entities/event.ts (fragmento)
isUpcoming(now: Date): boolean {
  return this.state.startsAt.getTime() >= now.getTime()
}
```

---

# Parte 6 — Tests

La ventaja de esta arquitectura es probar reglas sin base de datos, sin
red y sin Astro. Los tests se escriben donde hay algo que puede fallar.

| Qué | Obligatorio | Cómo |
|---|---|---|
| Cada regla de dominio (entidad, value object, servicio) | Sí | Test unitario puro, sin dobles |
| Cada caso de uso | Sí: **como mínimo el caso de acceso denegado** (si hay usuarios) | Dobles en memoria de los puertos |
| Casos de uso con lógica (orquestación, varias reglas) | Sí: camino feliz y cada rechazo | Dobles en memoria |
| Repositorios y consultas reales | Sí, cuando haya base de datos local | Test de contrato compartido con el doble en memoria (`*.int.test.ts`) |
| Adaptadores de APIs externas y gateways (B) | Sí | `fetch` simulado o respuestas grabadas: mapeo y traducción de errores |
| Adaptadores de content collections | Recomendado | Mapper probado con entradas de ejemplo |
| `runAction` / `toResponse` | Sí | Test unitario de la traducción |
| Componentes `.astro` | Opcional | Container API sobre Vitest, con DTO de ejemplo |
| Flujos críticos de extremo a extremo | Recomendado | Pocos: login, la operación principal |
| Casos de uso que solo reenvían | — | No deberían existir |

```ts
// src/features/projects/application/use-cases/rename-project.test.ts
import { describe, expect, it } from 'vitest'

import { memberOf, outsider } from '@/shared/testing/actors'
import { FakeAccessPolicy } from '@/shared/testing/fake-access-policy'
import { FixedClock } from '@/shared/testing/fixed-clock'
import { ForbiddenError } from '@/shared/application/errors/forbidden-error'
import { Project } from '@/features/projects/domain/entities/project'
import { ProjectArchivedError } from '@/features/projects/domain/errors/project-archived-error'
import { PROJECT_PERMISSION } from '@/features/projects/domain/project.constants'
import { ProjectName } from '@/features/projects/domain/value-objects/project-name'
import { InMemoryProjectRepository } from '@/features/projects/infrastructure/in-memory/in-memory-project-repository'
import { RenameProject } from '@/features/projects/application/use-cases/rename-project'

const clock = new FixedClock(new Date('2026-01-01T00:00:00Z'))

function setup() {
  const projects = new InMemoryProjectRepository()
  const access = new FakeAccessPolicy({ 'ws-1': { [memberOf.userId]: [PROJECT_PERMISSION.update] } })
  projects.seed(Project.create({ id: 'p-1', workspaceId: 'ws-1', name: ProjectName.create('Viejo'), now: clock.now() }))
  return { projects, useCase: new RenameProject(projects, access, clock) }
}

describe('RenameProject', () => {
  it('renombra el proyecto', async () => {
    const { useCase } = setup()
    const result = await useCase.execute(memberOf, { workspaceId: 'ws-1', projectId: 'p-1', name: 'Nuevo' })
    expect(result.name).toBe('Nuevo')
  })

  it('rechaza a un usuario sin acceso al workspace', async () => {
    const { useCase } = setup()
    await expect(
      useCase.execute(outsider, { workspaceId: 'ws-1', projectId: 'p-1', name: 'Nuevo' }),
    ).rejects.toBeInstanceOf(ForbiddenError)
  })

  it('rechaza renombrar un proyecto archivado', async () => {
    const { projects, useCase } = setup()
    const project = await projects.findById('ws-1', 'p-1')
    project!.archive(clock.now())
    await projects.save(project!)

    await expect(
      useCase.execute(memberOf, { workspaceId: 'ws-1', projectId: 'p-1', name: 'Nuevo' }),
    ).rejects.toBeInstanceOf(ProjectArchivedError)
  })
})
```

**Test de contrato**: `project-repository.contract.ts` exporta una
función que recibe una fábrica de repositorio y define los tests. Se
ejecuta contra `InMemoryProjectRepository` en los unitarios y contra el
adaptador real en los de integración (D1 local, SQLite o la base de
datos de desarrollo). Si el doble pasa y el real falla, el puerto está
mal definido o el doble miente. Con D1, incluye en el contrato la
escritura condicional: que "no aplicado" se devuelve cuando la
condición no se cumple.

**Componentes**: la Container API de Astro renderiza un `.astro` a
string sobre Vitest, sin servidor. Como los componentes reciben DTO, no
necesitan base de datos:

```ts
// Comprueba en la versión instalada el nombre del export (experimental_AstroContainer).
import { experimental_AstroContainer as AstroContainer } from 'astro/container'

const container = await AstroContainer.create()
const html = await container.renderToString(ProjectCard, { props: { project: dto } })
```

Para tests que importan módulos `astro:*` (componentes, actions), Vitest
se configura con `getViteConfig` de `astro/config` (comprueba en la
versión instalada). Los tests de dominio y aplicación no lo necesitan.

**Actions**: su lógica propia es poca (comprobar `locals.user` y
traducir errores). Se cubre con el test de `runAction`, los tests
del caso de uso y un flujo de extremo a extremo. No se prueba el
cableado de `defineAction`.

---

# Parte 7 — Primer slice

## Topología A o C

Con la feature que haya dado el usuario (o `projects` como ejemplo),
crea con contenido real:

**Dominio** (camino de dominio para la escritura)
1. La entidad con `create`, `rehydrate`, `toState` y **el método que
   aplica la regla** de la escritura. Sus tipos en `<entidad>.type.ts` y
   sus límites, estados, permisos y códigos de error en
   `<feature>.constants.ts`.
2. Los value objects que la regla necesite, y ninguno más.
3. Los errores de dominio de esa regla.
4. El puerto del repositorio, con el tenant en cada método.

**Aplicación**
5. El caso de uso de escritura: autoriza, carga, aplica la regla, guarda
   y devuelve el DTO.
6. El puerto de consultas y el caso de uso de lectura (camino CRUD).
7. Schema de entrada (con el wrapper), DTO de entrada y salida, mapper
   entidad → DTO.

**Infraestructura**
8. Adaptador de repositorio y de consultas sobre el ORM, con su mapper
   de persistencia y la migración de la tabla (con columna de tenant
   indexada). Si el motor no tiene transacciones interactivas y la regla
   depende del estado leído, la escritura es condicional.
9. Dobles en memoria del repositorio y de las consultas.
10. Contenedor de la feature, por petición.
11. Action de la escritura (o el endpoint de la entrada elegida), que
    comprueba `locals.user`, y su agregación en `src/actions/index.ts`.

**Presentación y rutas**
12. Página `prerender = false` que ejecuta la lectura y pasa DTO a un
    template u organism.
13. Formulario de la escritura: isla que llama a la action y muestra
    `fields` y `message`, o formulario HTML con
    `Astro.getActionResult()` si no hay framework de islas.

**Shared** — solo lo que el slice use:
14. `env.ts`, `app-config.ts`, `env.schema` en `astro.config.mjs`,
    wrapper de validación, `input.constants.ts`, cliente de base de
    datos (`getDb(locals)`), `perRequest`, `DomainError`,
    `ApplicationError`, `ForbiddenError`, `NotFoundError`,
    `runAction` (y `toResponse` si hay endpoints), `logger`, `Clock`
    con `systemClock`.
15. `Actor`, `src/env.d.ts`, `src/middleware.ts` con `resolveActor()`
    sobre la librería de auth elegida (sin leer la sesión al
    prerenderizar), `AccessPolicy` con su adaptador sobre la tabla de
    membresías, y el mapa rol → permisos. Si es multi-tenant, la tabla de
    membresías forma parte del slice.
16. Las primitivas de UI que use el formulario, en
    `shared/presentation/ui/` (y su versión de isla si la hay).
17. `shared/testing`: `FixedClock`, `FakeAccessPolicy`, actores de
    prueba.

**Tests**
18. Test de la regla en la entidad o el value object.
19. Tests del caso de uso de escritura: camino feliz, regla violada y
    acceso denegado.
20. Test del caso de uso de lectura: acceso denegado.
21. Test de contrato del repositorio, contra el doble (y contra el real
    si hay base de datos local).
22. Test de `runAction`.

**Configuración**
23. Alias `@/`, ESLint con `eslint-plugin-astro` y las fronteras del
    apéndice A (comprobadas con imports prohibidos), runner de tests,
    `astro check`, y `astro build` pasando.

`UnitOfWork` solo entra en el slice si la escritura toca más de un
agregado o depende de otros datos.

## Topología B

En Astro:
1. Puerto de gateway, DTO y schemas de la feature.
2. Adaptador HTTP que envía la identidad del usuario y traduce errores.
3. Doble en memoria del gateway.
4. Contenedor por petición, action (que comprueba `locals.user`) y
   página.
5. Middleware con `resolveActor()` y el mecanismo para reenviar la
   identidad al backend.
6. Tests del adaptador HTTP con `fetch` simulado.

En el backend, el slice equivalente según su propio documento. Si el
backend es un proyecto aparte, dilo y no lo crees desde aquí.

## Topología D

Con la feature que haya dado el usuario (o `events` como ejemplo):
1. Entidad con el método de la regla de transformación
   (`isUpcoming(now)`), constantes y tipos.
2. Puerto del repositorio de lectura.
3. Caso de uso de lectura que aplica la regla con el `Clock`, y su DTO y
   mapper.
4. Adaptador sobre la content collection o la API externa (cliente +
   adaptador + schema de la respuesta con el wrapper), y su agregación en
   `src/content.config.ts` si es una colección.
5. Doble en memoria.
6. Contenedor.
7. Página que ejecuta el caso de uso y pinta la lista, con la decisión
   de prerender explícita y justificada.
8. Tests: la regla (evento pasado / futuro / justo ahora) y el caso de
   uso con `FixedClock`; el mapper del adaptador con datos de ejemplo.
9. Configuración: igual que en A, sin base de datos ni auth.

---

# Parte 8 — Escalar

Lo que hace que esta estructura crezca sin reescribirse:

- **Features independientes con fronteras verificadas.** Añadir la
  décima feature cuesta lo mismo que la segunda.
- **Lectura y escritura separadas desde el principio.** Las consultas
  pesadas se optimizan (índices, vistas, caché en KV) sin tocar el
  dominio.
- **Contenedor por feature y por petición.** Cambiar un adaptador (otro
  ORM, otro proveedor, de Node a Cloudflare) es cambiar el contenedor y
  `getDb`.
- **Fuentes intercambiables.** Una feature que empieza en una content
  collection pasa a una API o a una base de datos cambiando el adaptador
  del puerto.
- **Salida hacia topología B.** Una feature de A se extrae a un servicio
  moviendo `domain/`, `application/` y `persistence/` al backend y
  sustituyendo en Astro su contenedor por un gateway. La interfaz y las
  actions no cambian.
- **Prerender por ruta.** Lo que no depende del usuario se prerenderiza;
  lo demás, bajo demanda. La arquitectura no cambia.
- **Efectos fuera de la petición.** Emails, webhooks y procesos largos
  van a colas desde el primer día en que aparezcan.

Lo que **no** hace falta para escalar y no se introduce por adelantado:
microservicios, buses de comandos, CQRS con modelos separados, event
sourcing, un contenedor de inyección de dependencias con reflexión.

---

# Apéndice A — Fronteras con ESLint

## Opción A: `no-restricted-imports`

Requisitos: `eslint-plugin-astro` configurado para que los `.astro` se
analicen (y el parser del framework de islas si son `.vue` o
`.svelte`).

Detalle importante de ESLint flat config: si un fichero coincide con
dos bloques que configuran la misma regla, **gana el último y no se
combinan**. Por eso cada capa tiene un bloque propio que **no se solapa**
con los demás (islas y resto de presentación se separan con `ignores`;
infraestructura de features y compartida van en bloques distintos) y
lleva su lista completa.

```js
// eslint.config.mjs — añadir después de la configuración de eslint-plugin-astro
const FRAMEWORK = ['astro', 'astro/*', 'astro:*', 'react', 'react/*', 'react-dom', 'react-dom/*', 'preact', 'preact/*', 'svelte', 'svelte/*', 'vue']
const ORM = ['drizzle-orm', 'drizzle-orm/*', '@prisma/*', 'astro:db']
const ASTRO_SERVER = ['astro:db', 'astro:env/server', 'astro:content', 'astro:middleware']
const TESTING = ['@/shared/testing/**', '@/features/*/infrastructure/in-memory/**']
const TESTS = ['**/*.test.ts', '**/*.test.tsx', '**/*.contract.ts']

const ISLANDS = 'src/features/*/presentation/islands/**'
const VALIDATION_WRAPPER = 'src/shared/application/validation/**'

// Requiere ESLint >= 9 (propiedad `regex`). Si no está disponible, elimina esta entrada.
const NO_DEEP_RELATIVE = { regex: '^(\\.\\./){2,}', message: 'Entre capas, importa con el alias @/.' }
const NO_ZOD = {
  group: ['zod', 'zod/*', 'astro/zod', 'astro:schema'],
  message: 'Usa el wrapper @/shared/application/validation/validation.',
}
// El `z` que reexporta astro:content también es Zod.
const NO_ZOD_PATHS = [{ name: 'astro:content', importNames: ['z'], message: 'Usa `v` del wrapper de validación.' }]
const NO_VALIDATION_WRAPPER = {
  group: ['@/shared/application/validation/**'],
  message: 'domain/ no valida forma: usa value objects.',
}

const restrict = (files, patterns, extraIgnores = []) => ({
  files,
  ignores: [...TESTS, VALIDATION_WRAPPER, ...extraIgnores],
  rules: {
    'no-restricted-imports': ['error', { paths: NO_ZOD_PATHS, patterns: [...patterns, NO_ZOD, NO_DEEP_RELATIVE] }],
  },
})

export default [
  // ...configuración de eslint-plugin-astro

  // 1. Dominio: TypeScript puro. Sin framework, ORM, Zod ni wrapper.
  restrict(['src/features/*/domain/**/*.ts', 'src/shared/domain/**/*.ts'], [
    {
      group: [
        '@/features/*/application/**', '@/features/*/infrastructure/**', '@/features/*/presentation/**',
        '@/shared/application/**', '@/shared/infrastructure/**', '@/shared/presentation/**',
      ],
      message: 'domain/ solo depende de domain/.',
    },
    { group: [...FRAMEWORK, ...ORM, ...TESTING], message: 'domain/ es TypeScript puro: sin Astro, framework ni ORM.' },
    NO_VALIDATION_WRAPPER,
  ]),

  // 2. Aplicación: sin infraestructura, presentación, Astro ni ORM.
  restrict(['src/features/*/application/**/*.ts', 'src/shared/application/**/*.ts'], [
    {
      group: ['@/features/*/infrastructure/**', '@/features/*/presentation/**', '@/shared/infrastructure/**', '@/shared/presentation/**'],
      message: 'application/ no depende de infrastructure/ ni de presentation/.',
    },
    { group: [...FRAMEWORK, ...ORM, ...TESTING], message: 'application/ no depende de Astro, del framework ni del ORM.' },
  ]),

  // 3. Infraestructura de features: los secretos llegan por shared/infrastructure/config.
  restrict(['src/features/*/infrastructure/**/*.ts'], [
    { group: ['@/features/*/presentation/**', '@/shared/presentation/**'], message: 'infrastructure/ no depende de presentation/.' },
    { group: ['astro:env/server'], message: 'Lee la configuración de @/shared/infrastructure/config.' },
    { group: TESTING, message: 'Los dobles solo se usan en tests.' },
  ]),

  // 4. Infraestructura compartida.
  restrict(['src/shared/infrastructure/**/*.ts'], [
    { group: ['@/features/**'], message: 'shared/infrastructure no conoce features.' },
    { group: ['@/shared/presentation/**'], message: 'infrastructure/ no depende de presentation/.' },
    { group: TESTING, message: 'Los dobles solo se usan en tests.' },
  ]),

  // 5. Presentación de servidor (.astro): solo DTO, nunca el contenedor.
  restrict(['src/features/*/presentation/**/*.{ts,astro}'], [
    { group: ['@/features/*/domain/**', '@/shared/domain/**'], message: 'La presentación recibe DTO, no entidades.' },
    {
      group: ['@/features/*/application/**', '!@/features/*/application/dto/**', '@/shared/application/ports/**'],
      message: 'La presentación solo importa DTO de application/.',
    },
    {
      group: ['@/features/*/infrastructure/**', '@/shared/infrastructure/**'],
      message: 'Organisms y templates no llaman al contenedor: reciben DTO de la página.',
    },
    { group: [...ASTRO_SERVER, ...ORM, ...TESTING], message: 'La presentación no accede a datos.' },
  ], [ISLANDS]),

  // 6. Islas: se envían al navegador.
  restrict([`${ISLANDS}/*.{ts,tsx,jsx,vue,svelte}`], [
    { group: ['@/features/*/domain/**', '@/shared/domain/**'], message: 'Las islas no conocen el dominio.' },
    {
      group: ['@/features/*/application/**', '!@/features/*/application/dto/**', '@/shared/application/**'],
      message: 'Las islas solo importan el tipo de sus DTO de application/.',
    },
    { group: ['@/features/*/infrastructure/**', '@/shared/infrastructure/**'], message: 'Esto acabaría en el bundle del cliente.' },
    { group: ['@/features/*/presentation/*/*.astro', '@/shared/presentation/**/*.astro'], message: 'Una isla no puede usar componentes .astro.' },
    { group: [...ASTRO_SERVER, ...ORM, ...TESTING], message: 'Código de servidor en una isla.' },
  ]),

  // 7. UI compartida: genérica.
  restrict(['src/shared/presentation/**/*.{ts,tsx,astro}'], [
    { group: ['@/features/**'], message: 'shared/presentation es genérico: no conoce features.' },
    { group: ['@/shared/domain/**', '@/shared/infrastructure/**', ...ASTRO_SERVER, ...ORM, ...TESTING], message: 'shared/presentation solo pinta.' },
  ]),

  // 8. Páginas y endpoints: adaptadores de entrada.
  restrict(['src/pages/**/*.{ts,astro}'], [
    { group: ['@/features/*/domain/**'], message: 'Las rutas usan casos de uso, no el dominio.' },
    {
      group: ['@/features/*/infrastructure/**', '!@/features/*/infrastructure/di/**'],
      message: 'Las rutas solo usan el contenedor de la feature.',
    },
    { group: ['astro:db', 'astro:content', 'astro:env/server', ...ORM, ...TESTING], message: 'Las rutas no acceden a datos ni a secretos.' },
  ]),

  // 9. Convenciones de Astro que solo agregan.
  restrict(['src/middleware.ts', 'src/middleware/**/*.ts', 'src/actions/**/*.ts', 'src/content.config.ts'], [
    { group: ['@/features/*/domain/**', '@/features/*/presentation/**'], message: 'Los puntos de entrada de Astro solo agregan y delegan.' },
    { group: [...ORM, ...TESTING], message: 'Los puntos de entrada de Astro no acceden a datos.' },
  ]),
]
```

Notas:

- El wrapper de validación queda fuera de todos los bloques porque es
  el único fichero autorizado a importar Zod. Mantenlo pequeño: sin
  lógica de negocio.
- Las islas pueden importar `astro:actions`: no está en
  `ASTRO_SERVER`.
- El bloque 5 cubre también los `.ts` auxiliares de presentación que no
  son islas; si un `.ts` lo usa una isla, va dentro de `islands/`.
- Los globs con `!` (negación) dentro de `group` siguen la sintaxis de
  `no-restricted-imports` de ESLint 9; compruébalo en la versión
  instalada.
- Lo que esta opción **no** verifica: que una feature no importe el
  `domain/` de otra (con alias no se distingue la propia de las ajenas),
  ni que `getCollection()` solo se use en `infrastructure/content/`
  dentro de la infraestructura. Para lo primero está la opción B; lo
  segundo es una regla de `AGENTS.md`.

Tras configurarlo: añade un import prohibido a propósito en una isla y
otro en el dominio, comprueba que `lint` falla y quítalos.

## Opción B: `eslint-plugin-boundaries`

Verifica también las fronteras entre features. Define un elemento por
capa capturando el nombre de la feature. **El orden importa**: los
elementos más específicos (`feature-islands`, `feature-actions`,
`feature-di`) van antes que los genéricos de su capa, o caerían en el
tipo genérico.

```js
// Fragmento de settings. Comprueba en la versión instalada del plugin la
// forma de `pattern`, `mode` y `capture`.
'boundaries/elements': [
  { type: 'feature-islands',        pattern: 'src/features/*/presentation/islands/**/*', mode: 'full', capture: ['feature'] },
  { type: 'feature-actions',        pattern: 'src/features/*/infrastructure/actions/**/*', mode: 'full', capture: ['feature'] },
  { type: 'feature-di',             pattern: 'src/features/*/infrastructure/di/**/*', mode: 'full', capture: ['feature'] },
  { type: 'feature-domain',         pattern: 'src/features/*/domain/**/*', mode: 'full', capture: ['feature'] },
  { type: 'feature-dto',            pattern: 'src/features/*/application/dto/**/*', mode: 'full', capture: ['feature'] },
  { type: 'feature-application',    pattern: 'src/features/*/application/**/*', mode: 'full', capture: ['feature'] },
  { type: 'feature-infrastructure', pattern: 'src/features/*/infrastructure/**/*', mode: 'full', capture: ['feature'] },
  { type: 'feature-presentation',   pattern: 'src/features/*/presentation/**/*', mode: 'full', capture: ['feature'] },
  { type: 'shared-validation',      pattern: 'src/shared/application/validation/**/*', mode: 'full' },
  { type: 'shared-domain',          pattern: 'src/shared/domain/**/*', mode: 'full' },
  { type: 'shared-application',     pattern: 'src/shared/application/**/*', mode: 'full' },
  { type: 'shared-infrastructure',  pattern: 'src/shared/infrastructure/**/*', mode: 'full' },
  { type: 'shared-presentation',    pattern: 'src/shared/presentation/**/*', mode: 'full' },
  { type: 'shared-testing',         pattern: 'src/shared/testing/**/*', mode: 'full' },
  { type: 'pages',                  pattern: 'src/pages/**/*', mode: 'full' },
  // Corregido respecto a la v1: el patrón `src/{actions,middleware,content.config}*/**/*`
  // no casaba con `src/middleware.ts` ni con `src/content.config.ts`, que son ficheros.
  { type: 'entrypoints', pattern: ['src/middleware.ts', 'src/middleware/**/*', 'src/actions/**/*', 'src/content.config.ts'], mode: 'full' },
],
```

Reglas de `element-types` (con `default: 'disallow'`):

- `feature-domain` → su propio `feature-domain` y `shared-domain`.
- `feature-dto` y `feature-application` → su propio `feature-domain`,
  cualquier `feature-application`/`feature-dto`, `shared-domain`,
  `shared-application`, `shared-validation`.
- `feature-infrastructure`, `feature-actions`, `feature-di` → su propia
  feature salvo `presentation`, cualquier `feature-application`,
  `shared-domain`, `shared-application`, `shared-validation`,
  `shared-infrastructure`.
- `feature-presentation` → su propio `feature-dto`, su
  `feature-presentation`, sus `feature-islands`, `shared-presentation`.
- `feature-islands` → su propio `feature-dto` (solo tipos), sus
  `feature-islands`, `shared-presentation` (versión de isla de las
  primitivas).
- `pages` → `feature-di`, `feature-dto`, `feature-presentation`,
  `shared-application`, `shared-infrastructure`, `shared-presentation`.
- `entrypoints` → `feature-actions`, `feature-infrastructure`
  (colecciones), `shared-infrastructure`.
- `shared-domain` → `shared-domain`; `shared-application` →
  `shared-domain`, `shared-application`, `shared-validation`;
  `shared-infrastructure` → lo anterior más `shared-infrastructure`;
  `shared-presentation` → `shared-presentation`.
- `shared-testing` y ficheros de test → sin restricciones.

Reglas de dependencias externas:

- `feature-domain`, `shared-domain` → sin `astro`, `astro:*`, framework
  de islas, ORM ni Zod (`zod`, `astro/zod`, `astro:schema`).
- `feature-application`, `shared-application` → sin `astro`, `astro:*`,
  framework de islas ni ORM, ni Zod salvo `shared-validation`.
- `feature-islands` → sin `astro:db`, `astro:env/server`,
  `astro:content`, `astro:middleware` ni ORM.

La sintaxis de las plantillas de captura **cambia entre versiones del
plugin** (`${from.feature}` en las antiguas, `{{ from.feature }}` en las
nuevas), igual que el nombre de algunas reglas y opciones. Escribe la
configuración según la documentación de la versión instalada y
verifícala con imports prohibidos (una isla que importa un caso de uso,
una feature que importa el dominio de otra). Empieza en `warn` si se
aplica sobre código existente. La regla de las islas es la que más valor
aporta en Astro.

---

# Apéndice B — Plantilla de `AGENTS.md`

Copia el contenido entre los marcadores a `AGENTS.md` en la raíz del
proyecto.

<!-- PLANTILLA AGENTS.md — INICIO -->

# AGENTS.md — Astro (DDD + Hexagonal + Feature-first)

Arquitectura de referencia: `docs/architecture.md`.
Este archivo manda. Si algo se contradice, gana este archivo.
Antes de usar una API de Astro, consulta la documentación de la versión
instalada.

## Decisiones tomadas

| Decisión | Opción |
|---|---|
| Topología | {{TOPOLOGIA}} |
| Adaptador | {{ADAPTADOR}} |
| Persistencia | {{PERSISTENCIA}} ({{MOTOR}}, transacciones interactivas: {{TX}}) |
| Escrituras | {{ESCRITURAS}} |
| Framework de islas | {{ISLAS}} |
| Estilos | {{ESTILOS}} |
| Tenancy | {{TENANCY}} (tenant: `{{TENANT}}`) |
| Autenticación | {{AUTH}} |
| Fronteras | {{LINTER}} |
| Tests | {{TESTS}} |

Si alguna cambia, actualiza este archivo en el mismo commit.

## Comandos

```bash
{{CMD_LINT}}        # linter y fronteras
{{CMD_TYPECHECK}}   # astro check
{{CMD_TEST}}        # tests
{{CMD_BUILD}}       # astro build
```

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

[SOLO SI TOPOLOGIA = A o C]
```text
src/features/<feature>/
├── domain/                    # solo si la feature tiene reglas
│   ├── <feature>.constants.ts
│   ├── entities/
│   ├── value-objects/
│   ├── repositories/
│   └── errors/
├── application/
│   ├── use-cases/             # con sus *.test.ts al lado
│   ├── ports/
│   ├── dto/
│   ├── schemas/
│   └── mappers/
├── infrastructure/
│   ├── persistence/
│   ├── in-memory/
│   ├── http/                  # solo si consume una API
│   ├── content/               # solo si usa una colección
│   ├── actions/
│   └── di/
└── presentation/
    ├── atoms/ molecules/ organisms/ templates/
    └── islands/
```
[/SOLO SI]

[SOLO SI TOPOLOGIA = B]
```text
src/features/<feature>/
├── application/
│   ├── ports/<feature>-gateway.type.ts
│   ├── dto/
│   └── schemas/
├── infrastructure/
│   ├── http/backend-<feature>-gateway.ts
│   ├── in-memory/fake-<feature>-gateway.ts
│   ├── actions/
│   └── di/
└── presentation/
```
Sin `domain/` en Astro: las reglas viven en el backend.
[/SOLO SI]

[SOLO SI TOPOLOGIA = D]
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
[/SOLO SI]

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

[SOLO SI AUTH ≠ Ninguna]
23. El middleware resuelve la identidad en `locals.user` y no lee la
    sesión al prerenderizar. **No es la barrera de seguridad.**
24. Actions y endpoints son públicos: se pueden llamar con un POST
    directo. Todos comprueban `locals.user` antes de usarlo y fallan si
    es `null` (`UNAUTHORIZED` / 401). Las páginas privadas redirigen a
    login.
25. El identificador de tenant que llega por URL, cookie o formulario
    **no es confiable**. Seleccionar un tenant no es tener acceso.
26. Todo caso de uso que recibe un identificador de tenant llama a
    `AccessPolicy.assertCan(actor, tenantId, 'recurso.accion')` antes de
    leer o escribir. También en lecturas.
27. Todo método de repositorio y de consultas recibe y filtra por el
    identificador de tenant.
28. Un actor que no pertenece al tenant recibe 404
    (`TenantAccessDeniedError`); un miembro sin el permiso recibe 403
    (`ForbiddenError`). En páginas, endpoints y `ActionResult`.
29. Los tokens de acceso público (invitaciones, enlaces) se guardan
    hasheados.
[/SOLO SI]

[SOLO SI TOPOLOGIA = B]
30. El backend autentica al **usuario** (Astro le reenvía su identidad)
    y comprueba la pertenencia al tenant en cada petición. Un secreto
    compartido entre servicios no sustituye a la identidad del usuario.
31. El backend no importa código de este repositorio. El contrato es
    OpenAPI o un paquete de schemas compartido.
[/SOLO SI]

[SOLO SI TOPOLOGIA = C]
30. RLS obligatorio en toda tabla con datos de un tenant. La clave de
    servicio solo en adaptadores de sistema (cron, webhooks).
[/SOLO SI]

[SOLO SI ADAPTADOR = Cloudflare]
32. El runtime no tiene todas las APIs de Node: nada de `fs`, `path` ni
    librerías que dependan de ellas en `infrastructure/`. Los bindings
    (D1, KV, R2) se obtienen por petición desde los `locals`, dentro de
    `getDb(locals)` o del contenedor.
[/SOLO SI]

## Consistencia

[SOLO SI PERSISTENCIA ≠ Ninguna]
- Operaciones que escriben varias filas o dependen de datos leídos antes
  van dentro de `UnitOfWork.run`, usando los repositorios que recibe.
- La unicidad se garantiza con restricciones `UNIQUE` y el adaptador la
  traduce a error de dominio.
[/SOLO SI]
[SOLO SI TX = no]
- Este motor no tiene transacciones interactivas: las reglas que
  dependen de otros datos se expresan en el repositorio como una
  escritura condicional atómica o un lote atómico, documentado en el
  puerto, y el caso de uso traduce "no aplicado" a error de dominio.
[/SOLO SI]
- Emails, webhooks y colas se lanzan después de confirmar, por un
  puerto.

## Entrada

[SOLO SI ESCRITURAS = Astro Actions]
- Lectura en páginas llamando al contenedor. Escritura con Astro Actions
  en `infrastructure/actions/`, agregadas en `src/actions/index.ts`, que
  comprueban `locals.user` y traducen errores con `runAction`.
- `src/pages/api/` solo para webhooks, cron, callbacks de auth y colas.
[/SOLO SI]

[SOLO SI ESCRITURAS = Endpoints]
- Las escrituras van por endpoints en `src/pages/api/`. Comprueban
  `locals.user`, validan con `validate()`, delegan en el caso de uso y
  traducen errores con `toResponse`.
[/SOLO SI]

[SOLO SI ESCRITURAS = Ambas]
- Actions para el propio sitio, endpoints en `src/pages/api/` para
  consumidores externos. Ambos delegan en el mismo caso de uso; no
  dupliques lógica entre ellos.
[/SOLO SI]

[SOLO SI ESCRITURAS = Ninguna]
- No hay escrituras propias. Un formulario que reenvía a un tercero es
  una action pública que valida y llama a un puerto.
[/SOLO SI]

[SOLO SI ISLAS = Ninguno]
- No hay framework de islas. La interactividad se resuelve con
  `<script>` en el `.astro` y formularios HTML hacia actions. No instales
  React, Preact, Svelte ni Vue sin plantearlo antes.
[/SOLO SI]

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

- [ ] `{{CMD_LINT}}` sin errores de fronteras.
- [ ] `{{CMD_TYPECHECK}}` sin errores.
- [ ] `{{CMD_TEST}}` en verde.
- [ ] `{{CMD_BUILD}}` pasa (incluidas las rutas prerenderizadas).
- [ ] Ninguna carpeta vacía, ningún caso de uso que solo reenvía.
- [ ] Todo caso de uso nuevo autoriza y tiene su test de acceso denegado.
- [ ] Toda action o endpoint nuevo comprueba `locals.user`.
- [ ] Ninguna isla importa dominio, casos de uso ni infraestructura; ningún organism o template llama al contenedor.
- [ ] Ningún literal con significado suelto: constantes en `*.constants.ts`, configuración en `app-config.ts`, secretos en `env.ts`.
- [ ] Ficheros solo de tipos con sufijo `.type.ts`; ningún import de Zod fuera del wrapper.
- [ ] Toda consulta nueva filtra por tenant.
- [ ] Ningún componente duplicado de `shared/presentation/ui/`.

## Desviaciones

{{DESVIACIONES — o "Ninguna."}}

<!-- PLANTILLA AGENTS.md — FIN -->

Valores de los marcadores:

- `{{TOPOLOGIA}}`: `A — Astro es el dueño` · `B — Backend propio (<cuál>)` · `C — BaaS (<cuál>)` · `D — Sin datos propios`
- `{{ADAPTADOR}}`: `Node` · `Vercel` · `Netlify` · `Cloudflare` · `Ninguno (estático)`
- `{{PERSISTENCIA}}`: `Drizzle` · `Prisma` · `Astro DB` · `Ninguna en Astro`
- `{{MOTOR}}`: `Postgres`, `MySQL`, `SQLite/D1`, `libSQL`… o `—`
- `{{TX}}`: `sí` · `no` · `—`
- `{{ESCRITURAS}}`: `Astro Actions` · `Endpoints` · `Ambas` · `Ninguna`
- `{{ISLAS}}`: `Ninguno` · `Preact` · `React` · `Svelte` · `Vue`
- `{{ESTILOS}}`: `CSS con ámbito` · `Tailwind`
- `{{TENANCY}}`: `Multi-tenant` · `Single-tenant` · `No aplica`
- `{{TENANT}}`: nombre del tenant (`workspace`, `organization`…) o `—`
- `{{AUTH}}`: librería de autenticación o `Ninguna`
- `{{LINTER}}`: `no-restricted-imports` · `eslint-plugin-boundaries`
- `{{TESTS}}`: `Vitest` · `node:test`
- `{{CMD_*}}`: los comandos reales del proyecto, no los supuestos.
