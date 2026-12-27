import { useEffect, useState } from 'react';

const EXIT_DURATION_MS = 170;

function prefersReducedMotion() {
  if (typeof window === 'undefined') return true;
  if (document.querySelector('[data-motion="off"]')) return true;
  return window.matchMedia?.('(prefers-reduced-motion: reduce)')?.matches ?? false;
}

export default function ModalShell({
  isOpen = true,
  onClose,
  ariaLabel,
  maxWidthClass = 'max-w-md',
  cardClassName = '',
  children,
}) {
  const [rendered, setRendered] = useState(isOpen);
  const [closing, setClosing] = useState(false);

  useEffect(() => {
    if (isOpen) {
      setRendered(true);
      setClosing(false);
      return undefined;
    }
    if (!rendered) return undefined;
    if (prefersReducedMotion()) {
      setRendered(false);
      setClosing(false);
      return undefined;
    }
    setClosing(true);
    const timer = window.setTimeout(() => {
      setRendered(false);
      setClosing(false);
    }, EXIT_DURATION_MS);
    return () => window.clearTimeout(timer);
  }, [isOpen, rendered]);

  useEffect(() => {
    if (!isOpen || !onClose) return;
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!rendered) return null;

  return (
    <div
      className="modal-backdrop fixed inset-0 bg-black/40 backdrop-blur-xs flex items-center justify-center z-50 p-3.5 sm:p-4 overflow-y-auto"
      data-closing={closing ? 'true' : 'false'}
      role="dialog"
      aria-modal="true"
      aria-label={ariaLabel}
      onMouseDown={(e) => {
        if (e.target === e.currentTarget && onClose) onClose();
      }}
    >
      <div
        className={`modal-card bg-paper rounded-3xl p-5 sm:p-8 ${maxWidthClass} w-full shadow-2xl border border-line my-auto ${cardClassName}`}
        data-closing={closing ? 'true' : 'false'}
      >
        {children}
      </div>
    </div>
  );
}
