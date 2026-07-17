# Notas + Calendario — guía de integración

## Archivos que REEMPLAZAN a los que ya tenés

| Archivo nuevo                          | Reemplaza a                        |
|----------------------------------------|------------------------------------|
| `lib/boardTemplates.ts`                | tu `boardTemplates.ts` actual      |
| `app/dashboard/actions.ts`             | tu `actions.ts` actual             |
| `components/Board.tsx`                 | tu `Board.tsx` actual              |
| `components/Sidebar.tsx`              | tu `Sidebar.tsx` actual            |

## Archivos NUEVOS

```
app/dashboard/calendar/page.tsx
components/Calendar.tsx
```

## Pasos

1. Copiá los 4 archivos que reemplazan, pisando los anteriores.
2. Copiá los 2 archivos nuevos en sus rutas.
3. Reiniciá el servidor (`npm run dev`).
4. El sidebar ya muestra "Calendario" entre Resumen y los módulos.

## Activar el módulo de Notas

Como ya tenés `visible_modules` guardado en la base (de cuando armaste la pantalla
de Configuración), la lista de módulos no se actualiza sola para usuarios existentes.
Entrá a `localhost:3000/dashboard/settings`, andá a "Módulos visibles" y tildá "Notas".
Guardá. Listo — aparece en el sidebar.

## Probar Notas

1. Hacé clic en "Notas" en el sidebar.
2. Añadí una nota: escribí un título y (opcional) algo en el textarea de contenido.
3. La nota aparece en el tablero. Hacé clic en el área de texto de la tarjeta → se abre un editor inline.
4. Escribí, hacé clic afuera (o Escape) → guarda automáticamente.
5. Arrastrá la tarjeta entre Inbox, Activas y Archivadas.

## Probar el Calendario

1. Entrá a algún módulo (por ejemplo Tareas) y creá una tarjeta con una fecha límite.
2. Andá a "Calendario" en el sidebar.
3. La tarjeta aparece en el día correspondiente con un chip del color del módulo.
4. Hacé clic en el día → se abre el panel de detalle con el evento completo.
5. Navegá entre meses con las flechas.

## Qué módulos aparecen en el Calendario

Solo los que tienen al menos un campo de fecha:

| Módulo        | Campo            |
|---------------|------------------|
| Tareas        | Fecha límite     |
| Metas         | Fecha límite     |
| Gastos        | Fecha            |
| Entrenamiento | Fecha            |

Recetas y Notas no tienen fecha → no aparecen en el Calendario. 
Tiene sentido: una receta no vence, y una nota es evergreen.

## Nota sobre datos existentes

Los módulos de Tareas, Metas, Gastos y Entrenamiento que ya tenías ahora
muestran un campo de fecha nuevo en el formulario de "Agregar". Las tarjetas
que ya cargaste no tienen fecha asignada (es opcional), por lo que no van a
aparecer en el calendario hasta que edites una tarjeta y le pongas fecha
(por ahora la edición es solo para el campo body de Notas; editar fecha de
tarjetas existentes viene en la próxima iteración).
