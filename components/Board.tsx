'use client';

import { useState, useRef } from 'react';
import { DndContext, useDraggable, useDroppable, type DragEndEvent } from '@dnd-kit/core';
import { addCard, moveCard, deleteCard, updateCardFull, updateCard } from '@/app/dashboard/actions';
import { BOARD_TEMPLATES, type BoardType, type FieldDef } from '@/lib/boardTemplates';
import { UNIVERSAL_STATES, type UniversalState } from '@/lib/states';

type CardType = {
  id: string;
  title: string;
  priority: 'low' | 'normal' | 'high';
  column_id: string;
  position: number;
  custom_fields?: Record<string, unknown> | null;
};

type ColumnType = { id: string; name: string; position: number };

export function Board({
  columns, initialCards, fields = [], boardType,
}: {
  columns: ColumnType[];
  initialCards: CardType[];
  fields?: FieldDef[];
  boardType: BoardType;
}) {
  const [cards, setCards] = useState(initialCards);
  const isNotesBoard = fields.some((f) => f.type === 'textarea');

  const stateMap = BOARD_TEMPLATES[boardType].stateMap;
  const columnStateMap = new Map<string, UniversalState>(
    columns
      .map((c) => [c.id, stateMap[c.name] as UniversalState | undefined] as const)
      .filter((e): e is [string, UniversalState] => e[1] !== undefined)
  );

  function handleDragEnd(event: DragEndEvent) {
    const { active, over } = event;
    if (!over) return;
    const cardId = active.id as string;
    const targetColumnId = over.id as string;
    const card = cards.find((c) => c.id === cardId);
    if (!card || card.column_id === targetColumnId) return;
    setCards((prev) => prev.map((c) => (c.id === cardId ? { ...c, column_id: targetColumnId } : c)));
    moveCard(cardId, targetColumnId);
  }

  async function handleAddCard(columnId: string, title: string, customFields: Record<string, unknown>) {
    const tempId = `temp-${Date.now()}`;
    setCards((prev) => [
      ...prev,
      { id: tempId, title, priority: 'normal', column_id: columnId, position: 9999, custom_fields: customFields },
    ]);
    const created = await addCard(columnId, title, customFields);
    setCards((prev) =>
      created
        ? prev.map((c) => (c.id === tempId ? (created as CardType) : c))
        : prev.filter((c) => c.id !== tempId)
    );
  }

  function handleDeleteCard(cardId: string) {
    setCards((prev) => prev.filter((c) => c.id !== cardId));
    deleteCard(cardId);
  }

  function handleEditCard(cardId: string, newTitle: string, newFields: Record<string, unknown>) {
    setCards((prev) =>
      prev.map((c) =>
        c.id === cardId ? { ...c, title: newTitle, custom_fields: newFields } : c
      )
    );
    updateCardFull(cardId, newTitle, newFields);
  }

  function handleUpdateCard(cardId: string, newFields: Record<string, unknown>) {
    setCards((prev) =>
      prev.map((c) =>
        c.id === cardId ? { ...c, custom_fields: { ...(c.custom_fields ?? {}), ...newFields } } : c
      )
    );
    const card = cards.find((c) => c.id === cardId);
    updateCard(cardId, { ...(card?.custom_fields ?? {}), ...newFields });
  }

  return (
    <DndContext onDragEnd={handleDragEnd}>
      <div style={{ display: 'flex', gap: 16, alignItems: 'flex-start', overflowX: 'auto' }}>
        {columns.map((column) => (
          <Column
            key={column.id}
            column={column}
            cards={cards.filter((c) => c.column_id === column.id)}
            fields={fields}
            isNotesBoard={isNotesBoard}
            cardState={columnStateMap.get(column.id) ?? null}
            onAddCard={handleAddCard}
            onDeleteCard={handleDeleteCard}
            onEditCard={handleEditCard}
            onUpdateCard={handleUpdateCard}
          />
        ))}
      </div>
    </DndContext>
  );
}

