import { createContext, useCallback, useContext, useState } from 'react'
import { FiCheckCircle, FiAlertCircle, FiInfo } from 'react-icons/fi'
import './ToastContext.css'

const ToastContext = createContext(null)

let idCounter = 0

export function ToastProvider({ children }) {
  const [toasts, setToasts] = useState([])

  const removeToast = useCallback((id) => {
    setToasts((prev) => prev.filter((t) => t.id !== id))
  }, [])

  const showToast = useCallback((message, type = 'success') => {
    const id = ++idCounter
    setToasts((prev) => [...prev, { id, message, type }])
    setTimeout(() => removeToast(id), 4000)
  }, [removeToast])

  return (
    <ToastContext.Provider value={{ showToast }}>
      {children}
      <div className="toast-stack">
        {toasts.map((t) => (
          <div className={`toast toast--${t.type}`} key={t.id}>
            {t.type === 'success' && <FiCheckCircle size={17} />}
            {t.type === 'error' && <FiAlertCircle size={17} />}
            {t.type === 'info' && <FiInfo size={17} />}
            <span>{t.message}</span>
          </div>
        ))}
      </div>
    </ToastContext.Provider>
  )
}

export function useToast() {
  const ctx = useContext(ToastContext)
  if (!ctx) {
    throw new Error('useToast doit être utilisé à l\u2019intérieur de <ToastProvider>')
  }
  return ctx
}
