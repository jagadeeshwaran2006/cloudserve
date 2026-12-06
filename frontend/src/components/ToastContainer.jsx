import React from 'react';
import { CheckCircle2, AlertCircle, Info, X } from 'lucide-react';
import { useApp } from '../context/AppContext';

export default function ToastContainer() {
  const { toasts, dismissToast } = useApp();

  if (!toasts.length) return null;

  return (
    <div className="toast-stack" role="status" aria-live="polite">
      {toasts.map((t) => (
        <div key={t.id} className={`toast toast-${t.type}`}>
          {t.type === 'success' && <CheckCircle2 size={18} color="#10b981" style={{ flexShrink: 0, marginTop: 2 }} />}
          {t.type === 'error' && <AlertCircle size={18} color="#ef4444" style={{ flexShrink: 0, marginTop: 2 }} />}
          {t.type === 'info' && <Info size={18} color="#38bdf8" style={{ flexShrink: 0, marginTop: 2 }} />}
          <span style={{ flex: 1 }}>{t.message}</span>
          <button
            type="button"
            onClick={() => dismissToast(t.id)}
            aria-label="Dismiss notification"
            style={{ background: 'none', border: 'none', color: '#94a3b8', cursor: 'pointer', padding: 0 }}
          >
            <X size={16} />
          </button>
        </div>
      ))}
    </div>
  );
}
