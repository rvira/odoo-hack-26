import { createContext, useCallback, useContext, useRef, useState } from 'react';

const ToastContext = createContext(() => {});

export function ToastProvider({ children }) {
  const [msg, setMsg] = useState('');
  const [show, setShow] = useState(false);
  const [tickKey, setTickKey] = useState(0);
  const timer = useRef(null);

  const toast = useCallback((message) => {
    setMsg(String(message));
    setTickKey((k) => k + 1);
    setShow(true);
    clearTimeout(timer.current);
    timer.current = setTimeout(() => setShow(false), 3000);
  }, []);

  return (
    <ToastContext.Provider value={toast}>
      {children}
      <div className={`toast${show ? ' show' : ''}`} role="status" aria-live="polite">
        <svg key={tickKey} className="toast-check" viewBox="0 0 24 24" fill="none" aria-hidden="true">
          <circle cx="12" cy="12" r="10" stroke="#38BDF8" strokeWidth="1.8" opacity="0.45" />
          <path className="check-path" d="M7.5 12.5l3 3 6-6.5" stroke="#4ADE80" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" pathLength="1" />
        </svg>
        <span>{msg}</span>
      </div>
    </ToastContext.Provider>
  );
}

export function useToast() {
  return useContext(ToastContext);
}
