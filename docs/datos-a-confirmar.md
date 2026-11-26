# Datos a confirmar

Valores puestos en la web que el cliente aún no ha facilitado. Confirmarlos y corregirlos en el fichero indicado.

| Dato | Fichero y campo | Valor puesto |
| --- | --- | --- |
| Horario | `src/shared/infrastructure/config/business.ts`, `horario` | Lunes a viernes, 08:00-18:00 |
| Redes sociales | `business.ts`, `redes` | Lista vacía |
| Datos registrales | `business.ts`, `datosRegistrales` | Inscrita en el Registro Mercantil de Granada |
| Nombre de las sedes | `business.ts`, `sedes[*].nombre` | Sabis Home Motril / Sabis Home Almuñécar |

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
