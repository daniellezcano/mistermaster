'use server';

import { createClient } from '@/lib/supabase/server';
import { revalidatePath } from 'next/cache';

export async function saveCheckIn(input: {
  sleepHours?: number;
  mood?: number;
  screenTimeMinutes?: number;
  habitCompletions: Record<string, boolean>;
}) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return;

  const today = new Date().toISOString().slice(0, 10);

  await supabase.from('daily_logs').upsert(
    {
      user_id: user.id,
      log_date: today,
      sleep_hours: input.sleepHours ?? null,
      mood: input.mood ?? null,
      screen_time_minutes: input.screenTimeMinutes ?? null,
      habit_completions: input.habitCompletions,
    },
    { onConflict: 'user_id,log_date' }
  );

  revalidatePath('/dashboard/resumen');
}

export async function addHabit(name: string) {
  if (!name.trim()) return;

  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return;

  await supabase.from('habits').insert({ user_id: user.id, name: name.trim() });
  revalidatePath('/dashboard/resumen');
}

export async function removeHabit(habitId: string) {
  const supabase = await createClient();
  await supabase.from('habits').update({ active: false }).eq('id', habitId);
  revalidatePath('/dashboard/resumen');
}

export async function saveBudget(amount: number) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return;

  await supabase
    .from('user_settings')
    .upsert({ user_id: user.id, monthly_budget: amount }, { onConflict: 'user_id' });

  revalidatePath('/dashboard/resumen');
}
