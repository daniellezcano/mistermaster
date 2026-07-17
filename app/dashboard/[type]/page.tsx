import { notFound, redirect } from 'next/navigation';
import { createClient } from '@/lib/supabase/server';
import { ensureBoard } from '@/lib/boards/ensureBoard';
import { BOARD_TEMPLATES, type BoardType } from '@/lib/boardTemplates';
import { Board } from '@/components/Board';

export default async function ModuleBoardPage({
  params,
}: {
  params: Promise<{ type: string }>;
}) {
  const { type } = await params;

  if (!(type in BOARD_TEMPLATES)) {
    notFound();
  }

  const boardType = type as BoardType;
  const template  = BOARD_TEMPLATES[boardType];

  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect('/login');

  const { columns, cards } = await ensureBoard(supabase, user.id, boardType);

  return (
    <div>
      <h1 style={{
        fontFamily: 'Syne, system-ui, sans-serif',
        fontSize: '1.6rem', color: '#E0E0FF', marginBottom: 20,
      }}>
        {template.label}
      </h1>
      {/* boardType es nuevo — permite que Board derive el estado de cada tarjeta */}
      <Board
        columns={columns}
        initialCards={cards}
        fields={template.fields}
        boardType={boardType}
      />
    </div>
  );
}
