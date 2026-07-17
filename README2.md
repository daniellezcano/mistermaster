# El Hilo — guía de integración

## 1. Instalar el SDK de Anthropic

```bash
npm install @anthropic-ai/sdk
```

## 2. Conseguir tu API key

Andá a https://console.anthropic.com, creá una cuenta si no tenés, y generá una API key (Settings > API Keys). El uso de la API es de pago por uso, no por suscripción: con Sonnet 4.6 (el modelo que usa este código) cada brief diario cuesta una fracción de centavo, así que aunque lo uses todos los días el costo mensual es prácticamente nulo mientras seas el único usuario.

## 3. Agregar la variable de entorno

En tu `.env.local`, agregá:

```
ANTHROPIC_API_KEY=sk-ant-...
```

**Importante:** esta key NUNCA lleva el prefijo `NEXT_PUBLIC_`. Si lo llevara, quedaría expuesta en el navegador y cualquiera podría usarla a tu costo. El código que te dejo ya la usa solo del lado del servidor (dentro de `app/api/hilo/route.ts`), así que no hace falta que hagas nada más, solo no cambiarle el nombre.

## 4. Ejecutar la migración en Supabase

Pegá el contenido de `supabase/migrations/0002_daily_briefs.sql` en el editor SQL de tu proyecto de Supabase.

## 5. Copiar los archivos

Copiá estas carpetas dentro de tu proyecto `mistermaster-tab`, respetando la estructura:

```
lib/anthropic.ts
lib/hilo/buildContext.ts
app/api/hilo/route.ts
components/Hilo.tsx
```

## 6. Mostrar El Hilo en el dashboard

Abrí tu `app/dashboard/page.tsx` y agregá el import:

```tsx
import { Hilo } from '@/components/Hilo';
```

Y agregá `<Hilo />` justo antes de `<Board ... />`, quedando algo así:

```tsx
return (
  <div style={{ padding: 24 }}>
    <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 24 }}>
      <h1>Mis tareas</h1>
      <SignOutButton />
    </div>
    <Hilo />
    <Board columns={columns ?? []} initialCards={cards ?? []} />
  </div>
);
```

## 7. Probar

Reiniciá el servidor (`npm run dev`), entrá al dashboard y vas a ver el bloque de "El Hilo de hoy" con el botón "Generar mi brief de hoy". Al apretarlo, lee tus tarjetas actuales y te devuelve un resumen. Si volvés a entrar el mismo día, ya no te pide generar de nuevo: te muestra el que quedó guardado.

## Por qué va a mejorar solo con el tiempo

Ahora mismo solo tenés el tablero de tareas, así que el brief va a hablar solo de eso. El código ya está preparado para leer cualquier `board_type` que exista (`tasks`, `goals`, `expenses`, `recipes`, `training`). El día que armes el módulo de Gastos, por ejemplo, no tenés que tocar nada de El Hilo: en cuanto ese tablero tenga tarjetas, va a aparecer automáticamente en el contexto que se le manda a Claude, y los cruces entre módulos (tareas vs. gastos, entrenamiento vs. metas) van a empezar a aparecer solos en el "CÓMO VAS" del brief.
