import { redirect } from 'next/navigation';
import { createClient } from '@/lib/supabase/server';
import { BOARD_TYPES, type BoardType } from '@/lib/boardTemplates';

export default async function DashboardIndexPage() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  if (!user) {
    redirect('/login');
  }

  const { data: settings } = await supabase
    .from('user_settings')
    .select('visible_modules')
    .eq('user_id', user.id)
    .maybeSingle();

  const visibleModules = (settings?.visible_modules as BoardType[] | null) ?? BOARD_TYPES;
  const target = visibleModules[0] ?? 'tasks';

  redirect(`/dashboard/${target}`);
}
