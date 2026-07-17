import type { SupabaseClient } from '@supabase/supabase-js';
import { BOARD_TEMPLATES, BOARD_TYPES, type BoardType } from '@/lib/boardTemplates';
import { UNIVERSAL_STATES, type UniversalState } from '@/lib/states';

export type StateCount = {
  state: UniversalState;
  label: string;
  color: string;
  group: 'pending' | 'active' | 'terminal';
  total: number;
  byModule: Partial<Record<BoardType, number>>;
};

export type CrossModuleStats = {
  counts: StateCount[];
  totalActive: number;  // pending + active (lo que está "en vuelo")
  totalDone: number;    // terminal
  hasAlerts: boolean;   // hay blocked o paused
};

export async function getCrossModuleStats(
  supabase: SupabaseClient,
  userId: string
): Promise<CrossModuleStats> {
  // Inicializamos el acumulador con todos los estados en cero
  const acc: Record<UniversalState, { total: number; byModule: Partial<Record<BoardType, number>> }> = {} as never;
  for (const state of Object.keys(UNIVERSAL_STATES) as UniversalState[]) {
    acc[state] = { total: 0, byModule: {} };
  }

  for (const boardType of BOARD_TYPES) {
    const template = BOARD_TEMPLATES[boardType];
    if (Object.keys(template.stateMap).length === 0) continue;

    const { data: boards } = await supabase
      .from('boards')
      .select('id')
      .eq('owner_id', userId)
      .eq('board_type', boardType);

    if (!boards?.length) continue;

    const { data: columns } = await supabase
      .from('columns')
      .select('id, name')
      .in('board_id', boards.map((b) => b.id));

    if (!columns?.length) continue;

    // Construimos un mapa columnId → state para este board
    const colStateMap = new Map<string, UniversalState>();
    for (const col of columns) {
      const state = template.stateMap[col.name];
      if (state) colStateMap.set(col.id, state);
    }

    // Contamos las tarjetas agrupadas por columna
    const { data: cards } = await supabase
      .from('cards')
      .select('column_id')
      .in('column_id', columns.map((c) => c.id));

    for (const card of cards ?? []) {
      const state = colStateMap.get(card.column_id);
      if (!state) continue;

      acc[state].total += 1;
      acc[state].byModule[boardType] = (acc[state].byModule[boardType] ?? 0) + 1;
    }
  }

  // Filtramos estados con al menos un item y construimos la salida
  const counts: StateCount[] = (Object.keys(UNIVERSAL_STATES) as UniversalState[])
    .filter((s) => acc[s].total > 0)
    .map((s) => ({
      state: s,
      label: UNIVERSAL_STATES[s].label,
      color: UNIVERSAL_STATES[s].color,
      group: UNIVERSAL_STATES[s].group,
      total: acc[s].total,
      byModule: acc[s].byModule,
    }));

  const totalActive = counts
    .filter((c) => c.group === 'pending' || c.group === 'active')
    .reduce((sum, c) => sum + c.total, 0);

  const totalDone = counts
    .filter((c) => c.group === 'terminal')
    .reduce((sum, c) => sum + c.total, 0);

  const hasAlerts = counts.some((c) => c.state === 'blocked' || c.state === 'paused');

  return { counts, totalActive, totalDone, hasAlerts };
}
