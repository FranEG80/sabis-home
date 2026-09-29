# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

- **Particular con fuga (principal):** propietario con humedad, fuga oculta, agua que no da la cara o carta de la empresa de aguas por consumo alto. Llega preocupado, a menudo desde el móvil, y quiere saber si le pueden localizar la avería sin romper media casa.
- **Comunidades y administradores de fincas:** averías en redes comunitarias de presión o saneamiento, atascos, arquetas sin localizar.
- **Siniestros de agua gestionados por MAPFRE:** asegurados con expediente que necesitan localización, reparación y documentación del trabajo.

## Product Purpose

Sabis Home localiza, diagnostica y repara averías de agua (tuberías de presión, desagües y saneamiento) en la costa de Granada y la Alpujarra granadina, y documenta el trabajo cuando corresponde. Éxito: que el visitante entienda que la avería se puede encontrar con precisión y sin obras innecesarias, y contacte con la localidad y los síntomas.

## Positioning

Localización precisa antes de romper: cuatro técnicas propias combinadas según la avería (gas trazador, geófono, cámara termográfica y cámara de inspección) acotan el punto exacto y evitan levantar solerías o paredes a ciegas. El ciclo completo —localizar, diagnosticar, reparar, documentar— lo hace la misma empresa. Más de 20 años de experiencia en el sector.

## Operating Context

- El visitante suele llegar con un síntoma: mancha de humedad, factura de agua alta, aviso de la compañía de aguas, atasco recurrente, siniestro abierto.
- Información útil para la consulta: localidad, tipo de inmueble, síntomas, desde cuándo, avisos previos.
- Documentación: informe del trabajo; también puede certificar que no hay avería cuando el aumento de consumo es un error de medición.

## Capabilities and Constraints

- Stack existente: Astro 7, salida estática, `trailingSlash: 'always'`. Páginas: inicio, servicios, zonas de servicio, siniestros de agua, sobre nosotros, contacto, legales, 404.
- Sin formulario ni analítica de terceros. Datos de contacto e identidad legal vienen de variables `PUBLIC_*`; la web compila en `noindex` hasta completar `docs/PUBLICATION_CHECKLIST.md`.
- Técnicas activas y publicables: gas trazador, geófono, cámara termográfica, cámara de inspección (incluye localización de arquetas y trazado de red de saneamiento).
- **Pendiente de decidir:** canal principal de contacto (teléfono y/o WhatsApp) y si existe atención de urgencias u horario. El diseño debe admitir teléfono + WhatsApp sin prometer urgencias 24h.
- **Pendiente:** lista concreta de localidades dentro de la costa de Granada y la Alpujarra granadina.
- MAPFRE: solo mención factual («trabajos relacionados con siniestros gestionados por MAPFRE»). Nunca «servicio oficial», logotipo ni convenio.

## Brand Commitments

- Nombre comercial: **Sabis Home**. Descriptor: «Fontanería & localización de fugas».
- Logotipo 2026 (`public/brand/logo.png`, `one-ink-dark.png`, `one-ink-light.png`): casa de trazo lineal + check + gota con diana de localización. Azul marino y rojo en la versión a color; versiones a una tinta en blanco y negro.
- Tono factual y prudente: explicar el proceso, no prometer coberturas ni plazos no confirmados.

## Evidence on Hand

- Fotos propias publicables (`archivo-sabis/imagenes/2024/01/`): técnico escuchando con geófono y cascos, pantalla de cámara termográfica Rothenberger, maletín de cámara de inspección, maletín del geófono.
- Más de 20 años de experiencia: confirmado como publicable.
- Textos heredados en `archivo-sabis/textos/` (técnicas, gas trazador) como fuente, pendientes de revisión.
- No hay testimonios, reseñas, cifras de casos, precios ni certificaciones: no inventarlos.

## Product Principles

1. Precisión antes que obra: cada página refuerza que primero se localiza y luego se rompe lo mínimo.
2. Síntoma primero: el visitante se reconoce por lo que le pasa, no por el nombre técnico.
3. Proceso completo y visible: localizar, diagnosticar, reparar, documentar.
4. Honestidad factual: ninguna promesa de urgencias, coberturas de seguro o zonas sin confirmar.

## Accessibility & Inclusion

Público general, muchos mayores y en situación de estrés desde el móvil: texto legible, contraste alto, acción de contacto siempre alcanzable con el pulgar, nada que dependa solo del color.
