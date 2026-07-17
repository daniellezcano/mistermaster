import type { SupabaseClient } from '@supabase/supabase-js';

export type Alert = { severity: 'warning' | 'info'; message: string };

export async function evaluateAlerts(
  supabase: SupabaseClient,
  userId: string
): Promise<Alert[]> {
  const alerts: Alert[] = [];
  const today = new Date();
  const since = new Date(today);
  since.setDate(since.getDate() - 13);

  const { data: logs } = await supabase
    .from('daily_logs')
    .select('log_date, sleep_hours, habit_completions')
    .eq('user_id', userId)
    .gte('log_date', since.toISOString().slice(0, 10))
    .order('log_date', { ascending: false });

  // Racha de sueño bajo, contando desde el día más reciente hacia atrás
  let lowSleepStreak = 0;
  for (const log of logs ?? []) {
    if (log.sleep_hours !== null && log.sleep_hours < 6) {
      lowSleepStreak++;
    } else {
      break;
    }
  }
  if (lowSleepStreak >= 3) {
    alerts.push({
      severity: 'warning',
      message: `Llevás ${lowSleepStreak} noches seguidas con menos de 6 horas de sueño.`,
    });
  }

  // Racha de días sin marcar ningún hábito
  const { data: habits } = await supabase
    .from('habits')
    .select('id')
    .eq('user_id', userId)
    .eq('active', true);

  if ((habits?.length ?? 0) > 0) {
    let noHabitStreak = 0;
    for (const log of logs ?? []) {
      const completions = (log.habit_completions ?? {}) as Record<string, boolean>;
      const anyDone = Object.values(completions).some(Boolean);
      if (!anyDone) {
        noHabitStreak++;
      } else {
        break;
      }
    }
    if (noHabitStreak >= 3) {
      alerts.push({
        severity: 'warning',
        message: `Hace ${noHabitStreak} días que no marcás ningún hábito cumplido.`,
      });
    }
  }

  // Sin entrenamientos en 10 días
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
      const tenDaysAgo = new Date(today);
      tenDaysAgo.setDate(tenDaysAgo.getDate() - 10);

      const { count } = await supabase
        .from('cards')
        .select('id', { count: 'exact', head: true })
        .in('column_id', columnIds)
        .gte('created_at', tenDaysAgo.toISOString());

      if ((count ?? 0) === 0) {
        alerts.push({
          severity: 'info',
          message: 'No registraste ningún entrenamiento en los últimos 10 días.',
        });
      }
    }
  }

  // Presupuesto mensual cerca del límite, con varios días por delante todavía
  const { data: settings } = await supabase
    .from('user_settings')
    .select('monthly_budget')
    .eq('user_id', userId)
    .maybeSingle();

  if (settings?.monthly_budget) {
    const monthStart = new Date(today.getFullYear(), today.getMonth(), 1);
    const daysInMonth = new Date(today.getFullYear(), today.getMonth() + 1, 0).getDate();
    const daysRemaining = daysInMonth - today.getDate();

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

        const spent = (expenseCards ?? []).reduce((sum, c) => {
          const amount = Number((c.custom_fields as Record<string, unknown> | null)?.amount ?? 0);
          return sum + (Number.isFinite(amount) ? amount : 0);
        }, 0);

        const ratio = spent / settings.monthly_budget;
        if (ratio >= 0.8 && daysRemaining > 5) {
          alerts.push({
            severity: 'warning',
            message: `Gastaste ${Math.round(ratio * 100)}% del presupuesto y quedan ${daysRemaining} días del mes.`,
          });
        }
      }
    }
  }

  return alerts;
}
