import { useState, useEffect } from 'react'
import { Copy, Check, QrCode, ExternalLink, Download } from 'lucide-react'
import QRCode from 'qrcode'
import type { ShortenResult } from '../types'
import clsx from 'clsx'

interface ResultCardProps {
  result: ShortenResult
  onToast: (msg: string, type?: 'success' | 'error') => void
}

export default function ResultCard({ result, onToast }: ResultCardProps) {
  const [copied, setCopied] = useState(false)
  const [showQR, setShowQR] = useState(false)
  const [qrDataUrl, setQrDataUrl] = useState('')

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(result.shortUrl)
      setCopied(true)
      onToast('Copied to clipboard!', 'success')
      setTimeout(() => setCopied(false), 2200)
    } catch {
      onToast('Failed to copy.', 'error')
    }
  }

  const generateQR = async () => {
    if (!qrDataUrl) {
      const url = await QRCode.toDataURL(result.shortUrl, {
        width: 240,
        margin: 2,
        color: { dark: '#0F172A', light: '#FFFFFF' },
      })
      setQrDataUrl(url)
    }
    setShowQR(v => !v)
  }

  const downloadQR = () => {
    const a = document.createElement('a')
    a.href = qrDataUrl
    a.download = `qr-${result.shortCode}.png`
    a.click()
  }

  // Auto-select short URL text on mount
  useEffect(() => {
    const el = document.getElementById('short-url-text') as HTMLInputElement | null
    el?.select()
  }, [result.shortCode])

  return (
    <div id="result-card" className="scale-in card p-6 sm:p-8">
      {/* Header */}
      <div className="flex items-center gap-2.5 mb-6">
        <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
        <span className="text-sm font-medium text-emerald-600 dark:text-emerald-400">
          Link shortened successfully
        </span>
      </div>

      {/* Short URL row */}
      <div className="mb-5">
        <label className="block text-xs font-semibold text-[#64748B] dark:text-[#94A3B8] uppercase tracking-wider mb-2">
          Short URL
        </label>
        <div className="flex items-center gap-2">
          <div className="flex-1 flex items-center gap-2 bg-[#F8FAFC] dark:bg-[#0F172A] border border-[#E5E7EB]
                          dark:border-[#334155] rounded-xl px-4 py-3 min-w-0">
            <a
              href={result.shortUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="text-[#2563EB] font-semibold text-base hover:underline truncate"
            >
              {result.shortUrl}
            </a>
          </div>
          <button
            id="copy-btn"
            onClick={copy}
            className={clsx(
              'flex items-center gap-2 px-4 py-3 rounded-xl font-semibold text-sm transition-all duration-200 shrink-0',
              copied
                ? 'bg-emerald-500 text-white'
                : 'bg-[#2563EB] hover:bg-[#1D4ED8] text-white active:scale-95',
            )}
          >
            {copied ? <Check size={16} /> : <Copy size={16} />}
            {copied ? 'Copied!' : 'Copy'}
          </button>
        </div>
      </div>

      {/* Original URL row */}
      <div className="mb-6">
        <label className="block text-xs font-semibold text-[#64748B] dark:text-[#94A3B8] uppercase tracking-wider mb-2">
          Original URL
        </label>
        <div className="flex items-center gap-2 bg-[#F8FAFC] dark:bg-[#0F172A] border border-[#E5E7EB]
                        dark:border-[#334155] rounded-xl px-4 py-3">
          <ExternalLink size={14} className="shrink-0 text-[#94A3B8]" />
          <span className="text-[#64748B] dark:text-[#94A3B8] text-sm truncate">
            {result.originalUrl}
          </span>
        </div>
      </div>

      {/* Action bar */}
      <div className="flex items-center gap-3 flex-wrap">
        <button
          id="qr-btn"
          onClick={generateQR}
          className={clsx(
            'flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-medium transition-all duration-200',
            showQR
              ? 'bg-[#EFF6FF] dark:bg-[#1E3A5F] text-[#2563EB] border border-[#BFDBFE] dark:border-[#1D4ED8]'
              : 'btn-ghost border border-[#E5E7EB] dark:border-[#334155]',
          )}
        >
          <QrCode size={16} />
          {showQR ? 'Hide QR Code' : 'Generate QR Code'}
        </button>

        <a
          href={result.shortUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-medium
                     btn-ghost border border-[#E5E7EB] dark:border-[#334155]"
        >
          <ExternalLink size={16} />
          Visit
        </a>
      </div>

      {/* QR Code panel */}
      {showQR && qrDataUrl && (
        <div className="mt-6 fade-in flex flex-col items-center gap-4 pt-6 border-t border-[#E5E7EB] dark:border-[#334155]">
          <div className="p-4 bg-white dark:bg-white rounded-2xl shadow-sm">
            <img src={qrDataUrl} alt="QR Code" className="w-48 h-48" />
          </div>
          <button
            id="download-qr-btn"
            onClick={downloadQR}
            className="flex items-center gap-2 btn-primary"
          >
            <Download size={16} />
            Download QR Code
          </button>
        </div>
      )}
    </div>
  )
}
