'use client';

import { useRouter } from 'next/navigation';
import { createClient } from '@/lib/supabase/client';

export function SignOutButton() {
  const router = useRouter();
  const supabase = createClient();

  async function handleClick() {
    await supabase.auth.signOut();
    router.push('/login');
    router.refresh();
  }

  return <button onClick={handleClick}>Cerrar sesión</button>;
}
