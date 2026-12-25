import { createClient } from '@/lib/supabase/server'
import AdminNav from '@/components/AdminNav'
const aksi = ['LOGIN', 'REGISTER', 'RATE_PRODUCT', 'CREATE_PRODUCT', 'UPDATE_PRODUCT', 'DELETE_PRODUCT', 'DELETE_PHOTO', 'UPDATE_LANDING_PAGE', 'CHANGE_ROLE']
const inp = 'border border-neutral-300 px-3 py-2 text-sm focus:border-black focus:outline-none'
export default async function Log({ searchParams }) {
  const f = await searchParams
  const sb = await createClient()
  let q = sb.from('activity_logs').select('*, profiles(full_name,email)').order('created_at', { ascending: false }).limit(200)
  if (f.role) q = q.eq('actor_role', f.role)
  if (f.aksi) q = q.eq('action', f.aksi)
  if (f.dari) q = q.gte('created_at', f.dari + 'T00:00:00+07:00')
  if (f.sampai) q = q.lte('created_at', f.sampai + 'T23:59:59+07:00')
  if (f.cari) q = q.or(`action.ilike.%${f.cari.replace(/[,()%]/g, '')}%,target_id.ilike.%${f.cari.replace(/[,()%]/g, '')}%`)
  const { data: logs } = await q
  return (
    <section className="mx-auto max-w-6xl px-5 py-10"><AdminNav />
      <h1 className="mb-6 text-3xl font-extrabold tracking-tight">Log aktivitas</h1>
      <form className="mb-6 flex flex-wrap items-end gap-3">
        <input name="cari" defaultValue={f.cari} placeholder="Cari aksi atau ID" className={inp} />
        <select name="role" defaultValue={f.role || ''} className={inp}><option value="">Semua peran</option><option value="user">user</option><option value="admin">admin</option><option value="super_admin">super_admin</option></select>
        <select name="aksi" defaultValue={f.aksi || ''} className={inp}><option value="">Semua aksi</option>{aksi.map((a) => <option key={a}>{a}</option>)}</select>
        <label className="text-xs font-semibold">Dari<input name="dari" type="date" defaultValue={f.dari} className={inp + ' ml-2'} /></label>
        <label className="text-xs font-semibold">Sampai<input name="sampai" type="date" defaultValue={f.sampai} className={inp + ' ml-2'} /></label>
        <button className="bg-black px-5 py-2 text-sm font-semibold text-white transition hover:bg-brand">Terapkan</button>
      </form>
      <div className="overflow-x-auto"><table className="w-full text-left text-sm"><thead className="border-b-2 border-black"><tr><th className="py-2">Waktu</th><th>Pelaku</th><th>Peran</th><th>Aksi</th><th>Detail</th></tr></thead>
        <tbody>{(logs || []).map((l) => (
          <tr key={l.id} className="border-b border-neutral-200 align-top"><td className="whitespace-nowrap py-2">{new Date(l.created_at).toLocaleString('id-ID', { timeZone: 'Asia/Jakarta', dateStyle: 'medium', timeStyle: 'short' })}</td>
            <td>{l.profiles?.full_name || l.profiles?.email || '-'}</td><td>{l.actor_role}</td><td className="font-semibold">{l.action}</td>
            <td className="max-w-xs break-words text-neutral-600">{l.details ? JSON.stringify(l.details) : l.target_id}</td></tr>))}</tbody></table></div>
      {!logs?.length && <p className="mt-4 text-neutral-500">Tidak ada log yang cocok.</p>}
      <p className="mt-4 text-xs text-neutral-500">Menampilkan maksimal 200 log terbaru sesuai filter.</p>
    </section>
  )
}
