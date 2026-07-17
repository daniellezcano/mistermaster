import type { SupabaseClient } from '@supabase/supabase-js';
import { buildMetrics, computeWeeklyScore } from '@/lib/score/calculateScore';

function isoDate(d: Date) {
  return d.toISOString().slice(0, 10);
}

export async function getWeeklyInputs(
  supabase: SupabaseClient,
  userId: string,
  weekEnd: Date = new Date()
) {
  const weekStart = new Date(weekEnd);
  weekStart.setDate(weekStart.getDate() - 6);

  const { data: logs } = await supabase
    .from('daily_logs')
    .select('log_date, sleep_hours, mood, habit_completions')
    .eq('user_id', userId)
    .gte('log_date', isoDate(weekStart))
    .lte('log_date', isoDate(weekEnd));

  const { data: habits } = await supabase
    .from('habits')
    .select('id')
    .eq('user_id', userId)
    .eq('active', true);

  const sleepValues = (logs ?? [])
    .map((l) => l.sleep_hours)
    .filter((v): v is number => v !== null);
  const moodValues = (logs ?? [])
    .map((l) => l.mood)
    .filter((v): v is number => v !== null);

  const sleepHoursAvg = sleepValues.length
    ? sleepValues.reduce((a, b) => a + b, 0) / sleepValues.length
    : null;
  const moodAvg = moodValues.length
    ? moodValues.reduce((a, b) => a + b, 0) / moodValues.length
    : null;

  let habitsCompletionRate: number | null = null;
  if ((habits?.length ?? 0) > 0 && (logs?.length ?? 0) > 0) {
    let totalPossible = 0;
    let totalDone = 0;
    for (const log of logs ?? []) {
      const completions = (log.habit_completions ?? {}) as Record<string, boolean>;
      totalPossible += habits!.length;
      totalDone += habits!.filter((h) => completions[h.id]).length;
    }
    habitsCompletionRate = totalPossible > 0 ? totalDone / totalPossible : null;
  }

  // Entrenamientos: tarjetas creadas en el tablero de Entrenamiento
  // dentro de los últimos 7 días (aproximación, ver nota en el README).
  let trainingSessions = 0;
  const { data: trainingBoard } = await supabase
    .from('boards')
    .select('id')
    .eq('owner_id', userId)
    .eq('board_type', 'training')
    .maybeSingle();

  if (trainingBoard) {
    const { data: trainingColumns } = await supabase
      .from('columns')
      .select('id')
      .eq('board_id', trainingBoard.id);
    const columnIds = (trainingColumns ?? []).map((c) => c.id);

    if (columnIds.length) {
      const { count } = await supabase
        .from('cards')
        .select('id', { count: 'exact', head: true })
        .in('column_id', columnIds)
        .gte('created_at', weekStart.toISOString());
      trainingSessions = count ?? 0;
    }
  }

  // Gastos: del mes calendario actual, porque el presupuesto es mensual
  // (no semanal, aunque el resto del score sí lo sea).
  let expensesSpent: number | null = null;
  const monthStart = new Date(weekEnd.getFullYear(), weekEnd.getMonth(), 1);
  const { data: expensesBoard } = await supabase
    .from('boards')
    .select('id')
    .eq('owner_id', userId)
    .eq('board_type', 'expenses')
    .maybeSingle();

  if (expensesBoard) {
    const { data: expenseColumns } = await supabase
      .from('columns')
      .select('id')
      .eq('board_id', expensesBoard.id);
    const columnIds = (expenseColumns ?? []).map((c) => c.id);

    if (columnIds.length) {
      const { data: expenseCards } = await supabase
        .from('cards')
        .select('custom_fields')
        .in('column_id', columnIds)
        .gte('created_at', monthStart.toISOString());

      expensesSpent = (expenseCards ?? []).reduce((sum, c) => {
        const amount = Number((c.custom_fields as Record<string, unknown> | null)?.amount ?? 0);
        return sum + (Number.isFinite(amount) ? amount : 0);
      }, 0);
    }
  }

  const { data: settings } = await supabase
    .from('user_settings')
    .select('monthly_budget')
    .eq('user_id', userId)
    .maybeSingle();

  return {
    sleepHoursAvg,
    moodAvg,
    habitsCompletionRate,
    trainingSessions,
    expensesSpent,
    monthlyBudget: settings?.monthly_budget ?? null,
  };
}

/**
 * Recalcula el score de las últimas `weeksBack` semanas para armar
 * el gráfico de tendencia. A esta escala (uso personal) está bien
 * resolverlo así; si el día de mañana esto sirve a miles de usuarios,
 * conviene mover este cálculo a una vista o función de Postgres.
 */
export async function getWeeklyTrend(
  supabase: SupabaseClient,
  userId: string,
  weeksBack = 4
) {
  const trend: { label: string; score: number }[] = [];
  const today = new Date();

  for (let i = weeksBack - 1; i >= 0; i--) {
    const weekEnd = new Date(today);
    weekEnd.setDate(weekEnd.getDate() - i * 7);

    const inputs = await getWeeklyInputs(supabase, userId, weekEnd);
    const metrics = buildMetrics(inputs);
    const score = computeWeeklyScore(metrics);

    trend.push({ label: i === 0 ? 'Esta semana' : `Hace ${i} sem.`, score });
  }

  return trend;
}
