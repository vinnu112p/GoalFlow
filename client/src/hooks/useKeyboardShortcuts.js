import { useEffect } from 'react';

export function useKeyboardShortcuts(shortcuts) {
  useEffect(() => {
    const handleKeyDown = (e) => {
      // Ignore if user is typing in inputs, textareas, or selects
      const targetTag = e.target.tagName;
      if (['INPUT', 'TEXTAREA', 'SELECT'].includes(targetTag) || e.target.isContentEditable) {
        return;
      }

      // Ignore modifier keys
      if (e.metaKey || e.ctrlKey || e.altKey) {
        return;
      }

      const handler = shortcuts[e.key];
      if (handler) {
        e.preventDefault();
        handler();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [shortcuts]);
}
