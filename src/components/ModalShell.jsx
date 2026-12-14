import { useEffect } from 'react';

export default function ModalShell({
  isOpen = true,
  onClose,
  ariaLabel,
  maxWidthClass = 'max-w-md',
  cardClassName = '',
  children,
}) {
  useEffect(() => {
    if (!isOpen || !onClose) return;
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  return (
    <div
      className="modal-backdrop fixed inset-0 bg-black/40 backdrop-blur-xs flex items-center justify-center z-50 p-3.5 sm:p-4 overflow-y-auto"
      role="dialog"
      aria-modal="true"
      aria-label={ariaLabel}
      onMouseDown={(e) => {
        if (e.target === e.currentTarget && onClose) onClose();
      }}
    >
      <div
        className={`modal-card bg-paper rounded-3xl p-5 sm:p-8 ${maxWidthClass} w-full shadow-2xl border border-line my-auto ${cardClassName}`}
      >
        {children}
      </div>
    </div>
  );
}
