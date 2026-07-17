'use server';

import { createClient } from '@/lib/supabase/server';
import { revalidatePath } from 'next/cache';

export async function addCard(
  columnId: string,
  title: string,
  customFields: Record<string, unknown> = {}
) {
  if (!title.trim()) return null;
  const supabase = await createClient();
  const { data, error } = await supabase
    .from('cards')
    .insert({ column_id: columnId, title: title.trim(), custom_fields: customFields })
    .select('id, title, priority, column_id, position, custom_fields')
    .single();
  revalidatePath('/dashboard', 'layout');
  if (error) return null;
  return data;
}

export async function moveCard(cardId: string, newColumnId: string) {
  const supabase = await createClient();
  await supabase.from('cards').update({ column_id: newColumnId }).eq('id', cardId);
  revalidatePath('/dashboard', 'layout');
}

export async function deleteCard(cardId: string) {
  const supabase = await createClient();
  await supabase.from('cards').delete().eq('id', cardId);
  revalidatePath('/dashboard', 'layout');
}

// Edición inline: actualiza título y todos los custom_fields de una vez
export async function updateCardFull(
  cardId: string,
  title: string,
  customFields: Record<string, unknown>
) {
  if (!title.trim()) return;
  const supabase = await createClient();
  await supabase
    .from('cards')
    .update({ title: title.trim(), custom_fields: customFields })
    .eq('id', cardId);
  revalidatePath('/dashboard', 'layout');
}

// Usada por el editor inline de Notas (solo body)
export async function updateCard(cardId: string, customFields: Record<string, unknown>) {
  const supabase = await createClient();
  await supabase.from('cards').update({ custom_fields: customFields }).eq('id', cardId);
  revalidatePath('/dashboard', 'layout');
}
