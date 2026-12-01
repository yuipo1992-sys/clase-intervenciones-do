# Intervenciones en Desarrollo Organizacional · ULICORI

Clase interactiva (React + Motion) del Prof. Bryan Gómez Mosquera. Lectura base: Guízar Montúfar, *Desarrollo organizacional: principios y aplicaciones* (4.ª ed.).

- **Vista docente:** `/` — ruleta rompehielos, marcador por equipos, módulos, juegos, rúbrica y prueba corta.
- **Vista estudiante:** `/?sala=CODIGO` — responde desde el celular sin crear cuenta.

## Datos (Supabase)
Tablas `do_sessions`, `do_responses`, `do_exits` con RLS cerrada; el acceso es solo por funciones RPC (`do_*`). El PIN docente se guarda cifrado (bcrypt).

## Variables de entorno (Vercel)
- `VITE_SUPABASE_URL`
- `VITE_SUPABASE_KEY` (clave publicable)

## Desarrollo
```
npm install
npm run dev
```
