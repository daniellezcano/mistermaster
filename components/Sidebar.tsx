'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { BOARD_TEMPLATES, type BoardType } from '@/lib/boardTemplates';

export function Sidebar({ visibleModules }: { visibleModules: BoardType[] }) {
  const pathname = usePathname();

  const specialLinks = [
    { href: '/dashboard/resumen',  label: 'Resumen'     },
    { href: '/dashboard/calendar', label: 'Calendario'  },
  ];

  return (
    <nav style={{
      width: 220,
      flexShrink: 0,
      background: '#060818',
      borderRight: '1px solid rgba(var(--accent-rgb),0.15)',
      padding: '32px 16px',
      display: 'flex',
      flexDirection: 'column',
    }}>
      {/* Logo */}
      <div style={{
        fontFamily: 'Syne, system-ui, sans-serif',
        fontWeight: 800,
        fontSize: '1.05rem',
        color: '#E0E0FF',
        marginBottom: 28,
        paddingLeft: 8,
        letterSpacing: -0.5,
      }}>
        MISTER
        <span style={{
          background: 'linear-gradient(90deg, var(--gradient-from), var(--gradient-mid))',
          WebkitBackgroundClip: 'text',
          WebkitTextFillColor: 'transparent',
        }}>MASTER</span>
      </div>

      {/* Resumen + Calendario */}
      {specialLinks.map(({ href, label }) => {
        const active = pathname === href;
        return (
          <Link key={href} href={href} style={{
            display: 'flex', alignItems: 'center', gap: 10,
            padding: '10px 12px', borderRadius: 8, marginBottom: 6,
            fontSize: '0.85rem', fontWeight: 600, textDecoration: 'none',
            color: active ? '#E0E0FF' : '#8888AA',
            background: active ? 'rgba(var(--accent-rgb),0.18)' : 'rgba(255,255,255,0.02)',
            border: '1px solid rgba(var(--accent-rgb),0.2)',
          }}>
            {label}
          </Link>
        );
      })}

      {/* Módulos */}
      <div style={{
        fontSize: '0.65rem', fontWeight: 600, letterSpacing: 1,
        color: '#3A3A5A', textTransform: 'uppercase',
        padding: '12px 12px 8px',
      }}>
        Módulos
      </div>

      {visibleModules.map((type) => {
        const t = BOARD_TEMPLATES[type];
        const href = `/dashboard/${t.path}`;
        const active = pathname === href;
        return (
          <Link key={type} href={href} style={{
            display: 'flex', alignItems: 'center', gap: 10,
            padding: '10px 12px', borderRadius: 8, marginBottom: 4,
            fontSize: '0.85rem', fontWeight: 500, textDecoration: 'none',
            color: active ? '#E0E0FF' : '#5A5A7A',
            background: active ? 'rgba(var(--accent-rgb),0.12)' : 'transparent',
          }}>
            <span style={{
              width: 7, height: 7, borderRadius: '50%', background: t.accent, flexShrink: 0,
              boxShadow: active ? `0 0 6px ${t.accent}` : 'none',
            }}/>
            {t.label}
          </Link>
        );
      })}

      {/* Configuración (abajo) */}
      <div style={{ marginTop: 'auto', paddingTop: 16 }}>
        <Link href="/dashboard/settings" style={{
          display: 'flex', alignItems: 'center', gap: 10,
          padding: '10px 12px', borderRadius: 8,
          fontSize: '0.8rem', fontWeight: 500, textDecoration: 'none',
          color: pathname === '/dashboard/settings' ? '#E0E0FF' : '#5A5A7A',
          background: pathname === '/dashboard/settings' ? 'rgba(var(--accent-rgb),0.12)' : 'transparent',
        }}>
          Configuración
        </Link>
      </div>
    </nav>
  );
}
