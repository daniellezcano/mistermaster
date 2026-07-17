'use client';

import { useEffect, useState } from 'react';

type Brief = { content: string; created_at: string };

export function Hilo() {
  const [brief, setBrief]          = useState<Brief | null>(null);
  const [loading, setLoading]      = useState(false);
  const [checkedCache, setChecked] = useState(false);

  useEffect(() => {
    fetch('/api/hilo')
      .then((res) => res.json())
      .then((data) => setBrief(data.brief ?? null))
      .finally(() => setChecked(true));
  }, []);

  async function handleGenerate() {
    if (loading) return;
    setLoading(true);
    try {
      const res  = await fetch('/api/hilo', { method: 'POST' });
      const data = await res.json();
      setBrief(data.brief ?? null);
    } finally {
      setLoading(false);
    }
  }

  if (!checkedCache) return null;

  // El botón "Generar" se muestra deshabilitado y sin interacción
  // cuando ya hay un brief generado hoy — no hay forma de presionarlo.
  const briefAlreadyGenerated = !!brief && !loading;

  return (
    <div
      style={{
        background: 'rgba(var(--accent-rgb),0.05)',
        border: '1px solid rgba(var(--accent-rgb),0.2)',
        borderRadius: 14, padding: '20px 24px', marginBottom: 24,
      }}
    >
      {/* Encabezado */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
        <span style={{
          fontSize: '0.7rem', fontWeight: 600,
          letterSpacing: 3, textTransform: 'uppercase', color: 'var(--accent)',
        }}>
          El Hilo de hoy
        </span>
        {briefAlreadyGenerated && (
          <span style={{ fontSize: '0.68rem', color: '#4A4A6A', display: 'flex', alignItems: 'center', gap: 5 }}>
            <span style={{ color: '#3DFFA0' }}>✓</span> Generado hoy
          </span>
        )}
      </div>

      {/* Sin brief todavía */}
      {!brief && !loading && (
        <div>
          <p style={{ fontSize: '0.85rem', color: '#6666A0', marginBottom: 14 }}>
            No generaste el brief de hoy todavía. APAGADO TEMPORALMENTE
          </p>
          <button
            onClick={handleGenerate}
            disabled={true} // esto es para que no sea presionable
            style={{
              background: 'linear-gradient(90deg, var(--gradient-from), var(--gradient-mid))',
              border: 'none', borderRadius: 8, color: 'white',
              padding: '8px 18px', fontSize: '0.85rem', fontWeight: 600, cursor: 'pointer',
            }}
          >
            Generar mi brief de hoy
          </button>
        </div>
      )}

      {/* Generando */}
      {loading && (
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <span style={{
            display: 'inline-block', width: 14, height: 14, borderRadius: '50%',
            border: '2px solid rgba(var(--accent-rgb),0.3)', borderTopColor: 'var(--accent)',
            animation: 'hilo-spin 0.8s linear infinite',
          }}/>
          <span style={{ fontSize: '0.85rem', color: '#6666A0' }}>Pensando...</span>
          <style>{`@keyframes hilo-spin { to { transform: rotate(360deg); } }`}</style>
        </div>
      )}

      {/* Brief generado */}
      {brief && !loading && (
        <>
          <p style={{
            fontSize: '0.9rem', color: '#D0D0E8',
            whiteSpace: 'pre-wrap', lineHeight: 1.65, margin: 0,
          }}>
            {brief.content}
          </p>

          {/* Botón regenerar: grisado, completamente deshabilitado, sin cursor de clic */}
          <button
            disabled
            style={{
              marginTop: 14,
              background: 'none',
              border: 'none',
              color: '#2A2A3A',          // gris muy oscuro, casi invisible
              fontSize: '0.72rem',
              cursor: 'not-allowed',     // cursor que comunica "no se puede"
              padding: 0,
              pointerEvents: 'none',     // bloquea cualquier interacciónd
              textDecoration: 'line-through',
              textDecorationColor: '#2A2A3A',
            }}
            aria-hidden="true"           // lo oculta de lectores de pantalla también
          >
            Regenerar
          </button>
        </>
      )}
    </div>
  );
}
