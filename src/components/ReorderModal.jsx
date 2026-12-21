import { useEffect, useRef, useState } from 'react';
import { ArrowDown, ArrowDownToLine, ArrowUp, ArrowUpToLine } from 'lucide-react';
import ModalShell from './ModalShell';
import { getGroupRange, moveItem } from '../utils/reorderUtils';
import { triggerHaptic } from '../utils/androidWidgetBridge';

const moveBtn =
  'flex-1 min-h-11 rounded-xl border border-line bg-paper text-ink-soft hover:text-ink hover:bg-mist font-semibold text-[12px] inline-flex items-center justify-center gap-1 transition active:scale-95 disabled:opacity-35 disabled:pointer-events-none';

/**
 * Compact list for choosing a sequence without dragging: pick a position number on any row, or
 * tap a row and move it with the buttons below (they stay put, so they can be tapped repeatedly).
 *
 * items: [{ id, label, group?, dot? }] (dot = colour class) in their current sequence. Mount it only while it is open.
 */
export default function ReorderModal({ title, note = '', items: initialItems, initialSelectedId = null, onSave, onClose }) {
  const [items, setItems] = useState(initialItems);
  const [selectedId, setSelectedId] = useState(initialSelectedId || initialItems[0]?.id || null);
  const rowRefs = useRef(new Map());

  const selectedIndex = items.findIndex((i) => i.id === selectedId);
  const [groupStart, groupEnd] = selectedIndex === -1 ? [0, 0] : getGroupRange(items, selectedIndex);
  const changed = items.some((item, i) => item.id !== initialItems[i].id);

  useEffect(() => {
    rowRefs.current.get(selectedId)?.scrollIntoView({ block: 'nearest' });
  }, [items, selectedId]);

  const moveTo = (id, index) => {
    triggerHaptic('light');
    setSelectedId(id);
    setItems((prev) => moveItem(prev, id, index));
  };

  return (
    <ModalShell onClose={onClose} ariaLabel={title} maxWidthClass="max-w-lg" cardClassName="flex flex-col max-h-[88dvh]">
      <h2 className="font-display font-bold text-xl text-ink m-0">{title}</h2>
      <p className="text-xs text-ink-soft mt-1 mb-3">
        Pick a number to send a row straight to that place, or tap a row and use the buttons below.
        {note ? ` ${note}` : ''}
      </p>

      <ol className="flex-1 min-h-0 overflow-y-auto flex flex-col gap-1.5 list-none m-0 p-0.5">
        {items.map((item, index) => {
          const [start, end] = getGroupRange(items, index);
          const isSelected = item.id === selectedId;
          return (
            <li
              key={item.id}
              ref={(el) => {
                if (el) rowRefs.current.set(item.id, el);
                else rowRefs.current.delete(item.id);
              }}
            >
              {item.group && index === start && (
                <p className={`font-mono text-[10.5px] font-bold uppercase tracking-wider text-ink-faint mb-1.5 ${index === 0 ? '' : 'mt-2'}`}>
                  {item.group}
                </p>
              )}
              <div
                className={`flex items-center gap-2 rounded-xl border px-2 transition-colors ${
                  isSelected ? 'border-teal bg-teal-soft/60' : 'border-line bg-paper hover:bg-mist/60'
                }`}
              >
                <select
                  value={index - start + 1}
                  onChange={(e) => moveTo(item.id, start + Number(e.target.value) - 1)}
                  aria-label={`Position of ${item.label}`}
                  className="flex-none w-[58px] h-9 rounded-lg border border-line bg-mist px-1.5 text-base sm:text-sm font-mono font-bold text-ink cursor-pointer focus:outline-none focus:border-teal"
                >
                  {Array.from({ length: end - start + 1 }, (_, n) => (
                    <option key={n} value={n + 1}>
                      {n + 1}
                    </option>
                  ))}
                </select>
                {item.dot && <span className={`flex-none w-2.5 h-2.5 rounded-full ${item.dot}`} aria-hidden="true" />}
                <button
                  type="button"
                  onClick={() => setSelectedId(item.id)}
                  aria-pressed={isSelected}
                  className="flex-1 min-w-0 min-h-11 text-left text-sm font-semibold text-ink truncate cursor-pointer"
                >
                  {item.label}
                </button>
              </div>
            </li>
          );
        })}
      </ol>

      <div className="flex-none pt-3 mt-2 border-t border-line">
        <div className="flex gap-1.5" role="group" aria-label="Move the selected row">
          <button type="button" className={moveBtn} disabled={selectedIndex <= groupStart} onClick={() => moveTo(selectedId, groupStart)}>
            <ArrowUpToLine className="w-4 h-4" /> Top
          </button>
          <button type="button" className={moveBtn} disabled={selectedIndex <= groupStart} onClick={() => moveTo(selectedId, selectedIndex - 1)}>
            <ArrowUp className="w-4 h-4" /> Up
          </button>
          <button type="button" className={moveBtn} disabled={selectedIndex >= groupEnd} onClick={() => moveTo(selectedId, selectedIndex + 1)}>
            <ArrowDown className="w-4 h-4" /> Down
          </button>
          <button type="button" className={moveBtn} disabled={selectedIndex >= groupEnd} onClick={() => moveTo(selectedId, groupEnd)}>
            <ArrowDownToLine className="w-4 h-4" /> Last
          </button>
        </div>
        <div className="flex gap-2 mt-3">
          <button
            type="button"
            onClick={onClose}
            className="flex-1 min-h-11 rounded-full bg-mist text-ink-soft font-semibold text-sm hover:bg-line transition active:scale-[0.98]"
          >
            Cancel
          </button>
          <button
            type="button"
            disabled={!changed}
            onClick={() => onSave(items.map((i) => i.id))}
            className="flex-1 min-h-11 rounded-full bg-teal text-white font-semibold text-sm hover:brightness-105 transition active:scale-[0.98] disabled:opacity-40"
          >
            Save order
          </button>
        </div>
      </div>
    </ModalShell>
  );
}
