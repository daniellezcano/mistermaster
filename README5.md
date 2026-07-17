# Temas de color + Gestión de módulos

Esta entrega toca bastantes archivos porque, como te comenté, había que sacar
el violeta de cada componente y ponerlo en un solo lugar antes de poder
ofrecer otros colores. Te dejo la lista bien clara de qué hacer.

## 1. Migración

Pegá `supabase/migrations/0004_settings_extension.sql` en el editor SQL de Supabase y ejecutalo. Agrega dos columnas a `user_settings`: `theme` y `visible_modules`.

## 2. Archivos NUEVOS

```
lib/themes.ts
components/ThemeProvider.tsx
components/settings/ThemePicker.tsx
components/settings/ModuleVisibilityForm.tsx
app/dashboard/settings/page.tsx
app/dashboard/settings/actions.ts
```

## 3. Archivos que REEMPLAZAN a los que ya tenías

Esta vez son varios — son todos los que tenían el violeta escrito directamente
en el código, ahora usando las variables del tema:

```
app/dashboard/layout.tsx
app/dashboard/page.tsx
components/Sidebar.tsx
components/Board.tsx
components/Hilo.tsx
components/checkin/ScoreRing.tsx
components/checkin/CheckInForm.tsx
components/checkin/BudgetSetting.tsx
components/checkin/MetricCard.tsx
components/checkin/TrendChart.tsx
```

Pisá cada uno con su versión nueva, respetando la ruta.

## 4. Probar

1. Reiniciá el servidor.
2. Entrá a `/dashboard`, andá a "Configuración" en el sidebar (abajo de todo).
3. Hacé clic en los círculos de color — el cambio tiene que verse al instante, sin recargar nada, en toda la app (tablero, El Hilo, Centro de Control).
4. Probá destildar un módulo en "Módulos visibles" y guardar — tiene que desaparecer del sidebar.
5. Cerrá sesión y volvé a entrar — el tema y los módulos elegidos tienen que seguir ahí (quedan guardados por usuario, no por navegador).

## Decisiones que tomé, para que las conozcas

- **El login se queda fijo en violeta.** Es la identidad de marca antes de saber quién sos — el tema personalizable es una preferencia de usuario, y eso solo existe después de loguearte.
- **Los colores de cada métrica del Centro de Control (sueño=cian, ánimo=naranja, hábitos=verde, etc.) NO cambian con el tema.** Son códigos de color para distinguir categorías de un vistazo, no la identidad visual de la app. Si el tema fuera siempre el mismo color que alguna métrica, perderías esa distinción.
- **Siempre queda al menos un módulo visible.** El formulario no te deja destildar el último que quede activo, así nunca te quedás sin sidebar.
- **Si ocultás un módulo, la URL sigue funcionando si entrás directo.** Ocultar solo lo saca del menú, no bloquea el acceso — es una decisión de simplicidad, no de seguridad (total sos el único usuario por ahora).

## Cómo agregar un quinto tema el día de mañana

Abrí `lib/themes.ts` y agregá una entrada al objeto `THEMES` con su `accentRgb`,
`accent` y los tres colores del degradado. Aparece solo en el selector de
Configuración, no hay que tocar nada más.
