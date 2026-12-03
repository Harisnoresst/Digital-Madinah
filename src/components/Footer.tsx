import { HeartHandshake, Instagram, Twitter, Youtube, Mail, MapPin, Phone } from 'lucide-react';

export default function Footer() {
  return (
    <footer className="bg-primary-950 text-primary-100">
      <div className="mx-auto max-w-6xl px-4 py-14 sm:px-6">
        <div className="grid gap-10 sm:grid-cols-2 lg:grid-cols-4">
          <div>
            <div className="flex items-center gap-2.5">
              <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-primary-600 text-white">
                <HeartHandshake className="h-5 w-5" />
              </span>
              <span className="font-display text-lg font-bold text-white">
                Digital<span className="text-gold-400">&nbsp;Madinah</span>
              </span>
            </div>
            <p className="mt-4 text-sm leading-relaxed text-primary-100/70">
              Platform ZISWAF digital yang memuliakan privasi donatur — amanah, transparan,
              dan berdampak nyata.
            </p>
            <div className="mt-5 flex gap-3">
              {[Instagram, Twitter, Youtube].map((Icon, i) => (
                <a
                  key={i}
                  href="#beranda"
                  className="flex h-9 w-9 items-center justify-center rounded-full bg-white/5 text-primary-100/80 transition hover:bg-gold-500 hover:text-primary-950"
                  aria-label="Media sosial"
                >
                  <Icon className="h-4 w-4" />
                </a>
              ))}
            </div>
          </div>

          <div>
            <h4 className="font-display text-sm font-bold uppercase tracking-wider text-white">Navigasi</h4>
            <ul className="mt-4 space-y-2.5 text-sm">
              {[
                ['#beranda', 'Beranda'],
                ['#program', 'Program Donasi'],
                ['#kalkulator', 'Kalkulator Zakat'],
                ['#transparansi', 'Transparansi'],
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
            <h4 className="font-display text-sm font-bold uppercase tracking-wider text-white">Layanan</h4>
            <ul className="mt-4 space-y-2.5 text-sm">
              <li>Zakat Penghasilan</li>
              <li>Infak &amp; Sedekah</li>
              <li>Wakaf Produktif</li>
              <li>Beasiswa Yatim</li>
            </ul>
          </div>

          <div>
            <h4 className="font-display text-sm font-bold uppercase tracking-wider text-white">Kontak</h4>
            <ul className="mt-4 space-y-3 text-sm">
              <li className="flex items-center gap-2.5">
                <MapPin className="h-4 w-4 text-gold-400" />
                Madinah, Kota Nabi
              </li>
              <li className="flex items-center gap-2.5">
                <Phone className="h-4 w-4 text-gold-400" />
                +62 812 3456 7890
              </li>
              <li className="flex items-center gap-2.5">
                <Mail className="h-4 w-4 text-gold-400" />
                salam@digitalmadinah.id
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-12 flex flex-col items-center justify-between gap-3 pt-6 text-xs text-primary-100/60 sm:flex-row">
          <p>© {new Date().getFullYear()} Digital Madinah. Seluruh hak cipta dilindungi.</p>
          <p>Dibangun dengan amanah &amp; transparansi.</p>
        </div>
      </div>
    </footer>
  );
}