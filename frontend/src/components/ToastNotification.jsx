import React from 'react';
import { useToast } from '../context/ToastContext';
import { CheckCircle2, AlertCircle, Info, AlertTriangle, X } from 'lucide-react';

const ToastNotification = () => {
  const { toasts, removeToast } = useToast();

  if (!toasts || toasts.length === 0) return null;

  return (
    <div style={{
      position: 'fixed',
      bottom: '24px',
      right: '24px',
      zIndex: 9999,
      display: 'flex',
      flexDirection: 'column',
      gap: '0.75rem',
      maxWidth: '380px',
      width: 'calc(100% - 48px)'
    }}>
      {toasts.map((toast) => {
        let bg = '#1F2937';
        let icon = <Info size={18} color="#60A5FA" />;

        if (toast.type === 'success') {
          bg = '#065F46';
          icon = <CheckCircle2 size={18} color="#34D399" />;
        } else if (toast.type === 'error') {
          bg = '#991B1B';
          icon = <AlertCircle size={18} color="#F87171" />;
        } else if (toast.type === 'warning') {
          bg = '#92400E';
          icon = <AlertTriangle size={18} color="#FBBF24" />;
        }

        return (
          <div
            key={toast.id}
            style={{
              backgroundColor: bg,
              color: '#FFFFFF',
              borderRadius: 'var(--radius-md)',
              padding: '0.85rem 1rem',
              boxShadow: 'var(--shadow-xl)',
              display: 'flex',
              alignItems: 'center',
              gap: '0.75rem',
              animation: 'slideIn 0.3s ease-out'
            }}
          >
            <div style={{ flexShrink: 0 }}>{icon}</div>
            <div style={{ flex: 1, fontSize: '0.88rem', lineHeight: 1.4 }}>
              {toast.message}
            </div>
            <button
              onClick={() => removeToast(toast.id)}
              style={{
                background: 'none',
                border: 'none',
                color: 'rgba(255, 255, 255, 0.7)',
                cursor: 'pointer',
                padding: '0.2rem',
                display: 'flex',
                alignItems: 'center',
              }}
              aria-label="Close notification"
            >
              <X size={15} />
            </button>
          </div>
        );
      })}
      <style>{`
        @keyframes slideIn {
          from { transform: translateY(100%); opacity: 0; }
          to { transform: translateY(0); opacity: 1; }
        }
      `}</style>
    </div>
  );
};

export default ToastNotification;
