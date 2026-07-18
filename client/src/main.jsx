import React from 'react';
import ReactDOM from 'react-dom/client';
import { Toaster } from 'react-hot-toast';
import App from './App';
import './styles/globals.css';

// Apply saved dark mode BEFORE first render to prevent flash
try {
  const saved = JSON.parse(localStorage.getItem('gf_ui') || '{}');
  if (saved?.state?.darkMode) {
    document.documentElement.classList.add('dark');
  }
} catch (_) {}

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <App />
    <Toaster
      position="top-right"
      toastOptions={{
        // Snappy toasts — success/info disappear fast, errors linger a beat longer
        duration: 1200,
        style: {
          fontFamily: '"Plus Jakarta Sans", Inter, sans-serif',
          fontSize: '13px',
          fontWeight: '500',
          borderRadius: '12px',
          boxShadow: 'var(--shadow-lg)',
          padding: '10px 14px',
          background: 'var(--color-surface)',
          color: 'var(--color-text-primary)',
          border: '1px solid var(--color-border-strong)',
        },
        success: {
          duration: 1000,
          iconTheme: { primary: '#10B981', secondary: '#fff' },
        },
        error: {
          duration: 2000,
          iconTheme: { primary: '#F43F5E', secondary: '#fff' },
        },
      }}
    />
  </React.StrictMode>
);