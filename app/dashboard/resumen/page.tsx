import { redirect } from 'next/navigation';
import { createClient } from '@/lib/supabase/server';
import { getWeeklyInputs, getWeeklyTrend } from '@/lib/checkin/aggregate';
import { buildMetrics, computeWeeklyScore } from '@/lib/score/calculateScore';
import { evaluateAlerts } from '@/lib/alerts/evaluateAlerts';
import { getCrossModuleStats } from '@/lib/states/getCrossModuleStats';
import { ScoreRing } from '@/components/checkin/ScoreRing';
import { MetricCard } from '@/components/checkin/MetricCard';
import { AlertsList } from '@/components/checkin/AlertsList';
import { TrendChart } from '@/components/checkin/TrendChart';
import { CheckInForm } from '@/components/checkin/CheckInForm';
import { BudgetSetting } from '@/components/checkin/BudgetSetting';
import { StateWidget } from '@/components/checkin/StateWidget';

const ACCENTS: Record<string, string> = {
  sleep: '#00D9FF', mood: '#FFB84D', habits: '#3DFFA0',
  training: '#9B6FFF', expenses: '#FF3C7E',
};

export default async function ResumenPage() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect('/login');

  const [inputs, trend, alerts, stateStats] = await Promise.all([
    getWeeklyInputs(supabase, user.id),
    getWeeklyTrend(supabase, user.id),
    evaluateAlerts(supabase, user.id),
    getCrossModuleStats(supabase, user.id),
  ]);

  const metrics = buildMetrics(inputs);
  const score   = computeWeeklyScore(metrics);

  const { data: habits } = await supabase
    .from('habits').select('id, name')
    .eq('user_id', user.id).eq('active', true).order('created_at');

  const today = new Date().toISOString().slice(0, 10);
  const { data: todayLog } = await supabase
    .from('daily_logs')
    .select('sleep_hours, mood, screen_time_minutes, habit_completions')
    .eq('user_id', user.id).eq('log_date', today).maybeSingle();

  return (
    <div>
      <h1 style={{
        fontFamily: 'Syne, system-ui, sans-serif',
        fontSize: '1.6rem', color: '#E0E0FF', marginBottom: 20,
      }}>
        Centro de control
      </h1>

      <CheckInForm habits={habits ?? []} todayLog={todayLog ?? null} />

      {/* Score semanal */}
      <div style={{ display: 'grid', gridTemplateColumns: '160px 1fr', gap: 24, alignItems: 'center', marginBottom: 20 }}>
        <ScoreRing score={score} />
        <div>
          <p style={{ fontSize: 14, color: '#D0D0E8', margin: 0 }}>
            Tu score de esta semana combina sueño, ánimo, hábitos, entrenamiento y gastos.
          </p>
          <BudgetSetting currentBudget={inputs.monthlyBudget} />
        </div>
      </div>

      {/* Métricas */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(140px,1fr))', gap: 12 }}>
        {metrics.map((m) => (
          <MetricCard key={m.key} label={m.label} display={m.display} accent={ACCENTS[m.key]} />
        ))}
      </div>

      <TrendChart data={trend} />
      <AlertsList alerts={alerts} />

      {/* Estado global cross-módulo — la novedad de esta entrega */}
      <div style={{
        marginTop: 24,
        background: 'rgba(255,255,255,0.02)',
        border: '1px solid rgba(var(--accent-rgb),0.15)',
        borderRadius: 14, padding: '16px 20px',
      }}>
        <p style={{
          fontSize: '0.7rem', fontWeight: 600, letterSpacing: 2,
          color: 'var(--accent)', textTransform: 'uppercase', margin: '0 0 14px',
        }}>
          Estado global
        </p>
        <StateWidget stats={stateStats} />
      </div>
    </div>
  );
}
