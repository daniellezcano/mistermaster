'use client';

import { useState } from 'react';
import { saveCheckIn, addHabit } from '@/app/dashboard/resumen/actions';

type Habit = { id: string; name: string };
type TodayLog = {
  sleep_hours: number | null;
  mood: number | null;
  screen_time_minutes: number | null;
  habit_completions: Record<string, boolean>;
} | null;

const MOOD_EMOJIS = ['😞', '😕', '😐', '🙂', '😄'];

export function CheckInForm({ habits, todayLog }: { habits: Habit[]; todayLog: TodayLog }) {
  const [sleepHours, setSleepHours] = useState(todayLog?.sleep_hours?.toString() ?? '');
  const [mood, setMood] = useState(todayLog?.mood ?? 0);
  const [screenTime, setScreenTime] = useState(todayLog?.screen_time_minutes?.toString() ?? '');
  const [completions, setCompletions] = useState<Record<string, boolean>>(
    todayLog?.habit_completions ?? {}
  );
  const [newHabit, setNewHabit] = useState('');
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);

  function toggleHabit(id: string) {
    setCompletions((prev) => ({ ...prev, [id]: !prev[id] }));
    setSaved(false);
  }

  async function handleSave() {
    setSaving(true);
    setSaved(false);
    await saveCheckIn({
      sleepHours: sleepHours ? Number(sleepHours) : undefined,
      mood: mood || undefined,
      screenTimeMinutes: screenTime ? Number(screenTime) : undefined,
      habitCompletions: completions,
    });
    setSaving(false);
    setSaved(true);
  }

  async function handleAddHabit(e: React.FormEvent) {
    e.preventDefault();
    if (!newHabit.trim()) return;
    await addHabit(newHabit);
    setNewHabit('');
  }

  const inputStyle: React.CSSProperties = {
    background: 'rgba(255,255,255,0.03)',
    border: '1px solid rgba(var(--accent-rgb), 0.2)',
    borderRadius: 8,
    padding: '8px 12px',
    fontSize: 13,
    color: '#E0E0F0',
    outline: 'none',
    width: '100%',
  };

  return (
    <div
      style={{
        background: 'rgba(var(--accent-rgb), 0.04)',
        border: '1px solid rgba(var(--accent-rgb), 0.18)',
        borderRadius: 14,
        padding: 20,
        marginBottom: 24,
      }}
    >
      <span
        style={{
          fontSize: 12,
          fontWeight: 600,
          letterSpacing: 2,
          color: 'var(--accent)',
          textTransform: 'uppercase',
        }}
      >
        Check-in de hoy
      </span>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 12, marginTop: 14 }}>
        <div>
          <label style={{ fontSize: 11, color: '#6666A0', display: 'block', marginBottom: 4 }}>
            Horas de sueño
          </label>
          <input
            type="number"
            step="0.5"
            min="0"
            max="14"
            value={sleepHours}
            onChange={(e) => { setSleepHours(e.target.value); setSaved(false); }}
            style={inputStyle}
            placeholder="7.5"
          />
        </div>

        <div>
          <label style={{ fontSize: 11, color: '#6666A0', display: 'block', marginBottom: 4 }}>
            Ánimo
          </label>
          <div style={{ display: 'flex', gap: 4 }}>
            {[1, 2, 3, 4, 5].map((n) => (
              <button
                key={n}
                type="button"
                onClick={() => { setMood(n); setSaved(false); }}
                style={{
                  flex: 1,
                  padding: '6px 0',
                  borderRadius: 6,
                  border: '1px solid rgba(var(--accent-rgb), 0.2)',
                  background: mood === n ? 'rgba(var(--accent-rgb), 0.25)' : 'transparent',
                  cursor: 'pointer',
                  fontSize: 14,
                }}
              >
                {MOOD_EMOJIS[n - 1]}
              </button>
            ))}
          </div>
        </div>

        <div>
          <label style={{ fontSize: 11, color: '#6666A0', display: 'block', marginBottom: 4 }}>
            Pantalla (min, aprox.)
          </label>
          <input
            type="number"
            min="0"
            value={screenTime}
            onChange={(e) => { setScreenTime(e.target.value); setSaved(false); }}
            style={inputStyle}
            placeholder="180"
          />
        </div>
      </div>

      {habits.length > 0 && (
        <div style={{ marginTop: 16 }}>
          <label style={{ fontSize: 11, color: '#6666A0', display: 'block', marginBottom: 6 }}>
            Hábitos de hoy
          </label>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
            {habits.map((habit) => (
              <button
                key={habit.id}
                type="button"
                onClick={() => toggleHabit(habit.id)}
                style={{
                  padding: '6px 12px',
                  borderRadius: 20,
                  fontSize: 12,
                  cursor: 'pointer',
                  border: '1px solid rgba(var(--accent-rgb), 0.25)',
                  background: completions[habit.id] ? 'rgba(61,255,160,0.15)' : 'transparent',
                  color: completions[habit.id] ? '#3DFFA0' : '#8888AA',
                }}
              >
                {completions[habit.id] ? '✓ ' : ''}
                {habit.name}
              </button>
            ))}
          </div>
        </div>
      )}

      <form onSubmit={handleAddHabit} style={{ display: 'flex', gap: 8, marginTop: 12 }}>
        <input
          value={newHabit}
          onChange={(e) => setNewHabit(e.target.value)}
          placeholder="Agregar hábito nuevo (ej: meditar)"
          style={{ ...inputStyle, fontSize: 12 }}
        />
        <button
          type="submit"
          style={{
            background: 'rgba(var(--accent-rgb), 0.12)',
            border: '1px solid rgba(var(--accent-rgb), 0.25)',
            borderRadius: 8,
            color: 'var(--accent)',
            fontSize: 12,
            padding: '0 14px',
            cursor: 'pointer',
          }}
        >
          +
        </button>
      </form>

      <button
        onClick={handleSave}
        disabled={saving}
        style={{
          marginTop: 16,
          width: '100%',
          padding: 10,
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
        {saving ? 'Guardando...' : saved ? 'Guardado ✓' : 'Guardar check-in de hoy'}
      </button>
    </div>
  );
}
