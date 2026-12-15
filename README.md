# Forja Gym

App de gimnasio que uso con mis amigos, cada uno desde su móvil (iPhone y Android) o el PC. Se instala desde el navegador como una app más, funciona sin cobertura dentro del gimnasio y guarda los datos en la nube, así que el progreso es el mismo en todos los dispositivos.

**[▶ Probar la demo](https://dario4bsanroque-cell.github.io/forja-demo/)**: la app real con un usuario de ejemplo y sin conexión a la nube. Lo que hagas se queda en tu navegador.

![Pantallas de Forja Gym: inicio, mapa muscular, rangos de fuerza y progreso](capturas/pantallas.jpg)

## Qué hace

- **Plan de entreno propio.** Test inicial (experiencia, objetivo, días, lesiones) y rutina semanal con las máquinas que hay en el gimnasio.
- **Entreno guiado.** Registro de series, peso y repeticiones, temporizador de descanso y una recomendación de nivel para cada día según lo recuperado que esté cada músculo.
- **Mapa de calor del cuerpo.** 33 zonas musculares con su recuperación y las series de los últimos 7 días.
- **Rangos de fuerza.** De Hierro a Diamante en cada ejercicio, calculados con el 1RM estimado respecto al peso corporal.
- **Progreso.** Peso corporal, récords, rachas semanales y un resumen animado de cada mes (*Forja Wrapped*).
- **Grupo.** Muro con los entrenos y récords de los amigos y una liga semanal.

## Cómo está hecha

La diseñé yo y la programé con ayuda de **Claude**, la IA de Anthropic: yo decidí qué hace y cómo se ve, la pruebo y la uso cada semana con mis amigos.


| | |
|---|---|
| Interfaz | HTML, CSS y JavaScript sin frameworks, en un solo `index.html` |
| App instalable | PWA con `manifest.json` y *service worker* para abrirla sin conexión |
| Datos | Supabase: autenticación con email y PostgreSQL |
| Seguridad | Reglas RLS: cada usuario solo lee y escribe sus filas; el ranking, el muro y el gimnasio solo los ven los miembros del grupo; registro cerrado ([`supabase.sql`](supabase.sql), [`supabase2.sql`](supabase2.sql), [`supabase3.sql`](supabase3.sql)) |
| Sin conexión | Los cambios se guardan en el móvil y se suben a la nube cuando vuelve la cobertura |
| Fotos de ejercicios | [free-exercise-db](https://github.com/yuhonas/free-exercise-db), dominio público |

## Ponerla en marcha

1. Crea un proyecto en Supabase y ejecuta `supabase.sql` y `supabase2.sql` en el *SQL Editor*.
2. Pon la URL y la clave pública (*anon*) del proyecto en `config.js`.
3. Publica la carpeta en cualquier hosting estático (aquí, GitHub Pages).

Si `config.js` se deja vacío, la app funciona igual pero guarda los datos solo en el dispositivo.

---
Darío García Gallego · [Portfolio](https://dario4bsanroque-cell.github.io/)
