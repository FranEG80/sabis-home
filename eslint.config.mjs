import eslintPluginAstro from 'eslint-plugin-astro'
import tseslint from 'typescript-eslint'

const FRAMEWORK = ['astro', 'astro/*', 'astro:*']
const TESTS = ['**/*.test.ts', '**/*.contract.ts']
const VALIDATION_WRAPPER = ['src/shared/application/validation/validation.ts', 'src/shared/application/validation/validation.type.ts']

const NO_DEEP_RELATIVE = { regex: '^(\\.\\./){2,}', message: 'Entre capas, importa con el alias @/.' }
const NO_PARENT_RELATIVE = { regex: '^\\.\\./', message: 'Fuera de la carpeta, importa con el alias @/.' }
const NO_ZOD = {
  group: ['zod', 'zod/*', 'astro/zod'],
  message: 'Usa el wrapper @/shared/application/validation/validation.',
}

const LAYERS = {
  domain: ['src/features/*/domain/**/*.ts', 'src/shared/domain/**/*.ts'],
  application: ['src/features/*/application/**/*.ts', 'src/shared/application/**/*.ts'],
  featurePresentation: ['src/features/*/presentation/**/*.{ts,astro}'],
  sharedPresentation: ['src/layouts/**/*.{ts,astro}', 'src/components/**/*.{ts,astro}'],
}

// Cada capa tiene su bloque propio sin solapes: en flat config, si dos bloques
// configuran la misma regla para un fichero, gana el último y no se combinan.
// Los tests cumplen las mismas fronteras que su capa; solo quedan exentos de la
// prohibición de Zod (pueden construir schemas de ejemplo).
const restrict = (files, patterns) => [
  {
    files,
    ignores: [...TESTS, ...VALIDATION_WRAPPER],
    rules: {
      'no-restricted-imports': ['error', { patterns: [...patterns, NO_ZOD, NO_DEEP_RELATIVE] }],
    },
  },
  {
    files: files.flatMap((f) => TESTS.map((t) => [f, t])),
    rules: {
      'no-restricted-imports': ['error', { patterns: [...patterns, NO_DEEP_RELATIVE] }],
    },
  },
]

export default [
  { ignores: ['old_app/**', 'archivo-sabis/**', '.impeccable/**', 'dist/**', '.astro/**', 'node_modules/**'] },
  ...tseslint.configs.recommended,
  ...eslintPluginAstro.configs.recommended,

  // 1. Dominio: TypeScript puro.
  ...restrict(LAYERS.domain, [
    { group: FRAMEWORK, message: 'domain/ es TypeScript puro: sin Astro.' },
    { group: ['@/shared/application/validation/*'], message: 'domain/ no valida forma: usa value objects.' },
    { group: ['**/infrastructure/**', '**/presentation/**', '@/components/**', '@/layouts/**'], message: 'domain/ solo depende de domain/.' },
  ]),

  // 2. Aplicación: sin Astro, infraestructura ni presentación.
  ...restrict(LAYERS.application, [
    { group: ['astro:*'], message: 'application/ no depende de Astro.' },
    { group: ['**/infrastructure/**', '**/presentation/**', '@/components/**', '@/layouts/**'], message: 'application/ no depende de infrastructure/, presentation/, components/ ni layouts/.' },
  ]),

  // 3. Presentación de las features: de application solo importa DTO.
  ...restrict(LAYERS.featurePresentation, [
    {
      group: ['@/features/*/application/**', '!@/features/*/application/dto', '!@/features/*/application/dto/**', '@/shared/application/**'],
      message: 'La presentación de una feature solo importa DTO de application/.',
    },
    { group: ['@/features/*/infrastructure/**', '@/shared/infrastructure/**'], message: 'La presentación recibe DTO de la página.' },
    NO_PARENT_RELATIVE,
  ]),

  // 4. UI compartida: puede usar application/ y la configuración compartida.
  ...restrict(LAYERS.sharedPresentation, [
    { group: ['@/features/**'], message: 'layouts/ y components/ son genéricos: no conocen features.' },
    { group: ['@/shared/infrastructure/**', '!@/shared/infrastructure/config', '!@/shared/infrastructure/config/**'], message: 'layouts/ y components/ solo leen la configuración.' },
  ]),

  // 5. Resto de src/: Zod solo por el wrapper (los tests, solo sin relativos profundos).
  {
    files: ['src/**/*.{ts,astro}'],
    ignores: [...TESTS, ...VALIDATION_WRAPPER, ...Object.values(LAYERS).flat()],
    rules: {
      'no-restricted-imports': ['error', { patterns: [NO_ZOD, NO_DEEP_RELATIVE] }],
    },
  },
  {
    files: TESTS.map((t) => `src/${t}`),
    ignores: Object.values(LAYERS).flat(),
    rules: {
      'no-restricted-imports': ['error', { patterns: [NO_DEEP_RELATIVE] }],
    },
  },
]
