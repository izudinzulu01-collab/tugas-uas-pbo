import Link from 'next/link'
import { createClient } from '@/lib/supabase/server'
export default async function AdminNav() {
  const sb = await createClient()
  const { data: { user } } = await sb.auth.getUser()
  const { data: p } = user ? await sb.from('profiles').select('role').eq('id', user.id).single() : { data: null }
  const l = [['/admin', 'Produk'], ['/admin/konten', 'Konten beranda']]
  if (p?.role === 'super_admin') l.push(['/super-admin', 'Log aktivitas'], ['/super-admin/users', 'Kelola user'])
  return <nav className="mb-8 flex flex-wrap gap-2 border-b border-neutral-200 pb-4 text-sm font-semibold">{l.map(([h, n]) => <Link key={h} href={h} className="rounded-full bg-neutral-100 px-4 py-1.5 transition hover:bg-black hover:text-white">{n}</Link>)}</nav>
}
