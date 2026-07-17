import { redirect } from 'next/navigation';
import { createClient } from '@/lib/supabase/server';
import { BOARD_TEMPLATES, CALENDAR_BOARD_TYPES, type BoardType } from '@/lib/boardTemplates';
import { CalendarView } from '@/components/Calendar';

export type CalendarEvent = {
  id: string;
  title: string;
  date: string;       // YYYY-MM-DD
  time: string | null; // HH:MM o null si no se definió horario
  moduleType: BoardType;
  moduleName: string;
  accent: string;
};

async function getCalendarEvents(
  supabase: ReturnType<typeof createClient> extends Promise<infer T> ? T : never,
  userId: string
): Promise<CalendarEvent[]> {
  const events: CalendarEvent[] = [];

  for (const boardType of CALENDAR_BOARD_TYPES) {
    const template = BOARD_TEMPLATES[boardType];
    const dateField = template.fields.find((f) => f.type === 'date');
    const timeField = template.fields.find((f) => f.type === 'time');
    if (!dateField) continue;

    const { data: boards } = await supabase
      .from('boards').select('id')
      .eq('owner_id', userId).eq('board_type', boardType);
    if (!boards?.length) continue;

    const { data: columns } = await supabase
      .from('columns').select('id')
      .in('board_id', boards.map((b) => b.id));
    if (!columns?.length) continue;

    const { data: cards } = await supabase
      .from('cards').select('id, title, custom_fields')
      .in('column_id', columns.map((c) => c.id));

    for (const card of cards ?? []) {
      const cf = card.custom_fields as Record<string, unknown> | null;
      const dateValue = cf?.[dateField.key];
      if (!dateValue || typeof dateValue !== 'string') continue;

      const timeValue = timeField ? (cf?.[timeField.key] as string | undefined) ?? null : null;

      events.push({
        id: card.id,
        title: card.title,
        date: dateValue,
        time: timeValue,
        moduleType: boardType,
        moduleName: template.label,
        accent: template.accent,
      });
    }
  }

  // Ordenar: primero por fecha, luego por hora (sin hora = al final)
  return events.sort((a, b) => {
    if (a.date !== b.date) return a.date.localeCompare(b.date);
    if (a.time && b.time) return a.time.localeCompare(b.time);
    if (a.time) return -1;
    if (b.time) return 1;
    return 0;
  });
}

export default async function CalendarPage() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect('/login');

  const events = await getCalendarEvents(supabase, user.id);

  return (
    <div>
      <h1 style={{
        fontFamily: 'Syne, system-ui, sans-serif',
        fontSize: '1.6rem', color: '#E0E0FF', marginBottom: 20,
      }}>
        Calendario
      </h1>
      <CalendarView events={events} />
    </div>
  );
}
