import { useEffect, useId, useRef } from 'react';

// Popup built on <dialog>, which keeps keyboard focus inside and blocks the page behind.
// It closes with the × button or Escape, not by clicking outside, so typed data isn't lost.
export default function Modal({ title, onClose, children }) {
  const ref = useRef(null);
  const titleId = useId();

  useEffect(() => {
    const dialog = ref.current;
    dialog.showModal();
    dialog.querySelector('input')?.focus();
    return () => dialog.close();
  }, []);

  return (
    <dialog
      ref={ref}
      className="modal"
      aria-labelledby={titleId}
      // The check ignores the close that React's development double-mount triggers.
      onClose={() => !ref.current?.open && onClose()}
    >
      <header className="modal-header">
        <h2 id={titleId}>{title}</h2>
        <button type="button" onClick={onClose} aria-label="Close">
          ×
        </button>
      </header>
      <div className="modal-body">{children}</div>
    </dialog>
  );
}
