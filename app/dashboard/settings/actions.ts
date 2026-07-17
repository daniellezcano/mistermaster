'use server';

import { createClient } from '@/lib/supabase/server';
import { revalidatePath } from 'next/cache';
import type { ThemeName } from '@/lib/themes';
import type { BoardType } from '@/lib/boardTemplates';

export async function saveTheme(theme: ThemeName) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return;

  await supabase
    .from('user_settings')
    .upsert({ user_id: user.id, theme }, { onConflict: 'user_id' });

  revalidatePath('/dashboard', 'layout');
}

export async function saveVisibleModules(modules: BoardType[]) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return;

  await supabase
    .from('user_settings')
    .upsert({ user_id: user.id, visible_modules: modules }, { onConflict: 'user_id' });

  revalidatePath('/dashboard', 'layout');
}
