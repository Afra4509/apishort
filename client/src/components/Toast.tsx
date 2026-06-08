import { useEffect, useState } from 'react'
import { CheckCircle2, XCircle, X } from 'lucide-react'
import clsx from 'clsx'

interface ToastProps {
  message: string
  type: 'success' | 'error'
  onDismiss: () => void
}

export default function Toast({ message, type, onDismiss }: ToastProps) {
  const [visible, setVisible] = useState(false)

  useEffect(() => {
    // Trigger enter animation
    const t1 = setTimeout(() => setVisible(true), 10)
    return () => clearTimeout(t1)
  }, [])

  return (
    <div
      role="alert"
      className={clsx(
        'fixed bottom-6 right-6 z-[9999] flex items-center gap-3 px-4 py-3.5 rounded-xl shadow-xl',
        'border transition-all duration-300 max-w-sm',
        visible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4',
        type === 'success'
          ? 'bg-white dark:bg-[#1E293B] border-emerald-200 dark:border-emerald-800'
          : 'bg-white dark:bg-[#1E293B] border-red-200 dark:border-red-800',
      )}
    >
      {type === 'success'
        ? <CheckCircle2 size={18} className="text-emerald-500 shrink-0" />
        : <XCircle size={18} className="text-red-500 shrink-0" />
      }
      <span className="text-sm font-medium text-[#0F172A] dark:text-[#F1F5F9]">
        {message}
      </span>
      <button onClick={onDismiss} className="ml-1 p-0.5 rounded-md hover:bg-[#F1F5F9] dark:hover:bg-[#334155] transition-colors">
        <X size={14} className="text-[#94A3B8]" />
      </button>
    </div>
  )
}
