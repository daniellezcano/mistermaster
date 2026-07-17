import type { SupabaseClient } from '@supabase/supabase-js';
import { BOARD_TEMPLATES, type BoardType } from '@/lib/boardTemplates';

export async function ensureBoard(
  supabase: SupabaseClient,
  userId: string,
  type: BoardType
) {
  const template = BOARD_TEMPLATES[type];

  const { data: existing } = await supabase
    .from('boards')
    .select('id')
    .eq('owner_id', userId)
    .eq('board_type', type)
    .limit(1);

  let boardId = existing?.[0]?.id as string | undefined;

  // Primera vez que el usuario entra a este módulo: lo creamos
  // con las columnas que define la plantilla.
  if (!boardId) {
    const { data: newBoard } = await supabase
      .from('boards')
      .insert({ owner_id: userId, name: template.label, board_type: type })
      .select('id')
      .single();

    boardId = newBoard!.id;

    await supabase.from('columns').insert(
      template.columns.map((name, index) => ({
        board_id: boardId,
        name,
        position: index,
      }))
    );
  }

  const { data: columns } = await supabase
    .from('columns')
    .select('id, name, position')
    .eq('board_id', boardId)
    .order('position');

  const columnIds = (columns ?? []).map((c) => c.id);

  const { data: cards } = columnIds.length
    ? await supabase
        .from('cards')
        .select('id, title, priority, column_id, position, custom_fields')
        .in('column_id', columnIds)
        .order('position')
    : { data: [] };

  return { boardId, columns: columns ?? [], cards: cards ?? [] };
}
