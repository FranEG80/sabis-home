# Datos a confirmar

Valores puestos en la web que el cliente aún no ha facilitado. Confirmarlos y corregirlos en el fichero indicado.

| Dato | Fichero y campo | Valor puesto |
| --- | --- | --- |
| Horario | `src/shared/infrastructure/config/business.ts`, `horario` | Lunes a viernes, 08:00-18:00 |
| Coordenadas sede Motril | `business.ts`, `sedes[0].geo` | 36.7451, -3.5196 (centro de C. Ancha) |
| Coordenadas sede Almuñécar | `business.ts`, `sedes[1].geo` | 36.7317, -3.6905 (centro de Av. Costa del Sol) |
| Redes sociales | `business.ts`, `redes` | Lista vacía |
| Datos registrales | `business.ts`, `datosRegistrales` | Inscrita en el Registro Mercantil de Granada |
| Nombre de las sedes | `business.ts`, `sedes[*].nombre` | Sabis Home Motril / Sabis Home Almuñécar |
| Número de portal | `business.ts`, `sedes[*].calle` | Sin número: «C. Ancha» y «Av. Costa del Sol», tal como las facilitó el cliente |

Nota: Primer enlace de Maps asignado a Motril, segundo a Almuñécar.
