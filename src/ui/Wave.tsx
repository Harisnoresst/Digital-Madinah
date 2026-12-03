/** Pembatas bergelombang antar-bagian. Warna isi = text-color (currentColor). */
export default function Wave({ className = '' }: { className?: string }) {
  return (
    <svg viewBox="0 0 1440 80" preserveAspectRatio="none" aria-hidden className={`block h-8 w-full sm:h-14 ${className}`}>
      <path fill="currentColor" d="M0 44C200 92 420 0 720 34s520 62 720-6V80H0Z" />
    </svg>
  );
}
