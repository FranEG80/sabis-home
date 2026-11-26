# Datos a confirmar

Valores puestos en la web que el cliente aún no ha facilitado. Confirmarlos y corregirlos en el fichero indicado.

| Dato | Fichero y campo | Valor puesto |
| --- | --- | --- |
| Nombre de las sedes | `src/shared/infrastructure/config/business.ts`, `sedes[*].nombre` | Sabis Home Motril / Sabis Home Almuñécar |

Nota: Primer enlace de Maps asignado a Motril, segundo a Almuñécar.

Nota: las bases de Motril y Almuñécar no son locales visitables (el fontanero va al cliente), por lo que sus direcciones de calle y coordenadas no se publican a propósito ni en el texto ni en los datos estructurados. Solo el domicilio social aparece, en las páginas legales.

## Alcance de servicios a confirmar

Trabajos que las páginas de servicios mencionan y que van más allá de lo que dio el cliente. Confirmar que se hacen; si alguno no, quitarlo del fichero indicado.

| Trabajo | Fichero |
| --- | --- |
| Localización de fugas en piscinas, depósitos y suelo radiante | `src/content/servicios/localizacion-de-fugas.md`, `mantenimiento.md` (suelo radiante) |
| Conexión de termos eléctricos y acumuladores; revisión de termos en la parte de fontanería | `src/content/servicios/instalaciones-de-fontaneria.md`, `reparaciones.md` |
| Mantenimiento de apartamentos de temporada (revisión antes de la llegada) | `src/content/servicios/mantenimiento.md` |
| Albañilería: rozas, arquetas, platos de ducha de obra, cambio de bañera por ducha | `src/content/servicios/otros-servicios.md` |
| Electricidad: cambio de mecanismos, mover enchufes, dar corriente a un termo | `src/content/servicios/otros-servicios.md` |
| Climatización: desagües de condensados y pequeños trabajos en equipos domésticos | `src/content/servicios/otros-servicios.md` |
| Impermeabilizaciones: terrazas, cubiertas planas, jardineras y duchas de obra | `src/content/servicios/otros-servicios.md` |
| Atasco en arquetas: «si encontramos un atasco, lo quitamos con el equipo adecuado» | `src/content/instrumentos/camara-de-arquetas.md` (preguntas frecuentes) |
| Localizar arquetas enterradas con la sonda de la cámara | `src/content/instrumentos/camara-de-arquetas.md` |
| Mantenimiento de grupos de presión y de riego para comunidades | `src/features/institucional/presentation/organisms/comunidades-template.astro` |
| «Edificios de apartamentos» entre los negocios atendidos | `src/features/institucional/presentation/organisms/comunidades-template.astro` |

## Datos legales a confirmar

| Dato | Fichero y campo (`src/shared/infrastructure/config/business.ts`) | Situación |
| --- | --- | --- |
| Administrador de la sociedad | `business.ts`, `titular` | Se muestra a Francisco Rodríguez González como titular del sitio, sin cargo. Si es el administrador de la S.L., se puede indicar en el aviso legal. |
| Datos registrales completos (tomo, folio, hoja, inscripción) | `business.ts`, `datosRegistrales` | Solo «Inscrita en el Registro Mercantil de Granada». |
| Horario | `business.ts`, `horario` | Lunes a viernes, 08:00-18:00 (puesto por nosotros; también va en el JSON-LD). |
| Redes sociales | `business.ts`, `redes` | Lista vacía: no se publica ninguna. Si hay perfiles, facilitarlos para enlazarlos. |
| Correo legal | `business.ts`, `email` | sabislocalizacion@gmail.com, mostrado como texto (sin `mailto:`) solo en los textos legales. Confirmar que sigue siendo el correo del titular. |

## Fotos a confirmar o sustituir

| Foto | Fichero | Situación |
| --- | --- | --- |
| Gas trazador | `src/assets/fotos/gas-trazador.jpg` | Imagen generada, no es del equipo real. Sustituir por foto propia. |
| Medidor de humedad | `src/assets/fotos/medidor-de-humedad.jpg` | Imagen generada, no es del equipo real. Sustituir por foto propia. |
| Pantalla termográfica | `src/assets/fotos/pantalla-termografica.jpg` | Foto real de archivo en la que se lee la marca del equipo (Rothenberger). Confirmar que se puede mostrar o sustituir por una sin marca. |

## Textos de zona a confirmar

| Dato | Fichero | Situación |
| --- | --- | --- |
| Sede que atiende Castell de Ferro | `business.ts`, `sedes[*].zonasAtendidas`; `src/content/zonas/castell-de-ferro.md` | Asignado a la base de Motril. |
| Lugares citados como zona de trabajo (Playa Granada, Varadero, Cerro Gordo, Punta de la Mona, La Caleta, Lobres, Órgiva, Lanjarón, Pampaneira, Capileira, Trevélez) | `src/content/zonas/*.md` | Son lugares reales de cada zona; confirmar que se trabaja en ellos. |
