import Link from 'next/link'
import { register } from '@/app/actions'

export default async function Register({ searchParams }) {
  const { error, next } = await searchParams
  return (
    <section className="px-5 py-10 md:py-16">
      <div className="mx-auto grid max-w-5xl overflow-hidden rounded-3xl border border-neutral-200 bg-white shadow-[0_24px_70px_rgba(0,0,0,.08)] lg:grid-cols-2">
        <div className="hidden min-h-[620px] flex-col justify-between bg-brand p-10 text-white lg:flex">
          <Link href="/" className="text-2xl font-extrabold tracking-[.18em] text-white">ESTUNICE</Link>
          <div>
            <p className="mb-4 text-sm font-bold uppercase tracking-[.24em] text-white/70">Mulai perjalananmu</p>
            <h1 className="max-w-md text-5xl font-extrabold leading-[1.05]">Buat akun dan temukan gaya yang paling nyaman.</h1>
          </div>
          <p className="text-sm text-white/70">Daftar gratis untuk mulai berbelanja.</p>
        </div>

        <div className="flex min-h-[620px] items-center px-6 py-12 sm:px-12">
          <div className="w-full">
            <Link href="/" className="mb-10 block text-xl font-extrabold tracking-[.16em] lg:hidden">ESTUNICE</Link>
            <p className="mb-2 text-sm font-bold text-brand">Pendaftaran akun</p>
            <h2 className="text-4xl font-extrabold tracking-tight">Daftar</h2>
            <p className="mt-3 text-neutral-500">Lengkapi data berikut untuk membuat akun baru.</p>

            {error && <p className="mt-5 border-l-4 border-brand bg-red-50 px-4 py-3 text-sm font-semibold text-brand-dark">{error}</p>}

            <form action={register} className="mt-8 space-y-4">
              <input type="hidden" name="next" value={next || '/'} />
              <label className="block text-sm font-bold">
                Nama lengkap
                <input name="name" required autoComplete="name" placeholder="Nama lengkap" className="mt-2 w-full rounded-xl border border-neutral-300 px-4 py-3.5 font-normal focus:border-brand focus:outline-none" />
              </label>
              <label className="block text-sm font-bold">
                Email
                <input name="email" type="email" required autoComplete="email" placeholder="nama@email.com" className="mt-2 w-full rounded-xl border border-neutral-300 px-4 py-3.5 font-normal focus:border-brand focus:outline-none" />
              </label>
              <label className="block text-sm font-bold">
                Kata sandi
                <input name="password" type="password" minLength={6} required autoComplete="new-password" placeholder="Minimal 6 karakter" className="mt-2 w-full rounded-xl border border-neutral-300 px-4 py-3.5 font-normal focus:border-brand focus:outline-none" />
              </label>
              <label className="block text-sm font-bold">
                Konfirmasi kata sandi
                <input name="confirmation" type="password" minLength={6} required autoComplete="new-password" placeholder="Ulangi kata sandi" className="mt-2 w-full rounded-xl border border-neutral-300 px-4 py-3.5 font-normal focus:border-brand focus:outline-none" />
              </label>
              <button className="w-full rounded-xl bg-brand py-4 font-bold text-white transition hover:bg-brand-dark">Buat akun</button>
            </form>

            <p className="mt-7 text-center text-sm text-neutral-600">
              Sudah punya akun? <Link href={`/login${next ? `?next=${encodeURIComponent(next)}` : ''}`} className="font-bold text-brand hover:underline">Masuk di sini</Link>
            </p>
          </div>
        </div>
      </div>
    </section>
  )
}
