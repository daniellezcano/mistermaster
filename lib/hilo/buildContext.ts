import type { SupabaseClient } from '@supabase/supabase-js';

// A medida que agregues los módulos de Fase 1, solo tenés que sumar
// su board_type acá. El Hilo los empieza a leer sin más cambios.
const BOARD_TYPE_LABELS: Record<string, string> = {
  tasks: 'Tareas',
  goals: 'Metas',
  expenses: 'Gastos',
  recipes: 'Recetas',
  training: 'Entrenamiento',
};

function formatCustomFields(fields: Record<string, unknown> | null): string {
  if (!fields || Object.keys(fields).length === 0) return '';
  const pairs = Object.entries(fields).map(([key, value]) => `${key}: ${value}`);
  return ` (${pairs.join(', ')})`;
}

/**
 * Devuelve un bloque de texto plano con todo lo relevante del usuario,
 * agrupado por tipo de tablero. Esto es lo que luego se le pasa a Claude
 * como contexto para generar el brief del día.
 */
export async function buildUserContext(
  supabase: SupabaseClient,
  userId: string
): Promise<string> {
  const { data: boards } = await supabase
    .from('boards')
    .select('id, name, board_type')
    .eq('owner_id', userId);

  if (!boards || boards.length === 0) {
    return 'El usuario todavía no creó ningún tablero ni tarjeta.';
  }

  const sections: string[] = [];

  for (const board of boards) {
    const { data: columns } = await supabase
      .from('columns')
      .select('id, name')
      .eq('board_id', board.id)
      .order('position');

    const columnIds = (columns ?? []).map((c) => c.id);
    const columnNameById = new Map((columns ?? []).map((c) => [c.id, c.name]));

    if (columnIds.length === 0) continue;

    const { data: cards } = await supabase
      .from('cards')
      .select('title, priority, column_id, custom_fields')
      .in('column_id', columnIds)
      .order('position');

    if (!cards || cards.length === 0) continue;

    const label = BOARD_TYPE_LABELS[board.board_type] ?? board.board_type;
    const lines = cards.map((card) => {
      const columnName = columnNameById.get(card.column_id) ?? '';
      const extras = formatCustomFields(card.custom_fields);
      return `- [${columnName}] ${card.title} (prioridad: ${card.priority})${extras}`;
    });

    sections.push(`### ${label} — ${board.name}\n${lines.join('\n')}`);
  }

  return sections.length > 0
    ? sections.join('\n\n')
    : 'El usuario tiene tableros creados pero ninguno tiene tarjetas todavía.';
}
