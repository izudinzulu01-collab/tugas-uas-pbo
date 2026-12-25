import { redirect } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'
export default async function Guard({ children }) {
  const sb = await createClient()
  const { data: { user } } = await sb.auth.getUser()
  if (!user) redirect('/login?error=' + encodeURIComponent('Kamu belum login.'))
  const { data: p, error } = await sb.from('profiles').select('role').eq('id', user.id).maybeSingle()
  if (!['admin','super_admin'].includes(p?.role)) redirect('/login?error=' + encodeURIComponent(`Akses ditolak. Akun ${user.email}, role terbaca: ${p?.role ?? 'kosong'}${error ? ' (' + error.message + ')' : ''}`))
  return children
}
