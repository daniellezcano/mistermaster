export function MetricCard({
  label,
  display,
  accent,
}: {
  label: string;
  display: string;
  accent: string;
}) {
  return (
    <div
      style={{
        background: 'rgba(255,255,255,0.02)',
        border: '1px solid rgba(var(--accent-rgb), 0.15)',
        borderRadius: 10,
        padding: '14px 16px',
      }}
    >
      <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginBottom: 8 }}>
        <span style={{ width: 6, height: 6, borderRadius: '50%', background: accent, flexShrink: 0 }} />
        <span style={{ fontSize: 12, color: '#7A7AA0' }}>{label}</span>
      </div>
      <span style={{ fontSize: 18, fontWeight: 600, color: '#E0E0F0' }}>{display}</span>
    </div>
  );
}