function Column({
  column, cards, fields, isNotesBoard, cardState,
  onAddCard, onDeleteCard, onEditCard, onUpdateCard,
}: {
  column: ColumnType; cards: CardType[]; fields: FieldDef[];
  isNotesBoard: boolean; cardState: UniversalState | null;
  onAddCard: (col: string, title: string, cf: Record<string, unknown>) => void;
  onDeleteCard: (id: string) => void;
  onEditCard: (id: string, title: string, cf: Record<string, unknown>) => void;
  onUpdateCard: (id: string, newFields: Record<string, unknown>) => void;
}) {
  const { setNodeRef, isOver } = useDroppable({ id: column.id });
  const stateDef = cardState ? UNIVERSAL_STATES[cardState] : null;

  return (
    <div
      ref={setNodeRef}
      style={{
        minWidth: isNotesBoard ? 300 : 270,
        flexShrink: 0,
        background: isOver ? 'rgba(var(--accent-rgb),0.08)' : 'rgba(255,255,255,0.02)',
        border: '1px solid rgba(var(--accent-rgb),0.15)',
        borderRadius: 12, padding: 14,
      }}
    >
      <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 12 }}>
        {stateDef && <span style={{ width: 7, height: 7, borderRadius: '50%', background: stateDef.color, flexShrink: 0 }} />}
        <h3 style={{ margin: 0, fontSize: '0.85rem', fontWeight: 600, color: '#9090B0', flex: 1 }}>{column.name}</h3>
        <span style={{ fontSize: '0.75rem', color: '#4A4A6A' }}>{cards.length}</span>
      </div>

      {cards.map((card) =>
        isNotesBoard ? (
          <NoteCardItem key={card.id} card={card} cardState={cardState}
            onDelete={onDeleteCard} onUpdate={onUpdateCard} />
        ) : (
          <CardItem key={card.id} card={card} fields={fields} cardState={cardState}
            onDelete={onDeleteCard} onEdit={onEditCard} />
        )
      )}
      <NewCardForm columnId={column.id} fields={fields} onAdd={onAddCard} />
    </div>
  );
}

// ── Helpers de formato ───────────────────────────────────────────────────────

function formatFieldValue(field: FieldDef, value: unknown): string {
  if (value === undefined || value === null || value === '') return '';
  if (field.type === 'currency') return `$${new Intl.NumberFormat('es-AR').format(Number(value))}`;
  if (field.type === 'date') {
    const d = new Date(`${value}T12:00:00`);
    return isNaN(d.getTime()) ? '' : d.toLocaleDateString('es-AR', { day: 'numeric', month: 'short' });
  }
  if (field.type === 'time') {
    // Mostramos la hora directamente (ya viene como "HH:MM")
    return `${value}`;
  }
  return field.type === 'number' ? `${field.label}: ${value}` : `${value}`;
}

// ── Tarjeta genérica con lápiz de edición ───────────────────────────────────

