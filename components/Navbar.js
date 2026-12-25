import Link from 'next/link'
import { createClient } from '@/lib/supabase/server'
import { logout } from '@/app/actions'
const cats = [['pria', 'Pria'], ['wanita', 'Wanita'], ['sepatu', 'Sepatu'], ['sandal', 'Sandal'], ['sandal-kulit', 'Sandal Kulit']]
export default async function Navbar() {
  const sb = await createClient()
  const { data: { user } } = await sb.auth.getUser()
  const { data: prof } = user ? await sb.from('profiles').select('role').eq('id', user.id).single() : { data: null }
  const a = 'transition hover:text-brand'
  return (
    <header className="sticky top-0 z-20 border-b border-neutral-200 bg-white/95 backdrop-blur">
      <div className="mx-auto flex max-w-6xl flex-wrap items-center gap-x-8 gap-y-2 px-5 py-4">
        <Link href="/" className="text-2xl font-extrabold tracking-wide text-brand">ESTUNICE</Link>
        <nav className="order-last flex w-full gap-6 overflow-x-auto whitespace-nowrap text-sm font-semibold md:order-none md:w-auto md:flex-1">
          {cats.map(([s, n]) => <Link key={s} href={`/kategori/${s}`} className={a}>{n}</Link>)}
        </nav>
        <div className="ml-auto flex items-center gap-4 text-sm font-semibold">
          <form action="/kategori/semua"><input name="q" placeholder="Cari produk" aria-label="Cari produk" className="w-32 rounded-full border border-neutral-300 px-4 py-1.5 text-sm font-normal focus:border-brand focus:outline-none sm:w-44" /></form>
          {prof && ['admin', 'super_admin'].includes(prof.role) && <Link href="/admin" className={a}>Admin</Link>}
          {prof?.role === 'super_admin' && <Link href="/super-admin" className={a}>Super Admin</Link>}
          {user ? (
            <form action={logout}><button className={a}>Keluar</button></form>
          ) : (
            <div className="flex items-center gap-3">
              <Link href="/register" className="hidden transition hover:text-brand sm:inline">Daftar</Link>
              <Link href="/login" className="rounded-full bg-black px-4 py-1.5 text-white transition hover:bg-brand">Masuk</Link>
            </div>
          )}
        </div>
      </div>
    </header>
  )
}
