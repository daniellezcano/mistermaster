'use client';

import { useState } from 'react';
import type { CalendarEvent } from '@/app/dashboard/calendar/page';

const MONTH_NAMES = ['Enero','Febrero','Marzo','Abril','Mayo','Junio',
  'Julio','Agosto','Septiembre','Octubre','Noviembre','Diciembre'];
const DAY_NAMES = ['Lu','Ma','Mi','Ju','Vi','Sa','Do'];

function getMonthDays(year: number, month: number): (Date | null)[] {
  const first = new Date(year, month, 1);
  const last  = new Date(year, month + 1, 0);
  const startDow = (first.getDay() + 6) % 7;
  const days: (Date | null)[] = Array(startDow).fill(null);
  for (let d = 1; d <= last.getDate(); d++) days.push(new Date(year, month, d));
  while (days.length % 7 !== 0) days.push(null);
  return days;
}

function toDateStr(d: Date) { return d.toISOString().slice(0, 10); }

function formatTime(time: string | null): string {
  if (!time) return '';
  // "14:30" → "14:30 hs"
  return `${time} hs`;
}

export function CalendarView({ events }: { events: CalendarEvent[] }) {
  const today    = new Date();
  const todayStr = toDateStr(today);

  const [view, setView]               = useState({ year: today.getFullYear(), month: today.getMonth() });
  const [selectedDate, setSelected]   = useState<string | null>(null);

  function prevMonth() {
    setView((v) => v.month === 0 ? { year: v.year - 1, month: 11 } : { ...v, month: v.month - 1 });
    setSelected(null);
  }
  function nextMonth() {
    setView((v) => v.month === 11 ? { year: v.year + 1, month: 0 } : { ...v, month: v.month + 1 });
    setSelected(null);
  }

  const days = getMonthDays(view.year, view.month);

  const byDate = events.reduce<Record<string, CalendarEvent[]>>((acc, e) => {
    if (!acc[e.date]) acc[e.date] = [];
    acc[e.date].push(e);
    return acc;
  }, {});

  const selectedEvents = selectedDate ? (byDate[selectedDate] ?? []) : [];

  const btnStyle: React.CSSProperties = {
    background: 'rgba(255,255,255,0.04)',
    border: '1px solid rgba(var(--accent-rgb),0.2)',
    borderRadius: 6, color: '#B0B0D0', fontSize: 13,
    padding: '4px 12px', cursor: 'pointer',
  };

  return (
    <div>
      {/* Navegación */}
      <div style={{ display: 'flex', alignItems: 'center', gap: 16, marginBottom: 20 }}>
        <button onClick={prevMonth} style={btnStyle}>◄</button>
        <span style={{ fontFamily: 'Syne, sans-serif', fontWeight: 700, fontSize: '1.1rem', color: '#E0E0FF', minWidth: 180, textAlign: 'center' }}>
          {MONTH_NAMES[view.month]} {view.year}
        </span>
        <button onClick={nextMonth} style={btnStyle}>►</button>
        {(view.year !== today.getFullYear() || view.month !== today.getMonth()) && (
          <button onClick={() => { setView({ year: today.getFullYear(), month: today.getMonth() }); setSelected(null); }}
            style={{ ...btnStyle, fontSize: 11 }}>Hoy</button>
        )}
      </div>

      {/* Leyenda */}
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 12, marginBottom: 16 }}>
        {[
          { label: 'Tareas', accent: '#9B6FFF' },
          { label: 'Metas', accent: '#3DFFA0' },
          { label: 'Gastos', accent: '#FF3C7E' },
          { label: 'Entrenamiento', accent: '#00D9FF' },
        ].map((m) => (
          <span key={m.label} style={{ display: 'flex', alignItems: 'center', gap: 5, fontSize: 11, color: '#6666A0' }}>
            <span style={{ width: 8, height: 8, borderRadius: '50%', background: m.accent, display: 'inline-block' }} />
            {m.label}
          </span>
        ))}
      </div>

      {/* Nombres de días */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(7,1fr)', gap: 4, marginBottom: 4 }}>
        {DAY_NAMES.map((d) => (
          <div key={d} style={{ textAlign: 'center', fontSize: 11, fontWeight: 600, color: '#4A4A6A', padding: '4px 0' }}>{d}</div>
        ))}
      </div>

      {/* Grilla */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(7,1fr)', gap: 4 }}>
        {days.map((day, i) => {
          if (!day) return <div key={`e-${i}`} />;
          const dateStr   = toDateStr(day);
          const dayEvents = byDate[dateStr] ?? [];
          const isToday   = dateStr === todayStr;
          const isSel     = dateStr === selectedDate;
          const MAX = 2;

          return (
            <div
              key={dateStr}
              onClick={() => setSelected(isSel ? null : dateStr)}
              style={{
                minHeight: 80,
                background: isSel ? 'rgba(var(--accent-rgb),0.15)'
                  : isToday ? 'rgba(var(--accent-rgb),0.07)' : 'rgba(255,255,255,0.02)',
                border: isToday ? '1px solid rgba(var(--accent-rgb),0.6)'
                  : isSel ? '1px solid rgba(var(--accent-rgb),0.4)' : '1px solid rgba(255,255,255,0.05)',
                borderRadius: 8, padding: '6px 5px', cursor: 'pointer', transition: 'background 0.15s',
              }}
            >
              <span style={{
                display: 'block', fontSize: 12, fontWeight: isToday ? 700 : 400,
                color: isToday ? 'var(--accent)' : '#5A5A7A', marginBottom: 3, textAlign: 'right',
              }}>
                {day.getDate()}
              </span>
              {dayEvents.slice(0, MAX).map((e) => (
                <div key={e.id} style={{
                  fontSize: 10, padding: '2px 4px', borderRadius: 3,
                  background: `${e.accent}20`, borderLeft: `2px solid ${e.accent}`,
                  color: '#D0D0E8', marginBottom: 2, overflow: 'hidden',
                  textOverflow: 'ellipsis', whiteSpace: 'nowrap',
                }}>
                  {e.time ? `${e.time} ` : ''}{e.title}
                </div>
              ))}
              {dayEvents.length > MAX && (
                <span style={{ fontSize: 10, color: '#6666A0' }}>+{dayEvents.length - MAX} más</span>
              )}
            </div>
          );
        })}
      </div>

      {/* Panel de detalle del día */}
      {selectedDate && (
        <div style={{
          marginTop: 20, background: 'rgba(255,255,255,0.02)',
          border: '1px solid rgba(var(--accent-rgb),0.15)',
          borderRadius: 12, padding: '16px 20px',
        }}>
          <p style={{ fontSize: 12, fontWeight: 600, color: '#7070A0', margin: '0 0 12px', textTransform: 'uppercase', letterSpacing: 1 }}>
            {new Date(selectedDate + 'T12:00:00').toLocaleDateString('es-AR', { weekday: 'long', day: 'numeric', month: 'long' })}
          </p>
          {selectedEvents.length === 0 ? (
            <p style={{ fontSize: 13, color: '#4A4A6A', margin: 0 }}>Sin eventos para este día.</p>
          ) : (
            selectedEvents.map((e) => (
              <div key={e.id} style={{
                display: 'flex', alignItems: 'center', gap: 10,
                padding: '8px 0', borderBottom: '1px solid rgba(255,255,255,0.04)',
              }}>
                <span style={{ width: 8, height: 8, borderRadius: '50%', background: e.accent, flexShrink: 0 }} />
                <span style={{ fontSize: 11, color: e.accent, minWidth: 90 }}>{e.moduleName}</span>
                <span style={{ fontSize: 13, color: '#D0D0E8', flex: 1 }}>{e.title}</span>
                {e.time && (
                  <span style={{
                    fontSize: 11, color: '#9090B0',
                    background: 'rgba(255,255,255,0.05)',
                    padding: '2px 8px', borderRadius: 20, flexShrink: 0,
                  }}>
                    {formatTime(e.time)}
                  </span>
                )}
              </div>
            ))
          )}
        </div>
      )}

      {events.length === 0 && (
        <p style={{ marginTop: 24, fontSize: 13, color: '#4A4A6A', textAlign: 'center' }}>
          Todavía no hay eventos. Agregá una fecha a alguna tarea o meta para verla acá.
        </p>
      )}
    </div>
  );
}