function CardItem({
  card, fields, cardState, onDelete, onEdit,
}: {
  card: CardType; fields: FieldDef[]; cardState: UniversalState | null;
  onDelete: (id: string) => void;
  onEdit: (id: string, title: string, cf: Record<string, unknown>) => void;
}) {
  const { attributes, listeners, setNodeRef, transform, isDragging } = useDraggable({ id: card.id });
  const [editing, setEditing] = useState(false);
  const [editTitle, setEditTitle] = useState(card.title);
  const [editValues, setEditValues] = useState<Record<string, string>>(
    Object.fromEntries(
      fields.map((f) => [f.key, String(card.custom_fields?.[f.key] ?? '')])
    )
  );
  const stateDef = cardState ? UNIVERSAL_STATES[cardState] : null;

  const subtitle = fields
    .filter((f) => f.type !== 'textarea')
    .map((f) => formatFieldValue(f, card.custom_fields?.[f.key]))
    .filter(Boolean)
    .join(' · ');

  function handleSaveEdit() {
    const cf: Record<string, unknown> = {};
    for (const f of fields) {
      const raw = editValues[f.key];
      if (!raw) continue;
      cf[f.key] = f.type === 'text' || f.type === 'textarea' || f.type === 'date' || f.type === 'time'
        ? raw
        : Number(raw);
    }
    onEdit(card.id, editTitle, cf);
    setEditing(false);
  }

  function handleCancelEdit() {
    setEditTitle(card.title);
    setEditValues(
      Object.fromEntries(
        fields.map((f) => [f.key, String(card.custom_fields?.[f.key] ?? '')])
      )
    );
    setEditing(false);
  }

  const inputStyle: React.CSSProperties = {
    width: '100%',
    background: 'rgba(255,255,255,0.04)',
    border: '1px solid rgba(var(--accent-rgb),0.25)',
    borderRadius: 5, padding: '5px 8px',
    fontSize: '0.78rem', color: '#E0E0F0',
    outline: 'none', fontFamily: 'inherit',
  };

  if (editing) {
    return (
      <div style={{
        background: '#0E0E22',
        border: `1px solid rgba(var(--accent-rgb),0.35)`,
        borderRadius: 8, padding: '10px 12px', marginBottom: 8,
      }}>
        <input
          value={editTitle}
          onChange={(e) => setEditTitle(e.target.value)}
          style={{ ...inputStyle, marginBottom: 6, fontWeight: 600 }}
          placeholder="Título"
          autoFocus
        />

        {fields.filter((f) => f.type !== 'textarea').map((f) => {
          if (f.type === 'currency') {
            const digits = editValues[f.key]?.replace(/[^\d]/g, '') ?? '';
            const formatted = digits ? new Intl.NumberFormat('es-AR').format(Number(digits)) : '';
            return (
              <input key={f.key} type="text" inputMode="numeric"
                value={formatted}
                onChange={(e) => {
                  const clean = e.target.value.replace(/[^\d]/g, '');
                  setEditValues((p) => ({ ...p, [f.key]: clean }));
                }}
                placeholder={f.label} style={{ ...inputStyle, marginBottom: 4 }} />
            );
          }
          return (
            <input key={f.key}
              type={f.type === 'date' ? 'date' : f.type === 'time' ? 'time' : f.type === 'number' ? 'number' : 'text'}
              value={editValues[f.key] ?? ''}
              onChange={(e) => setEditValues((p) => ({ ...p, [f.key]: e.target.value }))}
              placeholder={f.label}
              style={{ ...inputStyle, marginBottom: 4, colorScheme: f.type === 'date' || f.type === 'time' ? 'dark' : undefined }}
            />
          );
        })}

        <div style={{ display: 'flex', gap: 6, marginTop: 6 }}>
          <button onClick={handleSaveEdit} style={{
            flex: 1, background: 'rgba(var(--accent-rgb),0.2)',
            border: '1px solid rgba(var(--accent-rgb),0.35)',
            borderRadius: 5, color: 'var(--accent)', fontSize: '0.75rem',
            fontWeight: 600, padding: '5px 0', cursor: 'pointer',
          }}>Guardar</button>
          <button onClick={handleCancelEdit} style={{
            background: 'none', border: '1px solid rgba(255,255,255,0.08)',
            borderRadius: 5, color: '#6666A0', fontSize: '0.75rem',
            padding: '5px 10px', cursor: 'pointer',
          }}>Cancelar</button>
        </div>
      </div>
    );
  }

  return (
    <div
      ref={setNodeRef}
      {...listeners}
      {...attributes}
      style={{
        transform: transform ? `translate(${transform.x}px,${transform.y}px)` : undefined,
        opacity: isDragging ? 0.5 : 1,
        background: '#0E0E22',
        border: `1px solid ${stateDef?.borderColor ?? 'rgba(255,255,255,0.06)'}`,
        borderRadius: 8, padding: '10px 12px', marginBottom: 8, cursor: 'grab',
        boxShadow: cardState === 'blocked' ? '0 0 8px rgba(255,60,126,0.15)' : 'none',
      }}
    >
      <div style={{ display: 'flex', justifyContent: 'space-between', gap: 6, alignItems: 'flex-start' }}>
        <span style={{ fontSize: '0.85rem', color: '#E0E0F0', flex: 1, lineHeight: 1.4 }}>{card.title}</span>
        <div style={{ display: 'flex', gap: 2, flexShrink: 0 }}>
          {/* Lápiz de edición */}
          <button
            onPointerDown={(e) => e.stopPropagation()}
            onClick={() => setEditing(true)}
            title="Editar tarjeta"
            style={{
              background: 'none', border: 'none', cursor: 'pointer',
              color: '#4A4A6A', fontSize: '0.85rem', lineHeight: 1,
              padding: '0 2px', transition: 'color 0.15s',
            }}
            onMouseEnter={(e) => (e.currentTarget.style.color = 'var(--accent)')}
            onMouseLeave={(e) => (e.currentTarget.style.color = '#4A4A6A')}
            aria-label="Editar tarjeta"
          >
            ✏
          </button>
          {/* Eliminar */}
          <button
            onPointerDown={(e) => e.stopPropagation()}
            onClick={() => onDelete(card.id)}
            title="Eliminar tarjeta"
            style={{
              background: 'none', border: 'none', cursor: 'pointer',
              color: '#4A4A6A', fontSize: '1rem', lineHeight: 1,
              padding: '0 2px', transition: 'color 0.15s',
            }}
            onMouseEnter={(e) => (e.currentTarget.style.color = '#FF3C7E')}
            onMouseLeave={(e) => (e.currentTarget.style.color = '#4A4A6A')}
            aria-label="Eliminar tarjeta"
          >
            ×
          </button>
        </div>
      </div>

      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: 4 }}>
        {subtitle && <span style={{ fontSize: '0.72rem', color: '#6666A0' }}>{subtitle}</span>}
        {stateDef && (
          <span style={{ fontSize: '0.65rem', fontWeight: 600, letterSpacing: 0.5, color: stateDef.color, marginLeft: 'auto' }}>
            {stateDef.label}
          </span>
        )}
      </div>
    </div>
  );
}

