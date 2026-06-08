import { Moon, Sun, Link2 } from 'lucide-react'

interface NavbarProps {
  dark: boolean
  onToggleDark: () => void
}

export default function Navbar({ dark, onToggleDark }: NavbarProps) {
  return (
    <header className="sticky top-0 z-50 glass border-b border-[#E5E7EB] dark:border-[#334155]">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between">
        {/* Logo */}
        <a href="/" className="flex items-center gap-2.5 group">
          <span className="w-8 h-8 rounded-xl bg-[#2563EB] flex items-center justify-center shadow-sm
                           group-hover:shadow-[0_0_0_3px_rgba(37,99,235,0.2)] transition-all duration-200">
            <Link2 size={15} className="text-white" strokeWidth={2.5} />
          </span>
          <span className="font-bold text-lg tracking-tight text-[#0F172A] dark:text-[#F1F5F9]">
            Fera<span className="text-[#2563EB]"> API</span>
          </span>
        </a>

        {/* Dark mode toggle */}
        <button
          onClick={onToggleDark}
          aria-label="Toggle dark mode"
          className="btn-ghost p-2.5 rounded-xl"
        >
          {dark
            ? <Sun size={18} className="text-[#F59E0B]" />
            : <Moon size={18} />
          }
        </button>
      </div>
    </header>
  )
}
