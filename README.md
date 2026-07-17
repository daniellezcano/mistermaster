# MisterMaster-Tab — MVP de Fase 0

Tablero de tareas personal con login. Sin Stripe, sin más módulos: eso viene después.

## Pasos

1. Crea el proyecto base si todavía no lo tienes:
   ```bash
   npx create-next-app@latest mistermaster-tab
   ```
   Elige TypeScript, Tailwind y App Router.

2. Instala lo que falta:
   ```bash
   npm install @supabase/ssr @supabase/supabase-js @dnd-kit/core
   ```

3. Crea un proyecto en https://supabase.com y copia la URL y la anon key desde Settings > API hacia tu `.env.local` (usa `.env.local.example` como plantilla).

4. Pega el contenido de `supabase/migrations/0001_boards_core.sql` en el editor SQL de tu proyecto de Supabase y ejecútalo.

5. Copia el resto de las carpetas (`app`, `components`, `lib`, `middleware.ts`) dentro de tu proyecto, respetando la misma estructura.

6. Solo mientras desarrollas: en Supabase ve a Authentication > Providers > Email y desactiva "Confirm email". Así no necesitas configurar un servidor de correo para poder registrarte y probar de inmediato. Antes de tener usuarios reales, vuelve a activarlo.

7. Corre la app:
   ```bash
   npm run dev
   ```
   Entra a `http://localhost:3000/login`, crea tu cuenta y deberías caer en `/dashboard` con tu tablero ya armado.

## Qué hace y qué no hace todavía

Funciona: login, un tablero con tres columnas fijas, agregar tarjetas, arrastrarlas entre columnas, eliminarlas.

A propósito no incluye: editar la prioridad desde la interfaz, reordenar tarjetas dentro de la misma columna, más de un tablero, ni nada de Stripe (eso es Fase 2, y los archivos de esa integración ya quedaron listos en la entrega anterior — usan exactamente el mismo `lib/supabase/server.ts` que este proyecto).

## Cuando quieras desplegarlo

Conecta el repo de GitHub a Vercel y listo: con el plan Hobby (gratis) alcanza perfecto mientras solo lo uses tú. Recuerda agregar las mismas variables de entorno (`NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`) en el panel de Vercel.