// ── Tarjeta de nota con edición inline ──────────────────────────────────────

function NoteCardItem({
  card, cardState, onDelete, onUpdate,
}: {
  card: CardType; cardState: UniversalState | null;
  onDelete: (id: string) => void;
  onUpdate: (id: string, fields: Record<string, unknown>) => void;
}) {
  const { attributes, listeners, setNodeRef, transform, isDragging } = useDraggable({ id: card.id });
  const [editing, setEditing] = useState(false);
  const [body, setBody] = useState((card.custom_fields?.body as string) ?? '');
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const stateDef = cardState ? UNIVERSAL_STATES[cardState] : null;

  function handleBlur() {
    setEditing(false);
    onUpdate(card.id, { body });
  }

  return (
    <div
      ref={setNodeRef}
      style={{
        transform: transform ? `translate(${transform.x}px,${transform.y}px)` : undefined,
        opacity: isDragging ? 0.5 : 1,
        background: '#0E0E22',
        border: `1px solid ${stateDef?.borderColor ?? 'rgba(var(--accent-rgb),0.15)'}`,
        borderRadius: 10, marginBottom: 10, overflow: 'hidden',
      }}
    >
      <div
        {...listeners}
        {...attributes}
        style={{
          display: 'flex', justifyContent: 'space-between', alignItems: 'center',
          padding: '10px 12px 8px', cursor: 'grab',
          borderBottom: '1px solid rgba(255,255,255,0.05)',
        }}
      >
        <span style={{ fontSize: '0.85rem', fontWeight: 600, color: '#E0E0F0', flex: 1 }}>{card.title}</span>
        {stateDef && <span style={{ fontSize: '0.65rem', color: stateDef.color, marginRight: 8 }}>{stateDef.label}</span>}
        <button
          onPointerDown={(e) => e.stopPropagation()}
          onClick={() => onDelete(card.id)}
          style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#4A4A6A', fontSize: '1rem', lineHeight: 1, padding: 0 }}
          aria-label="Eliminar nota"
        >×</button>
      </div>
      <div
        onClick={!editing ? () => { setEditing(true); setTimeout(() => textareaRef.current?.focus(), 0); } : undefined}
        style={{ padding: '8px 12px 12px' }}
      >
        {editing ? (
          <textarea
            ref={textareaRef}
            value={body}
            onChange={(e) => setBody(e.target.value)}
            onBlur={handleBlur}
            onKeyDown={(e) => { if (e.key === 'Escape') handleBlur(); }}
            rows={5}
            style={{
              width: '100%', background: 'transparent', border: 'none', outline: 'none',
              resize: 'vertical', fontSize: '0.82rem', color: '#D0D0E8',
              lineHeight: 1.65, fontFamily: 'inherit',
            }}
          />
        ) : (
          <p style={{
            margin: 0, fontSize: '0.82rem', color: body ? '#AAAACC' : '#3A3A5A',
            lineHeight: 1.65, cursor: 'text', whiteSpace: 'pre-wrap',
            display: '-webkit-box', WebkitLineClamp: 4,
            WebkitBoxOrient: 'vertical', overflow: 'hidden',
          } as React.CSSProperties}>
            {body || 'Clic para agregar contenido...'}
          </p>
        )}
      </div>
    </div>
  );
}

