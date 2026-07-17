'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { BOARD_TEMPLATES, BOARD_TYPES, type BoardType } from '@/lib/boardTemplates';
import { saveVisibleModules } from '@/app/dashboard/settings/actions';

export function ModuleVisibilityForm({ currentVisible }: { currentVisible: BoardType[] }) {
  const [visible, setVisible] = useState<Set<BoardType>>(new Set(currentVisible));
  const [saving, setSaving] = useState(false);
  const router = useRouter();

  function toggle(type: BoardType) {
    setVisible((prev) => {
      const next = new Set(prev);
      if (next.has(type)) {
        // Siempre dejamos al menos un módulo visible
        if (next.size === 1) return next;
        next.delete(type);
      } else {
        next.add(type);
      }
      return next;
    });
  }

  async function handleSave() {
    setSaving(true);
    await saveVisibleModules(Array.from(visible));
    setSaving(false);
    router.refresh(); // así el sidebar se actualiza sin recargar la página a mano
  }

  return (
    <div>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 8, maxWidth: 320 }}>
        {BOARD_TYPES.map((type) => {
          const template = BOARD_TEMPLATES[type];
          const checked = visible.has(type);

          return (
            <label
              key={type}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: 10,
                padding: '10px 14px',
                borderRadius: 8,
                background: 'rgba(255,255,255,0.02)',
                border: '1px solid rgba(var(--accent-rgb), 0.15)',
                cursor: 'pointer',
                fontSize: 13,
                color: '#D0D0E8',
              }}
            >
              <input type="checkbox" checked={checked} onChange={() => toggle(type)} />
              <span
                style={{ width: 7, height: 7, borderRadius: '50%', background: template.accent, flexShrink: 0 }}
              />
              {template.label}
            </label>
          );
        })}
      </div>

      <button
        onClick={handleSave}
        disabled={saving}
        style={{
          marginTop: 16,
          padding: '8px 18px',
          borderRadius: 8,
          border: 'none',
          background: 'linear-gradient(90deg, var(--gradient-from), var(--gradient-mid))',
          color: 'white',
          fontWeight: 600,
          fontSize: 13,
          cursor: saving ? 'not-allowed' : 'pointer',
          opacity: saving ? 0.6 : 1,
        }}
      >
        {saving ? 'Guardando...' : 'Guardar cambios'}
      </button>
    </div>
  );
}
