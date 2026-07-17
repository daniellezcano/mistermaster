# Centro de Control — Check-in diario, Score semanal, Tendencias y Alertas

## 1. Instalar la dependencia nueva

```bash
npm install recharts
```

## 2. Ejecutar la migración en Supabase

Pegá el contenido de `supabase/migrations/0003_centro_de_control.sql` en el editor SQL de tu proyecto y ejecutalo. Crea tres tablas nuevas: `habits`, `daily_logs` y `user_settings`. No toca nada de lo que ya tenías.

## 3. Archivo que REEMPLAZA al existente

| Archivo nuevo | Reemplaza a |
|---|---|
| `components/Sidebar.tsx` | Tu `Sidebar.tsx` de la Fase 1 (ahora con el link "Resumen" arriba de los módulos) |

## 4. Archivos NUEVOS

```
lib/score/calculateScore.ts
lib/checkin/aggregate.ts
lib/alerts/evaluateAlerts.ts
app/dashboard/resumen/actions.ts
app/dashboard/resumen/page.tsx
components/checkin/ScoreRing.tsx
components/checkin/MetricCard.tsx
components/checkin/AlertsList.tsx
components/checkin/TrendChart.tsx
components/checkin/CheckInForm.tsx
components/checkin/BudgetSetting.tsx
```

## 5. Probar

Reiniciá el servidor, entrá a `localhost:3000/dashboard`, hacé clic en "Resumen" en el sidebar. Vas a ver:

1. El formulario de check-in arriba (cargá sueño, ánimo y agregá un hábito o dos)
2. El anillo de score (va a estar bajo al principio — necesita unos días de datos para tener sentido)
3. Las 5 tarjetas de métricas
4. El gráfico de tendencia (las primeras semanas van a mostrar 0 si no tenías datos antes de hoy, es normal)
5. Las alertas (no va a aparecer ninguna hasta que tengas suficiente historial — por ejemplo, 3 noches seguidas durmiendo poco)

## Cómo seguir alimentando esto

- **Sueño, ánimo y pantalla**: se cargan a mano todos los días en el check-in. No hay forma de leerlos automáticamente desde una app web — eso requeriría una app nativa conectada a Apple Health o Google Fit, que queda fuera de alcance por ahora.
- **Entrenamiento**: se alimenta solo, contando las tarjetas que creás en el módulo de Entrenamiento.
- **Gastos**: se alimenta solo, sumando los montos de las tarjetas del módulo de Gastos del mes en curso. Necesitás cargar tu presupuesto mensual (botón debajo del score) para que esta métrica entre al cálculo.

## Siguiente paso natural (cuando quieras)

Ahora que existe el score y las alertas, El Hilo se las puede pasar a Claude junto con el resto del contexto, así el brief diario no solo lee tus tableros, sino que también comenta tu score y tus alertas como lo haría un amigo que de verdad te sigue la pista. No lo armé ahora para no hacer esta entrega más grande todavía, pero es un cambio chico en `buildContext.ts` cuando quieras darle ese salto.
