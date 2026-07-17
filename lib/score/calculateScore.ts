export type MetricKey = 'sleep' | 'mood' | 'habits' | 'training' | 'expenses';

export type MetricResult = {
  key: MetricKey;
  label: string;
  score: number | null; // null = sin datos suficientes, no entra en el promedio
  weight: number;
  display: string;
};

// Ajustá estos pesos a gusto: tienen que sumar 1 entre todos,
// pero si alguna métrica no tiene datos, se re-normaliza sola
// entre las que sí tienen (ver computeWeeklyScore).
const WEIGHTS: Record<MetricKey, number> = {
  sleep: 0.25,
  mood: 0.2,
  habits: 0.25,
  training: 0.2,
  expenses: 0.1,
};

export function computeWeeklyScore(metrics: MetricResult[]): number {
  const usable = metrics.filter((m) => m.score !== null);
  const totalWeight = usable.reduce((sum, m) => sum + m.weight, 0);
  if (totalWeight === 0) return 0;

  const weighted = usable.reduce((sum, m) => sum + m.score! * m.weight, 0);
  return Math.round(weighted / totalWeight);
}

export function buildMetrics(input: {
  sleepHoursAvg: number | null;
  moodAvg: number | null;
  habitsCompletionRate: number | null; // 0-1
  trainingSessions: number;
  expensesSpent: number | null;
  monthlyBudget: number | null;
}): MetricResult[] {
  // Sueño: 8 horas promedio = 100 puntos, tope en 100
  const sleepScore =
    input.sleepHoursAvg !== null
      ? Math.min(100, Math.round((input.sleepHoursAvg / 8) * 100))
      : null;

  // Ánimo: escala de 1 a 5 mapeada a 0-100
  const moodScore =
    input.moodAvg !== null ? Math.round(((input.moodAvg - 1) / 4) * 100) : null;

  const habitsScore =
    input.habitsCompletionRate !== null
      ? Math.round(input.habitsCompletionRate * 100)
      : null;

  // Meta simple: 4 entrenos por semana = 100 puntos
  const trainingScore = Math.min(100, Math.round((input.trainingSessions / 4) * 100));

  // Gastos: solo entra al score si definiste un presupuesto mensual.
  // A más gasto sobre el presupuesto, más cae el puntaje.
  let expensesScore: number | null = null;
  if (input.monthlyBudget && input.monthlyBudget > 0 && input.expensesSpent !== null) {
    const ratio = input.expensesSpent / input.monthlyBudget;
    expensesScore = Math.max(0, Math.min(100, Math.round(100 - ratio * 60)));
  }

  return [
    {
      key: 'sleep',
      label: 'Sueño',
      weight: WEIGHTS.sleep,
      score: sleepScore,
      display: input.sleepHoursAvg !== null ? `${input.sleepHoursAvg.toFixed(1)} hs prom` : 'Sin datos',
    },
    {
      key: 'mood',
      label: 'Ánimo',
      weight: WEIGHTS.mood,
      score: moodScore,
      display: input.moodAvg !== null ? `${input.moodAvg.toFixed(1)} / 5` : 'Sin datos',
    },
    {
      key: 'habits',
      label: 'Hábitos',
      weight: WEIGHTS.habits,
      score: habitsScore,
      display:
        input.habitsCompletionRate !== null
          ? `${Math.round(input.habitsCompletionRate * 100)}% cumplidos`
          : 'Sin hábitos',
    },
    {
      key: 'training',
      label: 'Actividad',
      weight: WEIGHTS.training,
      score: trainingScore,
      display: `${input.trainingSessions} entrenos`,
    },
    {
      key: 'expenses',
      label: 'Finanzas',
      weight: WEIGHTS.expenses,
      score: expensesScore,
      display: input.monthlyBudget
        ? `$${input.expensesSpent ?? 0} / $${input.monthlyBudget}`
        : input.expensesSpent !== null
          ? `$${input.expensesSpent} gastados`
          : 'Sin gastos',
    },
  ];
}
