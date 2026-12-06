import Wave from '@/ui/Wave';
import { Instagram, Twitter, Youtube, Mail, MapPin, Phone } from 'lucide-react';

export default function Footer({ mobilePad, darkEnd }: { mobilePad?: boolean; darkEnd?: boolean }) {
  return (
    <footer className="bg-ivory">
      {!darkEnd && <Wave className="block w-full text-primary-950" />}
      <div
        className={`pattern-star bg-primary-950 text-primary-100 ${
          darkEnd ? 'border-t border-white/10' : '-mt-[2px]'
        } ${mobilePad ? 'pb-24 md:pb-0' : ''}`}
      >
        <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
          <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-[1.4fr_1fr_1fr]">
            <div>
              <a href="#/" className="inline-flex items-center gap-2.5">
                <img
                  src="/images/madinah.png"
                  alt="Logo Digital Madinah"
                  className="h-10 w-10 object-contain brightness-125 drop-shadow-[0_2px_8px_rgba(255,255,255,0.2)]"
                />
                <span className="font-display text-lg font-bold text-white">
                  Digital<span className="text-gold-400">&nbsp;Madinah</span>
                </span>
              </a>
              <p className="mt-3 max-w-sm text-sm leading-relaxed text-primary-100/70">
                Platform ZISWAF digital yang memuliakan privasi donatur: amanah, transparan, dan berdampak nyata.
              </p>
              <div className="mt-4 flex gap-2.5">
                {[Instagram, Twitter, Youtube].map((Icon, i) => (
                  <a
                    key={i}
                    href="#/"
                    aria-label="Media sosial"
                    className="flex h-9 w-9 items-center justify-center rounded-full bg-white/5 text-primary-100/80 transition-all hover:-translate-y-0.5 hover:bg-gold-500 hover:text-primary-950"
                  >
                    <Icon className="h-4 w-4" />
                  </a>
                ))}
              </div>
            </div>

            <div>
              <h4 className="font-display text-xs font-bold uppercase tracking-wider text-white">Jelajahi</h4>
              <ul className="mt-3 space-y-2 text-sm">
                {[
                  ['#/program', 'Program Donasi'],
                  ['#/zakat', 'Kalkulator Zakat'],
                  ['#/transparansi', 'Transparansi'],
                  ['#/privasi', 'Kebijakan Privasi'],
                ].map(([href, label]) => (
                  <li key={href}>
                    <a href={href} className="transition-colors hover:text-gold-300">
                      {label}
                    </a>
                  </li>
                ))}
              </ul>
            </div>

            <div>
              <h4 className="font-display text-xs font-bold uppercase tracking-wider text-white">Kontak</h4>
              <ul className="mt-3 space-y-2.5 text-sm">
                <li className="flex items-center gap-2.5"><MapPin className="h-4 w-4 text-gold-400" />Madinah, Kota Nabi</li>
                <li className="flex items-center gap-2.5"><Phone className="h-4 w-4 text-gold-400" />+62 812 3456 7890</li>
                <li className="flex items-center gap-2.5"><Mail className="h-4 w-4 text-gold-400" />salam@digitalmadinah.id</li>
              </ul>
            </div>
          </div>

          <div className="mt-8 flex flex-col items-center justify-between gap-2 border-t border-white/10 pt-5 text-xs text-primary-100/60 sm:flex-row">
            <p>© {new Date().getFullYear()} Digital Madinah. Seluruh hak cipta dilindungi.</p>
            <p>Dibangun dengan amanah &amp; transparansi.</p>
          </div>
        </div>
      </div>
    </footer>
  );
}