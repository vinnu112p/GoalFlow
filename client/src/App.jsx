import { RouterProvider } from 'react-router-dom';
import router from './router';
import useUIStore from './store/uiStore';
import { useEffect } from 'react';

export default function App() {
  const darkMode = useUIStore((s) => s.darkMode);

  // Apply dark class directly to <html> — this is the most reliable approach
  // and ensures ALL CSS variable overrides (including .dark selectors) work globally
  useEffect(() => {
    const root = document.documentElement;
    if (darkMode) {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
  }, [darkMode]);

  return <RouterProvider router={router} />;
}
