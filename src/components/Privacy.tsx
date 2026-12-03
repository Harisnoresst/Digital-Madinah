import { Lock, EyeOff, Trash2, ServerCog } from 'lucide-react';

const items = [
  {
    icon: Lock,
    title: 'Enkripsi End-to-End',
    desc: 'Data donasi dan identitas Anda dienkripsi saat tersimpan maupun saat dikirim.',
  },
  {
    icon: EyeOff,
    title: 'Tanpa Pelacakan',
    desc: 'Tidak ada cookie iklan, pixel pihak ketiga, atau profil perilaku yang dibuat dari kunjungan Anda.',
  },
  {
    icon: Trash2,
    title: 'Hak untuk Dilupakan',
    desc: 'Anda dapat meminta penghapusan data pribadi Anda kapan saja, sesuai prinsip amanah.',
  },
  {
    icon: ServerCog,
    title: 'Minimalisasi Data',
    desc: 'Kami hanya meminta data yang benar-benar diperlukan — bahkan donasi bisa tanpa nama.',
  },
];

export default function Privacy() {
  return (
    <section className="mx-auto max-w-6xl px-4 py-20 sm:px-6">
      <div className="text-center">
        <span className="section-label">Privasi Utama</span>
        <h2 className="mx-auto mt-4 max-w-2xl font-display text-3xl font-bold tracking-tight text-gray-900 sm:text-4xl">
          Data Anda adalah Amanah, Bukan Komoditas
        </h2>
        <p className="mx-auto mt-3 max-w-xl text-gray-600">
          Sebagai platform ZISWAF digital, kami memperlakukan informasi Anda dengan prinsip
          perlindungan yang setinggi mungkin.
        </p>
      </div>

      <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
        {items.map((item) => (
          <div
            key={item.title}
            className="group rounded-3xl border border-gray-100 bg-white p-6 shadow-sm transition-all duration-300 hover:-translate-y-1 hover:shadow-lg hover:shadow-primary-900/10"
          >
            <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-primary-50 text-primary-600 transition-colors group-hover:bg-primary-600 group-hover:text-white">
              <item.icon className="h-6 w-6" />
            </span>
            <h3 className="mt-5 font-display text-base font-bold text-gray-900">{item.title}</h3>
            <p className="mt-2 text-sm leading-relaxed text-gray-600">{item.desc}</p>
          </div>
        ))}
      </div>
    </section>
  );
}
