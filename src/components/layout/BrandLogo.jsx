import { FileCheck2 } from 'lucide-react';

export function BrandLogo({ onClick, size = 'md' }) {
  const iconSize = size === 'sm' ? 'h-8 w-8' : 'h-9 w-9';
  const textSize = size === 'sm' ? 'text-lg' : 'text-xl';

  return (
    <button
      type="button"
      onClick={onClick}
      className="inline-flex items-center gap-2.5 text-left focus:outline-none group cursor-pointer"
    >
      <div
        className={`${iconSize} flex items-center justify-center rounded-xl bg-emerald-600 text-white shadow-xs transition-transform duration-150 group-hover:scale-[1.03]`}
      >
        <FileCheck2 className="h-5 w-5" />
      </div>
      <div className="flex items-baseline gap-1">
        <span className={`font-display ${textSize} font-bold tracking-tight text-slate-900`}>
          Resume<span className="text-emerald-600">IQ</span>
        </span>
      </div>
    </button>
  );
}
