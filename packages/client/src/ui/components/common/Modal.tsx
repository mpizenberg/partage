import { Component, JSX, Show, createEffect, onCleanup } from 'solid-js';

export interface ModalProps {
  isOpen: boolean;
  onClose: () => void;
  title?: string;
  children: JSX.Element;
}

// Track open modals and their close handlers
const modalCloseHandlers = new Map<symbol, () => void>();

// Handle back button: close the most recently opened modal
function handlePopState() {
  const entries = Array.from(modalCloseHandlers.entries());
  const lastEntry = entries[entries.length - 1];
  if (lastEntry) {
    const [modalId, closeHandler] = lastEntry;
    modalCloseHandlers.delete(modalId);
    closeHandler();
  }
}

// Register global listener once
if (typeof window !== 'undefined') {
  window.addEventListener('popstate', handlePopState);
}

export const Modal: Component<ModalProps> = (props) => {
  const modalId = Symbol();

  createEffect(() => {
    if (props.isOpen) {
      // Push history state for this modal
      window.history.pushState({ modal: true }, '');
      modalCloseHandlers.set(modalId, props.onClose);

      onCleanup(() => {
        modalCloseHandlers.delete(modalId);
        // Don't call history.back() here - it causes race conditions when
        // transitioning between modals. The history entry becomes orphaned
        // but is harmless; the next back button press will just be a no-op
        // since no modal is registered for it.
      });
    }
  });

  const handleOverlayClick = (e: MouseEvent) => {
    if (e.target === e.currentTarget) {
      props.onClose();
    }
  };

  return (
    <Show when={props.isOpen}>
      <div class="modal-overlay" onClick={handleOverlayClick}>
        <div class="modal-content">
          <Show when={props.title}>
            <div class="modal-header">
              <h2 class="modal-title">{props.title}</h2>
              <button class="modal-close" onClick={props.onClose} aria-label="Close modal">
                ×
              </button>
            </div>
          </Show>
          <div class="modal-body">{props.children}</div>
        </div>
      </div>
    </Show>
  );
};
