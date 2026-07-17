import type { UniversalState } from '@/lib/states';

export type BoardType =
  | 'tasks' | 'goals' | 'expenses' | 'recipes' | 'training' | 'notes';

export type FieldDef = {
  key: string;
  label: string;
  type: 'number' | 'text' | 'currency' | 'textarea' | 'date' | 'time';
};

export type BoardTemplate = {
  type: BoardType;
  label: string;
  path: string;
  accent: string;
  columns: string[];
  fields: FieldDef[];
  stateMap: Record<string, UniversalState>;
};

export const BOARD_TEMPLATES: Record<BoardType, BoardTemplate> = {
  tasks: {
    type: 'tasks', label: 'Tareas', path: 'tasks', accent: '#9B6FFF',
    columns: ['Por hacer', 'En progreso', 'Hecho'],
    fields: [
      { key: 'due_date', label: 'Fecha límite', type: 'date' },
      { key: 'due_time', label: 'Horario',      type: 'time' },
    ],
    stateMap: { 'Por hacer': 'planned', 'En progreso': 'in_progress', 'Hecho': 'completed' },
  },
  goals: {
    type: 'goals', label: 'Metas', path: 'goals', accent: '#3DFFA0',
    columns: ['En progreso', 'Logradas'],
    fields: [
      { key: 'target',   label: 'Meta (ej: 10)',     type: 'number' },
      { key: 'current',  label: 'Progreso actual',   type: 'number' },
      { key: 'unit',     label: 'Unidad (km, $...)', type: 'text'   },
      { key: 'deadline', label: 'Fecha límite',      type: 'date'   },
      { key: 'deadline_time', label: 'Horario',      type: 'time'   },
    ],
    stateMap: { 'En progreso': 'active', 'Logradas': 'completed' },
  },
  expenses: {
    type: 'expenses', label: 'Gastos', path: 'expenses', accent: '#FF3C7E',
    columns: ['Fijos', 'Variables', 'Ahorro'],
    fields: [
      { key: 'amount',   label: 'Monto',     type: 'currency' },
      { key: 'category', label: 'Categoría', type: 'text'     },
      { key: 'date',     label: 'Fecha',     type: 'date'     },
      { key: 'time',     label: 'Horario',   type: 'time'     },
    ],
    stateMap: { 'Fijos': 'active', 'Variables': 'active', 'Ahorro': 'planned' },
  },
  recipes: {
    type: 'recipes', label: 'Recetas', path: 'recipes', accent: '#FFB84D',
    columns: ['Por probar', 'Favoritas'],
    fields: [
      { key: 'time',     label: 'Tiempo (min)', type: 'number' },
      { key: 'servings', label: 'Porciones',    type: 'number' },
    ],
    stateMap: { 'Por probar': 'planned', 'Favoritas': 'active' },
  },
  training: {
    type: 'training', label: 'Entrenamiento', path: 'training', accent: '#00D9FF',
    columns: ['Esta semana', 'Hechos'],
    fields: [
      { key: 'sets',           label: 'Series',       type: 'number' },
      { key: 'reps',           label: 'Repeticiones', type: 'number' },
      { key: 'scheduled_date', label: 'Fecha',        type: 'date'   },
      { key: 'scheduled_time', label: 'Horario',      type: 'time'   },
    ],
    stateMap: { 'Esta semana': 'planned', 'Hechos': 'completed' },
  },
  notes: {
    type: 'notes', label: 'Notas', path: 'notes', accent: '#F0E060',
    columns: ['Inbox', 'Activas', 'Archivadas'],
    fields: [
      { key: 'body', label: 'Contenido', type: 'textarea' },
    ],
    stateMap: { 'Inbox': 'draft', 'Activas': 'active', 'Archivadas': 'archived' },
  },
};

export const BOARD_TYPES = Object.keys(BOARD_TEMPLATES) as BoardType[];

export const CALENDAR_BOARD_TYPES = BOARD_TYPES.filter((type) =>
  BOARD_TEMPLATES[type].fields.some((f) => f.type === 'date')
);
