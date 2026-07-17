# Motor de estados universal — guía de integración

## Archivos que REEMPLAZAN a los que ya tenés

| Archivo nuevo                              | Reemplaza a                          |
|--------------------------------------------|--------------------------------------|
| `lib/boardTemplates.ts`                    | tu `boardTemplates.ts` actual        |
| `components/Board.tsx`                     | tu `Board.tsx` actual                |
| `app/dashboard/[type]/page.tsx`            | tu `[type]/page.tsx` actual          |
| `app/dashboard/resumen/page.tsx`           | tu `resumen/page.tsx` actual         |

## Archivos NUEVOS

```
lib/states.ts
lib/states/getCrossModuleStats.ts
components/checkin/StateWidget.tsx
```

## Pasos

1. Copiá los 4 archivos que reemplazan.
2. Copiá los 3 archivos nuevos.
3. Reiniciá el servidor.

## Qué ves al probarlo

**En cualquier módulo (tablero):**
- El encabezado de cada columna ahora tiene un punto de color que representa su estado universal.
- Cada tarjeta tiene su estado escrito en pequeño abajo a la derecha, con el color correspondiente.
- Las tarjetas "bloqueadas" (si las hay) tienen un halo rojo sutil.

**En el Centro de Control (Resumen):**
- Abajo de todo aparece la sección "Estado global" con el conteo de items por estado, agrupados en Pendiente / En vuelo / Terminado.
- Si tenés items bloqueados o pausados, aparece una alerta en rojo antes del conteo.
- Un `<details>` expandible muestra el detalle por módulo.

## Lo que habilitó este motor (y que aún no construiste)

- **El Hilo puede ahora preguntar por estado**: "¿cuántas cosas bloqueadas tenés esta semana?" — al pasarle `getCrossModuleStats` como contexto, el brief va a cruzar esta información.
- **Filtros cross-módulo**: "mostrame todo lo que está `in_progress`" — la query existe, solo falta la UI de filtro.
- **El stateMap como documentación viva**: si alguien nuevo entra al proyecto y pregunta "¿qué significa 'Hecho' en Tareas?", la respuesta está en `boardTemplates.ts`, no en la cabeza de nadie.

## El Paso 2 (para cuando llegue la Fase 2 con usuarios reales)

Agregar una columna `status text` a la tabla `cards` en Supabase. Cuando una tarjeta se mueve de columna, se escribe el estado canónico derivado del stateMap. Eso permite queries SQL directas como:

```sql
select * from cards where status = 'blocked';
```

Por ahora derivamos el estado en runtime (gratis, sin migración), que es suficiente para uso personal.
