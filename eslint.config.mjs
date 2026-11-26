import eslintPluginAstro from 'eslint-plugin-astro'
import tseslint from 'typescript-eslint'

const FRAMEWORK = ['astro', 'astro/*', 'astro:*']
const TESTS = ['**/*.test.ts', '**/*.contract.ts']
const VALIDATION_WRAPPER = ['src/shared/application/validation/validation.ts', 'src/shared/application/validation/validation.type.ts']

const NO_DEEP_RELATIVE = { regex: '^(\\.\\./){2,}', message: 'Entre capas, importa con el alias @/.' }
const NO_ZOD = {
  group: ['zod', 'zod/*', 'astro/zod'],
  message: 'Usa el wrapper @/shared/application/validation/validation.',
}

const LAYERS = {
  domain: ['src/features/*/domain/**/*.ts', 'src/shared/domain/**/*.ts'],
  application: ['src/features/*/application/**/*.ts', 'src/shared/application/**/*.ts'],
  featurePresentation: ['src/features/*/presentation/**/*.{ts,astro}'],
  sharedPresentation: ['src/shared/presentation/**/*.{ts,astro}'],
}

// Cada capa tiene su bloque propio sin solapes: en flat config, si dos bloques
// configuran la misma regla para un fichero, gana el último y no se combinan.
const restrict = (files, patterns) => ({
  files,
  ignores: [...TESTS, ...VALIDATION_WRAPPER],
  rules: {
    'no-restricted-imports': ['error', { patterns: [...patterns, NO_ZOD, NO_DEEP_RELATIVE] }],
  },
})

export default [
  { ignores: ['old_app/**', 'archivo-sabis/**', '.impeccable/**', 'dist/**', '.astro/**', 'node_modules/**'] },
  ...tseslint.configs.recommended,
  ...eslintPluginAstro.configs.recommended,

  // 1. Dominio: TypeScript puro.
  restrict(LAYERS.domain, [
    { group: FRAMEWORK, message: 'domain/ es TypeScript puro: sin Astro.' },
    { group: ['@/shared/application/validation/*'], message: 'domain/ no valida forma: usa value objects.' },
    { group: ['**/infrastructure/**', '**/presentation/**'], message: 'domain/ solo depende de domain/.' },
  ]),

  // 2. Aplicación: sin Astro, infraestructura ni presentación.
  restrict(LAYERS.application, [
    { group: ['astro:*'], message: 'application/ no depende de Astro.' },
    { group: ['**/infrastructure/**', '**/presentation/**'], message: 'application/ no depende de infrastructure/ ni de presentation/.' },
  ]),

  // 3. Presentación de las features: de application solo importa DTO.
  restrict(LAYERS.featurePresentation, [
    {
      group: ['@/features/*/application/**', '!@/features/*/application/dto', '!@/features/*/application/dto/**', '@/shared/application/**'],
      message: 'La presentación de una feature solo importa DTO de application/.',
    },
    { group: ['@/features/*/infrastructure/**', '@/shared/infrastructure/**'], message: 'La presentación recibe DTO de la página.' },
  ]),

  // 4. UI compartida: puede usar application/ y la configuración compartida.
  restrict(LAYERS.sharedPresentation, [
    { group: ['@/features/**'], message: 'shared/presentation es genérico: no conoce features.' },
    { group: ['@/shared/infrastructure/**', '!@/shared/infrastructure/config', '!@/shared/infrastructure/config/**'], message: 'shared/presentation solo lee la configuración.' },
  ]),

  // 5. Resto de src/: Zod solo por el wrapper.
  {
    files: ['src/**/*.{ts,astro}'],
    ignores: [...TESTS, ...VALIDATION_WRAPPER, ...Object.values(LAYERS).flat()],
    rules: {
      'no-restricted-imports': ['error', { patterns: [NO_ZOD, NO_DEEP_RELATIVE] }],
    },
  },
]
