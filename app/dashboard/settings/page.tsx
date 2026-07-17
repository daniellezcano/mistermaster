import { redirect } from 'next/navigation';
import { createClient } from '@/lib/supabase/server';
import { BOARD_TYPES, type BoardType } from '@/lib/boardTemplates';
import { ThemePicker } from '@/components/settings/ThemePicker';
import { ModuleVisibilityForm } from '@/components/settings/ModuleVisibilityForm';

export default async function SettingsPage() {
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

  return (
    <div>
      <h1
        style={{
          fontFamily: 'Syne, system-ui, sans-serif',
          fontSize: '1.6rem',
          color: '#E0E0FF',
          marginBottom: 28,
        }}
      >
        Configuración
      </h1>

      <section style={{ marginBottom: 36 }}>
        <h2 style={{ fontSize: '0.85rem', fontWeight: 600, color: '#9090B0', marginBottom: 14 }}>
          Tema de color
        </h2>
        <ThemePicker />
      </section>

      <section>
        <h2 style={{ fontSize: '0.85rem', fontWeight: 600, color: '#9090B0', marginBottom: 14 }}>
          Módulos visibles
        </h2>
        <ModuleVisibilityForm currentVisible={visibleModules} />
      </section>
    </div>
  );
}
