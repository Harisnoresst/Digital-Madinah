import type { LucideIcon } from 'lucide-react';
import Ornament from './Ornament';
import Wave from './Wave';

interface PageHeaderProps {
  icon: LucideIcon;
  label: string;
  title: string;
  desc: string;
}

/** Header halaman selebar layar, menyatu dengan konten lewat gelombang. */
export default function PageHeader({ icon: Icon, label, title, desc }: PageHeaderProps) {
  return (
    <header className="pattern-star relative overflow-hidden bg-primary-950 text-white">
      <div className="pointer-events-none absolute -left-16 -top-10 h-64 w-64 animate-blob rounded-full bg-primary-600/30 blur-3xl" />
      <div className="pointer-events-none absolute right-1/4 bottom-0 h-56 w-56 animate-blob rounded-full bg-gold-500/15 blur-3xl [animation-delay:-4s]" />
      <div className="relative mx-auto grid max-w-6xl items-center gap-6 px-4 pb-24 pt-24 sm:px-6 md:pb-28 md:pt-16 lg:grid-cols-[1.4fr_1fr]">
        <div className="animate-fade-in-up">
          <span className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/5 px-3.5 py-1 text-[11px] font-semibold uppercase tracking-widest text-gold-200">
            <Icon className="h-3.5 w-3.5" /> {label}
          </span>
          <h1 className="mt-4 max-w-2xl font-display text-3xl font-extrabold leading-tight tracking-tight sm:text-5xl">{title}</h1>
          <p className="mt-4 max-w-xl text-sm leading-relaxed text-primary-100/80 sm:text-base">{desc}</p>
        </div>
        <div className="relative hidden h-56 items-center justify-center lg:flex">
          <Ornament className="absolute h-72 w-72 text-gold-300/40" />
          <span className="relative flex h-24 w-24 animate-float items-center justify-center rounded-3xl bg-gradient-to-br from-gold-400 to-gold-600 text-primary-950 shadow-2xl shadow-gold-500/30">
            <Icon className="h-11 w-11" />
          </span>
        </div>
      </div>
      <Wave className="absolute inset-x-0 bottom-0 text-ivory" />
    </header>
  );
}
