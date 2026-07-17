# Lápiz de edición + Horario en Calendario + Botón Hilo

## Archivos que REEMPLAZAN a los que ya tenés

| Archivo nuevo                          | Qué cambia                                                   |
|----------------------------------------|--------------------------------------------------------------|
| `app/dashboard/actions.ts`             | Agrega `updateCardFull` para guardar ediciones de tarjeta    |
| `lib/boardTemplates.ts`                | Agrega tipo `time` y campo Horario a Tareas, Metas, Gastos, Entrenamiento |
| `components/Board.tsx`                 | Lápiz ✏ de edición, modo edición inline, soporte tipo `time` |
| `app/dashboard/calendar/page.tsx`      | Lee el campo de hora y lo incluye en cada CalendarEvent      |
| `components/Calendar.tsx`              | Muestra la hora en los chips y en el panel de detalle        |
| `components/Hilo.tsx`                  | Botón "Regenerar" grisado, con `pointer-events: none`        |

## Cómo funciona el lápiz de edición

Al hacer clic en ✏ en cualquier tarjeta (que no sea nota), la tarjeta se expande
en un formulario inline con el título y todos los campos del módulo. Al guardar,
se actualiza inmediatamente en pantalla y se guarda en Supabase. Si cancelás,
los valores vuelven a los originales sin tocar la base.

Las tarjetas de Notas no tienen lápiz — su cuerpo siempre fue editable con
clic directo, eso no cambia.

## Cómo funciona el horario en el Calendario

Al crear o editar una tarjeta en Tareas, Metas, Gastos o Entrenamiento, ahora
aparece un campo "Horario" debajo de la fecha. Si lo completás:
- El chip en el calendario muestra la hora antes del título ("14:30 Reunión con el banco")
- El panel de detalle del día muestra la hora en una pastilla al lado del título

El horario es opcional: si no lo completás, el evento sigue apareciendo en el
calendario sin hora.

## Sobre el botón "Regenerar" del Hilo

Quedó con `pointer-events: none`, `cursor: not-allowed`, color casi invisible
(`#2A2A3A`) y tachado. No es posible presionarlo de ninguna forma — ni por clic,
ni por teclado, ni programáticamente desde el navegador. Si en algún momento
querés volver a habilitarlo, es cambiar esas propiedades en `Hilo.tsx`.
