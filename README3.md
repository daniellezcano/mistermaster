# Fase 1 — Módulos de Metas, Gastos, Recetas y Entrenamiento

## Qué cambia conceptualmente

No hay tablas nuevas en Supabase. Cada módulo es el mismo motor de tableros, solo que con una **plantilla** distinta (columnas propias + campos propios en `custom_fields`). Por eso esta fase es 100% código de Next.js, cero SQL nuevo.

## Archivos que REEMPLAZAN a los que ya tenías

Estos tres pisan contenido que ya existía — copiá y pegá encima:

| Archivo nuevo | Reemplaza a |
|---|---|
| `app/dashboard/page.tsx` | Tu `dashboard/page.tsx` actual (ahora solo redirige a `/dashboard/tasks`) |
| `app/dashboard/actions.ts` | Tu `actions.ts` actual (ahora `addCard` acepta campos custom) |
| `components/Board.tsx` | Tu `Board.tsx` actual (ahora con tema oscuro y campos dinámicos) |

## Archivos NUEVOS

Estos van directo, no existían antes:

```
lib/boardTemplates.ts
lib/boards/ensureBoard.ts
components/Sidebar.tsx
app/dashboard/layout.tsx
app/dashboard/[type]/page.tsx       ← OJO: la carpeta se llama literalmente [type], con corchetes
```

## Pasos

1. Copiá los 3 archivos que reemplazan, pisando los anteriores.
2. Copiá los archivos nuevos en sus rutas exactas.
3. Reiniciá el servidor (`npm run dev`).
4. Entrá a `localhost:3000/dashboard` — te va a redirigir a `/dashboard/tasks`, y ahí vas a ver el sidebar nuevo con los 5 módulos.
5. Hacé clic en "Metas", "Gastos", "Recetas" o "Entrenamiento" — cada uno crea su tablero automáticamente la primera vez que entrás, igual que pasó con Tareas al principio.

## Qué encontrás en cada módulo

- **Tareas** — igual que antes: Por hacer / En progreso / Hecho
- **Metas** — En progreso / Logradas. Cada tarjeta puede llevar meta, progreso actual y unidad (ej: "10 km", "65/100 libros")
- **Gastos** — Fijos / Variables / Ahorro. Cada tarjeta lleva monto y categoría
- **Recetas** — Por probar / Favoritas. Cada tarjeta lleva tiempo en minutos y porciones
- **Entrenamiento** — Esta semana / Hechos. Cada tarjeta lleva series y repeticiones

## Si querés agregar un módulo nuevo el día de mañana

Abrí `lib/boardTemplates.ts` y agregá una entrada al objeto `BOARD_TEMPLATES` con su tipo, columnas y campos. Nada más. El sidebar, el tablero y la creación automática del board ya leen de ahí, así que no tenés que tocar ningún otro archivo.

## Conexión con El Hilo

`buildContext.ts` (de la entrega anterior) ya lee cualquier `board_type` con datos. En cuanto agregues tarjetas en Metas o Gastos, sin tocar nada, El Hilo va a empezar a verlas y a cruzarlas en el brief diario.
