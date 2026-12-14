export default function Toast({ toast, onDismiss, onUndoError }) {
  if (!toast) return null;

  return (
    <div
      role="status"
      aria-live="polite"
      className={`fixed bottom-[max(1.25rem,calc(env(safe-area-inset-bottom)+0.75rem))] left-1/2 -translate-x-1/2 z-50 flex items-center gap-3 rounded-2xl px-4 py-3 shadow-xl border max-w-[92vw] sm:max-w-md animate-fade-in ${
        toast.type === 'error'
          ? 'bg-coral text-white border-coral'
          : 'bg-slate-900 text-white border-slate-700'
      }`}
    >
      <span className="text-xs sm:text-sm font-medium truncate">{toast.message}</span>
      {toast.onUndo && (
        <button
          type="button"
          onClick={async () => {
            const undoFn = toast.onUndo;
            onDismiss();
            try {
              await undoFn();
            } catch (err) {
              console.error('Undo failed:', err);
              onUndoError?.();
            }
          }}
          className="flex-none rounded-lg bg-white/15 hover:bg-white/25 px-2.5 py-1 text-xs font-bold text-white transition active:scale-95"
        >
          Undo
        </button>
      )}
      <button
        type="button"
        onClick={onDismiss}
        className="flex-none text-white/70 hover:text-white text-xs font-bold px-1"
        aria-label="Dismiss notification"
      >
        ✕
      </button>
    </div>
  );
}