// ── Formulario de nueva tarjeta ──────────────────────────────────────────────

function digitsOnly(s: string) { return s.replace(/[^\d]/g, ''); }
function fmtThousands(d: string) { return d ? new Intl.NumberFormat('es-AR').format(Number(d)) : ''; }

function NewCardForm({
  columnId, fields, onAdd,
}: {
  columnId: string; fields: FieldDef[];
  onAdd: (col: string, title: string, cf: Record<string, unknown>) => void;
}) {
  const [title, setTitle] = useState('');
  const [values, setValues] = useState<Record<string, string>>({});

  function change(field: FieldDef, raw: string) {
    setValues((p) => ({ ...p, [field.key]: field.type === 'currency' ? digitsOnly(raw) : raw }));
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!title.trim()) return;
    const cf: Record<string, unknown> = {};
    for (const f of fields) {
      const raw = values[f.key];
      if (!raw) continue;
      cf[f.key] = f.type === 'text' || f.type === 'textarea' || f.type === 'date' || f.type === 'time'
        ? raw : Number(raw);
    }
    onAdd(columnId, title, cf);
    setTitle('');
    setValues({});
  }

  const inputStyle: React.CSSProperties = {
    width: '100%', background: 'rgba(255,255,255,0.03)',
    border: '1px solid rgba(var(--accent-rgb),0.18)', borderRadius: 6,
    padding: '6px 10px', fontSize: '0.78rem', color: '#E0E0F0',
    outline: 'none', fontFamily: 'inherit',
  };

  return (
    <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 6, marginTop: 8 }}>
      <input value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Título" style={inputStyle} />
      {fields.map((f) => {
        if (f.type === 'textarea') return (
          <textarea key={f.key} rows={3} value={values[f.key] ?? ''} onChange={(e) => change(f, e.target.value)}
            placeholder={f.label} style={{ ...inputStyle, resize: 'vertical' }} />
        );
        if (f.type === 'currency') return (
          <input key={f.key} type="text" inputMode="numeric"
            value={fmtThousands(values[f.key] ?? '')} onChange={(e) => change(f, e.target.value)}
            placeholder={f.label} style={inputStyle} />
        );
        if (f.type === 'date' || f.type === 'time') return (
          <input key={f.key} type={f.type} value={values[f.key] ?? ''}
            onChange={(e) => change(f, e.target.value)}
            style={{ ...inputStyle, colorScheme: 'dark' }} />
        );
        return (
          <input key={f.key} type={f.type === 'number' ? 'number' : 'text'}
            value={values[f.key] ?? ''} onChange={(e) => change(f, e.target.value)}
            placeholder={f.label} style={inputStyle} />
        );
      })}
      <button type="submit" style={{
        background: 'rgba(var(--accent-rgb),0.12)', border: '1px solid rgba(var(--accent-rgb),0.25)',
        borderRadius: 6, color: 'var(--accent)', fontSize: '0.78rem',
        fontWeight: 600, padding: '6px 0', cursor: 'pointer', marginTop: 2,
      }}>+ Agregar</button>
    </form>
  );
}
