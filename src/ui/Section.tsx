import type { ReactNode } from 'react';

const tones = {
  plain: 'bg-ivory',
  tint: 'bg-gradient-to-b from-white via-primary-50/50 to-ivory',
  dark: 'pattern-star bg-primary-950 text-white',
};

interface SectionProps {
  tone?: keyof typeof tones;
  className?: string;
  wide?: boolean;
  id?: string;
  children: ReactNode;
}

/** Bagian selebar layar dengan konten terpusat. Tanpa kotak: latar menyambung antar-bagian. */
export default function Section({ tone = 'plain', className = '', wide, id, children }: SectionProps) {
  return (
    <section id={id} className={`relative overflow-hidden ${tones[tone]}`}>
      {tone !== 'dark' ? (
        <>
          <div className="pointer-events-none absolute -right-24 top-10 h-80 w-80 animate-blob rounded-full bg-primary-200/40 blur-3xl" />
          <div className="pointer-events-none absolute -left-24 bottom-0 h-72 w-72 animate-blob rounded-full bg-gold-200/40 blur-3xl [animation-delay:-5s]" />
        </>
      ) : (
        <>
          <div className="pointer-events-none absolute -left-20 top-0 h-72 w-72 animate-blob rounded-full bg-primary-600/25 blur-3xl" />
          <div className="pointer-events-none absolute -right-20 bottom-0 h-72 w-72 animate-blob rounded-full bg-gold-500/10 blur-3xl [animation-delay:-6s]" />
        </>
      )}
      <div className={`relative mx-auto px-4 py-14 sm:px-6 sm:py-20 ${wide ? 'max-w-7xl' : 'max-w-6xl'} ${className}`}>{children}</div>
    </section>
  );
}
