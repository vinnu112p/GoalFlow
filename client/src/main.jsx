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
        duration: 4000,
        style: {
          fontFamily: '"Plus Jakarta Sans", Inter, sans-serif',
          fontSize: '13px',
          fontWeight: '500',
          borderRadius: '12px',
          boxShadow: '0 8px 32px rgba(0,0,0,0.16)',
          padding: '12px 16px',
        },
        success: {
          style: { background: '#EDFAF1', color: '#1a5e35', border: '1px solid #34D39940' },
          iconTheme: { primary: '#4CD964', secondary: '#fff' },
        },
        error: {
          style: { background: '#FFF0F0', color: '#8b1a1a', border: '1px solid #FF5E5E40' },
          iconTheme: { primary: '#FF5E5E', secondary: '#fff' },
        },
      }}
    />
  </React.StrictMode>
);