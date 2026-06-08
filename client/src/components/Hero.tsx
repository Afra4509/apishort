import { useState, useRef, type KeyboardEvent } from 'react'
import { ArrowRight, Loader2 } from 'lucide-react'
import { shortenUrl } from '../lib/api'
import type { ShortenResult } from '../types'
import clsx from 'clsx'

interface HeroProps {
  onResult: (r: ShortenResult) => void
  onToast: (msg: string, type?: 'success' | 'error') => void
}

export default function Hero({ onResult, onToast }: HeroProps) {
  const [url, setUrl] = useState('')
  const [alias, setAlias] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const inputRef = useRef<HTMLInputElement>(null)

  const validate = (val: string) => {
    if (!val.trim()) return 'Please enter a URL.'
    try {
      const u = new URL(val.trim())
      if (u.protocol !== 'http:' && u.protocol !== 'https:') return 'URL must start with http:// or https://'
      return ''
    } catch {
      return 'Please enter a valid URL (e.g. https://example.com).'
    }
  }

  const handleSubmit = async () => {
    const err = validate(url)
    if (err) {
      setError(err)
      inputRef.current?.focus()
      return
    }
    setError('')
    setLoading(true)
    try {
      const result = await shortenUrl(url.trim(), alias.trim())
      onResult(result)
      setUrl('')
      setAlias('')
      // Scroll to result
      setTimeout(() => {
        document.getElementById('result-card')?.scrollIntoView({ behavior: 'smooth', block: 'center' })
      }, 80)
    } catch (e: unknown) {
      const msg = e instanceof Error ? e.message : 'Something went wrong.'
      setError(msg)
      onToast(msg, 'error')
    } finally {
      setLoading(false)
    }
  }

  const handleKey = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') handleSubmit()
  }

  return (
    <section className="relative overflow-hidden py-24 sm:py-32">
      {/* Decorative blobs */}
      <div className="pointer-events-none absolute inset-0 -z-10">
        <div className="absolute -top-32 left-1/2 -translate-x-1/2 w-[700px] h-[700px]
                        bg-[#2563EB] opacity-[0.06] rounded-full blur-3xl" />
        <div className="absolute top-0 right-0 w-72 h-72 bg-[#3B82F6] opacity-[0.07] rounded-full blur-3xl" />
      </div>

      <div className="max-w-2xl mx-auto px-4 sm:px-6 text-center">
        {/* Badge */}
        <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full
                        bg-[#EFF6FF] dark:bg-[#1E3A5F] border border-[#BFDBFE] dark:border-[#1D4ED8]
                        text-[#2563EB] text-sm font-medium mb-6 fade-in">
          <span className="w-1.5 h-1.5 rounded-full bg-[#2563EB] animate-pulse" />
          Free, fast &amp; no sign-up required
        </div>

        {/* Headline */}
        <h1 className="text-4xl sm:text-5xl font-extrabold tracking-tight text-[#0F172A] dark:text-[#F1F5F9]
                       leading-tight mb-4 fade-in">
          Shorten Long URLs<br className="hidden sm:block" />
          <span className="text-[#2563EB]"> Instantly</span>
        </h1>

        <p className="text-lg text-[#64748B] dark:text-[#94A3B8] mb-10 fade-in max-w-lg mx-auto">
          Convert long links into short, clean, and shareable URLs in seconds. No account needed.
        </p>

        {/* Input row */}
        <div className="fade-in max-w-xl mx-auto">
          <div className="flex flex-col gap-4">
            <div className={clsx(
              'flex flex-col sm:flex-row gap-3 p-2 rounded-2xl transition-all duration-200',
              'bg-white dark:bg-[#1E293B] shadow-[0_2px_24px_0_rgba(15,23,42,0.1)]',
              'border',
              error ? 'border-red-400' : 'border-[#E5E7EB] dark:border-[#334155]',
            )}>
              <input
                ref={inputRef}
                id="url-input"
                type="url"
                value={url}
                onChange={e => { setUrl(e.target.value); setError('') }}
                onKeyDown={handleKey}
                placeholder="https://example.com/very-long-url..."
                autoComplete="off"
                spellCheck={false}
                className="flex-1 bg-transparent text-[#0F172A] dark:text-[#F1F5F9]
                           placeholder-[#94A3B8] dark:placeholder-[#64748B]
                           px-3 py-2.5 text-base outline-none min-w-0"
              />
              <div className="w-px bg-[#E5E7EB] dark:bg-[#334155] hidden sm:block mx-1 my-2"></div>
              <input
                id="alias-input"
                type="text"
                value={alias}
                onChange={e => { setAlias(e.target.value); setError('') }}
                onKeyDown={handleKey}
                placeholder="Custom alias (optional)"
                autoComplete="off"
                spellCheck={false}
                className="flex-1 sm:max-w-[200px] bg-transparent text-[#0F172A] dark:text-[#F1F5F9]
                           placeholder-[#94A3B8] dark:placeholder-[#64748B]
                           px-3 py-2.5 text-base outline-none min-w-0"
              />
              <button
                id="shorten-btn"
                onClick={handleSubmit}
                disabled={loading}
                className="btn-primary whitespace-nowrap disabled:opacity-60 disabled:cursor-not-allowed
                           sm:min-w-[120px] justify-center"
              >
                {loading ? (
                  <Loader2 size={18} className="animate-spin" />
                ) : (
                  <>
                    Shorten
                    <ArrowRight size={16} />
                  </>
                )}
              </button>
            </div>
          </div>

          {/* Error message */}
          {error && (
            <p className="mt-2.5 text-sm text-red-500 text-left px-1 fade-in">
              {error}
            </p>
          )}
        </div>

        {/* Hint */}
        <p className="mt-4 text-xs text-[#94A3B8] dark:text-[#64748B] fade-in">
          Press <kbd className="px-1.5 py-0.5 rounded bg-[#F1F5F9] dark:bg-[#334155] font-mono text-[11px] border border-[#E5E7EB] dark:border-[#475569]">Enter</kbd> to shorten
        </p>
      </div>
    </section>
  )
}
