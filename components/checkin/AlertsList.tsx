import type { Alert } from '@/lib/alerts/evaluateAlerts';

export function AlertsList({ alerts }: { alerts: Alert[] }) {
  if (alerts.length === 0) return null;

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 8, marginTop: 20 }}>
      {alerts.map((alert, i) => (
        <div
          key={i}
          style={{
            background: alert.severity === 'warning' ? 'rgba(255,184,77,0.08)' : 'rgba(0,217,255,0.06)',
            border: `1px solid ${alert.severity === 'warning' ? 'rgba(255,184,77,0.25)' : 'rgba(0,217,255,0.2)'}`,
            borderRadius: 8,
            padding: '10px 14px',
            fontSize: 13,
            color: alert.severity === 'warning' ? '#FFD9A0' : '#A0E8FF',
          }}
        >
          {alert.message}
        </div>
      ))}
    </div>
  );
}
