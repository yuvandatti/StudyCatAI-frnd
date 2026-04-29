import React, { createContext, useContext, useState, useCallback } from 'react';

const ToastContext = createContext();

export const useToast = () => {
  const context = useContext(ToastContext);
  if (!context) {
    throw new Error('useToast must be used within a ToastProvider');
  }
  return context;
};

export const ToastProvider = ({ children }) => {
  const [toasts, setToasts] = useState([]);

  const showToast = useCallback((message, type = 'info') => {
    const id = Date.now();
    setToasts((prev) => [...prev, { id, message, type }]);

    // Auto-remove after 3 seconds
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 3000);
  }, []);

  return (
    <ToastContext.Provider value={{ showToast }}>
      {children}
      <ToastContainer toasts={toasts} removeToast={(id) => setToasts(prev => prev.filter(t => t.id !== id))} />
    </ToastContext.Provider>
  );
};

// Internal Container Component for safe rendering
const ToastContainer = ({ toasts, removeToast }) => {
  if (!toasts || toasts.length === 0) return null;

  return (
    <div style={{
      position: 'fixed',
      top: '24px',
      right: '24px',
      zIndex: 9999,
      display: 'flex',
      flexDirection: 'column',
      gap: '12px',
      pointerEvents: 'none'
    }}>
      {toasts.map((toast) => (
        <div
          key={toast.id}
          onClick={() => removeToast(toast.id)}
          style={{
            pointerEvents: 'auto',
            padding: '16px 24px',
            borderRadius: '16px',
            background: 'var(--color-surface)',
            color: 'var(--color-text)',
            boxShadow: 'var(--shadow-large)',
            border: `1px solid ${
              toast.type === 'success' ? 'var(--color-success)' :
              toast.type === 'error' ? 'var(--color-error)' :
              'var(--color-primary)'
            }`,
            animation: 'slideIn 0.3s ease-out forwards',
            display: 'flex',
            alignItems: 'center',
            gap: '12px',
            minWidth: '280px',
            cursor: 'pointer'
          }}
        >
          <div style={{
            width: '8px',
            height: '8px',
            borderRadius: '50%',
            background: 
              toast.type === 'success' ? 'var(--color-success)' :
              toast.type === 'error' ? 'var(--color-error)' :
              'var(--color-primary)'
          }}></div>
          <span style={{ fontSize: '14px', fontWeight: 600, fontFamily: 'var(--font-ui)' }}>{toast.message}</span>
        </div>
      ))}
      <style>{`
        @keyframes slideIn {
          from { opacity: 0; transform: translateX(30px) scale(0.9); }
          to { opacity: 1; transform: translateX(0) scale(1); }
        }
      `}</style>
    </div>
  );
};
