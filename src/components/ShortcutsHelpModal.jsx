import ModalShell from './ModalShell';

const SHORTCUTS = [
  { keys: ['Q'], desc: 'Focus Quick-Add bar' },
  { keys: ['N'], desc: 'Open full New Task modal' },
  { keys: ['/'], desc: 'Focus task search' },
  { keys: ['1', '2', '3', '4'], desc: 'Switch Today / Work / Workout / Skills' },
  { keys: ['Esc'], desc: 'Close modal or clear focus' },
  { keys: ['?'], desc: 'Toggle this shortcuts guide' },
];

const SHORTHANDS = [
  { token: '!high / !low', desc: 'Set priority' },
  { token: '#today #work #workout #skills', desc: 'Route to a tab' },
  { token: '@tmrw 9am / @today 6pm', desc: 'Set start date & reminder' },
  { token: '@+30m / @+1h', desc: 'Relative reminder from now' },
  { token: '@daily', desc: 'Repeat daily' },
];

export default function ShortcutsHelpModal({ isOpen, onClose }) {
  return (
    <ModalShell
      isOpen={isOpen}
      onClose={onClose}
      ariaLabel="Keyboard shortcuts and quick-add syntax"
      maxWidthClass="max-w-md"
    >
      <div className="flex items-center justify-between gap-3 pb-3.5 mb-4 border-b border-line">
        <div>
          <span className="font-mono text-[10px] uppercase tracking-widest text-violet font-bold block">
            Power Controls
          </span>
          <h3 className="font-display font-bold text-lg text-ink m-0">Keyboard Shortcuts</h3>
        </div>
        <button
          type="button"
          onClick={onClose}
          className="w-8 h-8 rounded-full bg-mist text-ink-faint hover:text-ink flex items-center justify-center font-bold"
          aria-label="Close shortcuts guide"
        >
          ✕
        </button>
      </div>

      <div className="flex flex-col gap-2 mb-5">
        {SHORTCUTS.map((item) => (
          <div
            key={item.desc}
            className="flex items-center justify-between gap-3 rounded-xl bg-mist/50 border border-line/70 px-3 py-2"
          >
            <span className="text-xs font-medium text-ink">{item.desc}</span>
            <div className="flex items-center gap-1 flex-none">
              {item.keys.map((k) => (
                <kbd
                  key={k}
                  className="min-w-[24px] text-center rounded-lg border border-line bg-paper px-1.5 py-0.5 font-mono text-[11px] font-bold text-ink shadow-2xs"
                >
                  {k}
                </kbd>
              ))}
            </div>
          </div>
        ))}
      </div>

      <div className="pt-3.5 border-t border-line">
        <span className="font-mono text-[10px] uppercase tracking-widest text-ink-faint font-bold block mb-2.5">
          Quick-Add Shorthand
        </span>
        <div className="flex flex-col gap-1.5">
          {SHORTHANDS.map((item) => (
            <div key={item.token} className="flex items-center justify-between gap-2 text-xs">
              <code className="rounded-lg bg-violet-soft/60 px-2 py-0.5 font-mono text-[11px] font-semibold text-violet">
                {item.token}
              </code>
              <span className="text-ink-soft text-right">{item.desc}</span>
            </div>
          ))}
        </div>
      </div>
    </ModalShell>
  );
}
