import { useState, useEffect } from 'react'
import Navbar from './components/Navbar'
import Hero from './components/Hero'
import ResultCard from './components/ResultCard'
import Toast from './components/Toast'
import Footer from './components/Footer'
import type { ShortenResult } from './types'
import './index.css'

export default function App() {
  const [dark, setDark] = useState(() => {
    if (typeof window !== 'undefined') {
      return localStorage.getItem('theme') === 'dark' ||
        (!localStorage.getItem('theme') && window.matchMedia('(prefers-color-scheme: dark)').matches)
    }
    return false
  })
  const [result, setResult] = useState<ShortenResult | null>(null)
  const [toast, setToast] = useState<{ message: string; type: 'success' | 'error' } | null>(null)

  useEffect(() => {
    document.documentElement.classList.toggle('dark', dark)
    localStorage.setItem('theme', dark ? 'dark' : 'light')
  }, [dark])

  const showToast = (message: string, type: 'success' | 'error' = 'success') => {
    setToast({ message, type })
    setTimeout(() => setToast(null), 3200)
  }

  return (
    <div className="min-h-screen flex flex-col transition-colors duration-300">
      <Navbar dark={dark} onToggleDark={() => setDark(d => !d)} />

      <main className="flex-1">
        <Hero onResult={setResult} onToast={showToast} />

        {result && (
          <div className="max-w-2xl mx-auto px-4 pb-16">
            <ResultCard result={result} onToast={showToast} />
          </div>
        )}
      </main>

      <Footer />

      {toast && (
        <Toast message={toast.message} type={toast.type} onDismiss={() => setToast(null)} />
      )}
    </div>
  )
}
