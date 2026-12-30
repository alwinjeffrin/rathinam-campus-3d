import { useEffect } from 'react';

interface ShortcutHandlers {
  onEscape: () => void;
  onResetCamera: () => void;
  onToggleTheme: () => void;
  onFocusSearch: () => void;
}

/**
 * Global keyboard shortcuts that respect active text inputs.
 * - Escape: close drawers / exit active modal
 * - R: reset 3D camera to aerial overview
 * - N: toggle Day / Night mode
 * - /: focus campus search bar
 */
export function useKeyboardShortcuts(handlers: ShortcutHandlers) {
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      const isTyping =
        target &&
        (target.tagName === 'INPUT' ||
          target.tagName === 'TEXTAREA' ||
          target.tagName === 'SELECT' ||
          target.isContentEditable);

      if (e.key === 'Escape') {
        handlers.onEscape();
        return;
      }

      if (isTyping || e.metaKey || e.ctrlKey || e.altKey) return;

      if (e.key === '/') {
        e.preventDefault();
        handlers.onFocusSearch();
      } else if (e.key === 'r' || e.key === 'R') {
        handlers.onResetCamera();
      } else if (e.key === 'n' || e.key === 'N') {
        handlers.onToggleTheme();
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [handlers]);
}
