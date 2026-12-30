import { useEffect, useRef, type ReactNode } from 'react';
import { closeDialog } from '../ui.ts';

interface DialogProps {
  id: string;
  title: string;
  onClosed?: () => void;
  children: ReactNode;
}

/** Shown while it is on the page. The browser keeps the focus inside and gives it back afterwards. */
export function Dialog({ id, title, onClosed, children }: DialogProps) {
  const dialog = useRef<HTMLDialogElement>(null);
  const whenClosed = useRef(onClosed);
  useEffect(() => {
    const element = dialog.current;
    element?.showModal();
    element?.querySelector<HTMLElement>('[data-first-focus]')?.focus();
    const closed = whenClosed.current;
    return () => {
      element?.close();
      closed?.();
    };
  }, []);
  return (
    <dialog
      id={id}
      ref={dialog}
      aria-labelledby={`${id}-title`}
      onCancel={(event) => {
        event.preventDefault();
        closeDialog();
      }}
      onClick={({ target, currentTarget }) => {
        // The area around it belongs to the dialog element itself
        if (target === currentTarget) closeDialog();
      }}
    >
      <h2 id={`${id}-title`}>{title}</h2>
      {children}
    </dialog>
  );
}
