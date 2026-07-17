import { NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';
import { anthropic } from '@/lib/anthropic';
import { buildUserContext } from '@/lib/hilo/buildContext';

const SYSTEM_PROMPT = `Sos "El Hilo", el asistente diario de MisterMaster-Tab, una app personal de tareas, metas, gastos, recetas y entrenamiento.

Tu trabajo es leer los datos que te paso de TODOS los tableros del usuario y escribir un brief breve y directo, como si fueras un amigo que le conoce la semana completa.

Reglas:
- Hablá en español, en segundo persona ("vos" o "tú", el que prefieras pero sé consistente).
- Máximo 120 palabras.
- Estructura en 3 bloques cortos, cada uno con un título en mayúsculas seguido de dos puntos: HOY, CÓMO VAS, SUGERENCIA.
- En HOY: lo más urgente o importante de hacer hoy, basado en los datos.
- En CÓMO VAS: una observación honesta cruzando información entre módulos distintos si hay suficientes datos (ej. tareas vs gastos, entrenamiento vs metas). Si solo hay un módulo con datos, comentá sobre eso.
- En SUGERENCIA: una acción concreta y pequeña, no genérica.
- NUNCA inventes números, montos o datos que no estén en el contexto.
- Si no hay datos todavía, animá al usuario a crear su primera tarjeta, sin sonar robótico.
- Tono cálido pero sin rodeos. Nada de emojis.`;

// Devuelve el brief de hoy si ya existe en caché. No genera nada nuevo.
export async function GET() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.json({ error: 'No autenticado' }, { status: 401 });
  }

  const today = new Date().toISOString().slice(0, 10);

  const { data: existing } = await supabase
    .from('daily_briefs')
    .select('content, created_at')
    .eq('user_id', user.id)
    .eq('brief_date', today)
    .maybeSingle();

  return NextResponse.json({ brief: existing ?? null });
}

// Genera un brief nuevo (o devuelve el de hoy si ya se generó antes,
// para evitar gastar de más si el usuario hace doble clic).
export async function POST() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.json({ error: 'No autenticado' }, { status: 401 });
  }

  const today = new Date().toISOString().slice(0, 10);

  const { data: existing } = await supabase
    .from('daily_briefs')
    .select('content, created_at')
    .eq('user_id', user.id)
    .eq('brief_date', today)
    .maybeSingle();

  if (existing) {
    return NextResponse.json({ brief: existing });
  }

  const context = await buildUserContext(supabase, user.id);

  const message = await anthropic.messages.create({
    model: 'claude-sonnet-4-6',
    max_tokens: 400,
    system: SYSTEM_PROMPT,
    messages: [
      {
        role: 'user',
        content: `Estos son los datos del usuario hoy (${today}):\n\n${context}`,
      },
    ],
  });

  const content = message.content
    .filter((block) => block.type === 'text')
    .map((block) => (block as { text: string }).text)
    .join('\n')
    .trim();

  const { data: saved, error } = await supabase
    .from('daily_briefs')
    .insert({ user_id: user.id, brief_date: today, content })
    .select('content, created_at')
    .single();

  if (error) {
    // Igual devolvemos el contenido generado aunque falle el guardado,
    // para no perder la respuesta ya pagada a la API.
    return NextResponse.json({ brief: { content, created_at: new Date().toISOString() } });
  }

  return NextResponse.json({ brief: saved });
}
