import { useEffect } from 'react';

/**
 * Closes a popover, dropdown, or dialog on Escape key press or outside pointer click.
 *
 * @param {{ isOpen: boolean, onClose: () => void, ref: import('react').RefObject<HTMLElement | null> }} options
 */
export function useDismissible({ isOpen, onClose, ref }) {
  useEffect(() => {
    if (!isOpen) return undefined;

    function handleKeyDown(event) {
      if (event.key === 'Escape') {
        onClose();
      }
    }

    function handlePointerDown(event) {
      if (ref?.current && !ref.current.contains(event.target)) {
        onClose();
      }
    }

    document.addEventListener('keydown', handleKeyDown);
    document.addEventListener('mousedown', handlePointerDown);
    return () => {
      document.removeEventListener('keydown', handleKeyDown);
      document.removeEventListener('mousedown', handlePointerDown);
    };
  }, [isOpen, onClose, ref]);
}
