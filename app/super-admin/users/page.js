import { createClient } from '@/lib/supabase/server'
import { setRole } from '@/app/admin-actions'
import AdminNav from '@/components/AdminNav'
export default async function Users() {
  const sb = await createClient()
  const { data: { user } } = await sb.auth.getUser()
  const { data: list } = await sb.from('profiles').select('*').order('created_at', { ascending: false })
  return (
    <section className="mx-auto max-w-4xl px-5 py-10"><AdminNav />
      <h1 className="mb-6 text-3xl font-extrabold tracking-tight">Kelola user</h1>
      <table className="w-full text-left text-sm"><tbody>{(list || []).map((u) => (
        <tr key={u.id} className="border-b border-neutral-200"><td className="py-3"><b>{u.full_name || '(tanpa nama)'}</b><br /><span className="text-neutral-500">{u.email}</span></td>
          <td className="text-right">{u.id === user.id ? <span className="text-neutral-500">Akunmu ({u.role})</span> :
            <form action={setRole} className="inline-flex gap-2"><input type="hidden" name="id" value={u.id} />
              <select name="role" defaultValue={u.role} className="border border-neutral-300 px-2 py-1.5"><option>user</option><option>admin</option><option>super_admin</option></select>
              <button className="bg-black px-4 py-1.5 font-semibold text-white transition hover:bg-brand">Simpan</button></form>}</td></tr>))}</tbody></table>
    </section>
  )
}
