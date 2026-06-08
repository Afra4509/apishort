import { Link2, Heart } from 'lucide-react'

export default function Footer() {
  return (
    <footer className="border-t border-[#E5E7EB] dark:border-[#334155] py-8 mt-auto">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 flex flex-col sm:flex-row items-center justify-between gap-4">
        {/* Logo */}
        <div className="flex items-center gap-2">
          <span className="w-6 h-6 rounded-lg bg-[#2563EB] flex items-center justify-center">
            <Link2 size={12} className="text-white" strokeWidth={2.5} />
          </span>
          <span className="font-bold text-sm text-[#0F172A] dark:text-[#F1F5F9]">
            Short<span className="text-[#2563EB]">.ly</span>
          </span>
        </div>

        {/* Credit */}
        <p className="text-xs text-[#94A3B8] flex items-center gap-1">
          Built with <Heart size={12} className="text-red-400 fill-red-400" /> for clean links
        </p>

        {/* Copyright */}
        <p className="text-xs text-[#94A3B8]">
          &copy; {new Date().getFullYear()} Short.ly
        </p>
      </div>
    </footer>
  )
}
