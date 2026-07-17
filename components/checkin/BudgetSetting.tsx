'use client';

import { useState } from 'react';
import { saveBudget } from '@/app/dashboard/resumen/actions';

export function BudgetSetting({ currentBudget }: { currentBudget: number | null }) {
  const [value, setValue] = useState(currentBudget?.toString() ?? '');
  const [editing, setEditing] = useState(!currentBudget);
  const [saving, setSaving] = useState(false);

  async function handleSave() {
    if (!value) return;
    setSaving(true);
    await saveBudget(Number(value));
    setSaving(false);
    setEditing(false);
  }

  if (!editing) {
    return (
      <button
        onClick={() => setEditing(true)}
        style={{ background: 'none', border: 'none', color: '#6666A0', fontSize: 12, cursor: 'pointer', marginTop: 8, padding: 0 }}
      >
        Presupuesto mensual: ${currentBudget} · editar
      </button>
    );
  }

  return (
    <div style={{ display: 'flex', gap: 8, alignItems: 'center', marginTop: 8 }}>
      <input
        type="number"
        value={value}
        onChange={(e) => setValue(e.target.value)}
        placeholder="Presupuesto mensual"
        style={{
          background: 'rgba(255,255,255,0.03)',
          border: '1px solid rgba(var(--accent-rgb), 0.2)',
          borderRadius: 6,
          padding: '6px 10px',
          fontSize: 12,
          color: '#E0E0F0',
          width: 160,
        }}
      />
      <button
        onClick={handleSave}
        disabled={saving}
        style={{
          background: 'rgba(var(--accent-rgb), 0.15)',
          border: 'none',
          borderRadius: 6,
          color: 'var(--accent)',
          fontSize: 12,
          padding: '6px 12px',
          cursor: 'pointer',
        }}
      >
        {saving ? '...' : 'Guardar'}
      </button>
    </div>
  );
}
