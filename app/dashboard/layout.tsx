import { redirect } from 'next/navigation';
import { createClient } from '@/lib/supabase/server';
import { Sidebar } from '@/components/Sidebar';
import { SignOutButton } from '@/components/SignOutButton';
import { Hilo } from '@/components/Hilo';
import { ThemeProvider } from '@/components/ThemeProvider';
import { BOARD_TYPES, type BoardType } from '@/lib/boardTemplates';
import type { ThemeName } from '@/lib/themes';

export default async function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  if (!user) {
    redirect('/login');
  }

  const { data: settings } = await supabase
    .from('user_settings')
    .select('theme, visible_modules')
    .eq('user_id', user.id)
    .maybeSingle();

  const initialTheme = (settings?.theme as ThemeName) ?? 'violet';
  const visibleModules = (settings?.visible_modules as BoardType[] | null) ?? BOARD_TYPES;

  return (
    <ThemeProvider initialTheme={initialTheme}>
      <div style={{ display: 'flex', minHeight: '100vh', background: '#040612' }}>
        <Sidebar visibleModules={visibleModules} />
        <main style={{ flex: 1, padding: 32, minWidth: 0 }}>
          <div style={{ display: 'flex', justifyContent: 'flex-end', marginBottom: 16 }}>
            <SignOutButton />
          </div>
          <Hilo />
          {children}
        </main>
      </div>
    </ThemeProvider>
  );
}
