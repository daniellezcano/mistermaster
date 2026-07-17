import type { CrossModuleStats } from '@/lib/states/getCrossModuleStats';
import { BOARD_TEMPLATES } from '@/lib/boardTemplates';

export function StateWidget({ stats }: { stats: CrossModuleStats }) {
  const pending  = stats.counts.filter((c) => c.group === 'pending');
  const active   = stats.counts.filter((c) => c.group === 'active');
  const terminal = stats.counts.filter((c) => c.group === 'terminal');

  if (stats.counts.length === 0) {
    return (
      <p style={{ fontSize: 13, color: '#4A4A6A', margin: 0 }}>
        Cargá tarjetas en tus módulos para ver el estado global aquí.
      </p>
    );
  }

  return (
    <div>
      {stats.hasAlerts && (
        <div style={{
          background: 'rgba(255,60,126,0.08)', border: '1px solid rgba(255,60,126,0.22)',
          borderRadius: 8, padding: '8px 14px', marginBottom: 14,
          fontSize: 13, color: '#FF7BAA',
        }}>
          Tenés items bloqueados o pausados — revisalos hoy.
        </div>
      )}

      <div style={{ display: 'flex', gap: 20, flexWrap: 'wrap' }}>
        {[
          { title: 'Pendiente', items: pending },
          { title: 'En vuelo', items: active },
          { title: 'Terminado', items: terminal },
        ].map(({ title, items }) => {
          if (items.length === 0) return null;
          return (
            <div key={title} style={{ flex: '1 1 160px' }}>
              <p style={{ fontSize: '0.68rem', fontWeight: 600, letterSpacing: 1, color: '#4A4A6A', textTransform: 'uppercase', margin: '0 0 8px' }}>
                {title}
              </p>
              {items.map((c) => (
                <div key={c.state} style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 6 }}>
                  <span style={{ width: 7, height: 7, borderRadius: '50%', background: c.color, flexShrink: 0 }} />
                  <span style={{ fontSize: 13, color: '#C0C0D8', flex: 1 }}>{c.label}</span>
                  <span style={{ fontSize: 13, fontWeight: 600, color: c.color }}>{c.total}</span>
                </div>
              ))}
            </div>
          );
        })}
      </div>

      {/* Detalle por módulo si hay más de un módulo con datos */}
      {stats.counts.some((c) => Object.keys(c.byModule).length > 1) && (
        <details style={{ marginTop: 16 }}>
          <summary style={{ fontSize: 12, color: '#6666A0', cursor: 'pointer' }}>Ver por módulo</summary>
          <div style={{ marginTop: 10, display: 'flex', flexDirection: 'column', gap: 4 }}>
            {stats.counts
              .filter((c) => c.total > 0)
              .map((c) => (
                <div key={c.state}>
                  {Object.entries(c.byModule).map(([moduleType, count]) => (
                    <div key={moduleType} style={{ display: 'flex', gap: 8, alignItems: 'center', fontSize: 12, color: '#6666A0', paddingLeft: 12 }}>
                      <span style={{ width: 6, height: 6, borderRadius: '50%', background: BOARD_TEMPLATES[moduleType as keyof typeof BOARD_TEMPLATES]?.accent ?? '#666', flexShrink: 0 }} />
                      <span style={{ flex: 1 }}>{BOARD_TEMPLATES[moduleType as keyof typeof BOARD_TEMPLATES]?.label ?? moduleType}</span>
                      <span style={{ color: c.color }}>{count} {c.label.toLowerCase()}</span>
                    </div>
                  ))}
                </div>
              ))}
          </div>
        </details>
      )}
    </div>
  );
}
