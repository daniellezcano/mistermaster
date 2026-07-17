export type UniversalState =
  | 'draft'
  | 'planned'
  | 'active'
  | 'in_progress'
  | 'paused'
  | 'blocked'
  | 'completed'
  | 'cancelled'
  | 'archived';

export type StateGroup = 'pending' | 'active' | 'terminal';

export type StateDefinition = {
  key: UniversalState;
  label: string;
  color: string;
  borderColor: string;  // para el borde de la tarjeta
  group: StateGroup;
};

export const UNIVERSAL_STATES: Record<UniversalState, StateDefinition> = {
  draft:       { key: 'draft',       label: 'Borrador',    color: '#6666AA', borderColor: 'rgba(102,102,170,0.25)',  group: 'pending'  },
  planned:     { key: 'planned',     label: 'Planificado', color: '#9B6FFF', borderColor: 'rgba(155,111,255,0.3)',   group: 'pending'  },
  active:      { key: 'active',      label: 'Activo',      color: '#3DFFA0', borderColor: 'rgba(61,255,160,0.25)',   group: 'active'   },
  in_progress: { key: 'in_progress', label: 'En progreso', color: '#00D9FF', borderColor: 'rgba(0,217,255,0.3)',     group: 'active'   },
  paused:      { key: 'paused',      label: 'Pausado',     color: '#FFB84D', borderColor: 'rgba(255,184,77,0.3)',    group: 'active'   },
  blocked:     { key: 'blocked',     label: 'Bloqueado',   color: '#FF3C7E', borderColor: 'rgba(255,60,126,0.45)',   group: 'active'   },
  completed:   { key: 'completed',   label: 'Completado',  color: '#3DFFA0', borderColor: 'rgba(74,74,106,0.2)',     group: 'terminal' },
  cancelled:   { key: 'cancelled',   label: 'Cancelado',   color: '#FF6B81', borderColor: 'rgba(255,107,129,0.2)',   group: 'terminal' },
  archived:    { key: 'archived',    label: 'Archivado',   color: '#4A4A6A', borderColor: 'rgba(74,74,106,0.15)',    group: 'terminal' },
};

// Agrupaciones semánticas — útiles para el Centro de Control y El Hilo
export const PENDING_STATES:  UniversalState[] = ['draft', 'planned'];
export const ACTIVE_STATES:   UniversalState[] = ['active', 'in_progress', 'paused', 'blocked'];
export const TERMINAL_STATES: UniversalState[] = ['completed', 'cancelled', 'archived'];

// Los estados que merecen alerta si tienen items
export const ALERT_STATES: UniversalState[] = ['blocked', 'paused'];
