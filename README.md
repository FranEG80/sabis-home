# Sabis Home

Web estática en Astro para presentar los servicios de localización, diagnóstico y reparación de averías de agua en la costa de Granada y la Alpujarra granadina.

## Desarrollo

```sh
pnpm install
pnpm dev
```

## Antes de publicar

La web se compila con `noindex` hasta que `PUBLIC_LAUNCH_READY`, `PUBLIC_CONTENT_APPROVED` y `PUBLIC_LEGAL_PAGES_APPROVED` estén activados y los datos mínimos de contacto e identidad legal estén completos. Consulta [docs/PUBLICATION_CHECKLIST.md](docs/PUBLICATION_CHECKLIST.md) antes de habilitar indexación.

Las redirecciones HTTP 301 de `_redirects` cubren proveedores compatibles con ese formato. La retirada con código 410 requiere una regla específica del alojamiento; el fichero [docs/legacy-url-map.csv](docs/legacy-url-map.csv) es el inventario de referencia. No se debe dar por terminada la migración hasta verificar los códigos HTTP en el dominio real.

La web no incluye formulario ni analítica de terceros. No se han copiado textos legales del antiguo titular. Las páginas legales publicadas en esta primera compilación son avisos de borrador y deben sustituirse y revisarse antes de activar la indexación.
