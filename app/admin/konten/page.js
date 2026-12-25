import { createClient } from '@/lib/supabase/server'
import { saveContent } from '@/app/admin-actions'
import AdminNav from '@/components/AdminNav'
const inp = 'w-full border border-neutral-300 px-3 py-2 font-normal focus:border-black focus:outline-none'
function Block({ k, title, c, photo }) {
  return (
    <form action={saveContent} className="grid gap-3 border border-neutral-200 p-6">
      <h2 className="text-xl font-extrabold">{title}</h2><input type="hidden" name="key" value={k} />
      <label className="block text-sm font-semibold">Judul<input name="title" defaultValue={c?.title} className={inp} /></label>
      <label className="block text-sm font-semibold">Teks<textarea name="subtitle" defaultValue={c?.subtitle} rows={2} className={inp} /></label>
      {photo && <label className="block text-sm font-semibold">Foto banner {c?.image_url && <span className="font-normal text-neutral-500">(sudah ada, unggah lagi untuk mengganti)</span>}<input name="photo" type="file" accept="image/*" className={inp} /></label>}
      <button className="bg-black px-6 py-2.5 text-sm font-semibold text-white transition hover:bg-brand justify-self-start">Simpan</button>
    </form>
  )
}
export default async function Konten() {
  const sb = await createClient()
  const { data } = await sb.from('site_contents').select('*')
  const get = (k) => data?.find((d) => d.section_key === k)
  return (
    <section className="mx-auto max-w-3xl px-5 py-10"><AdminNav />
      <h1 className="mb-6 text-3xl font-extrabold tracking-tight">Konten beranda</h1>
      <div className="space-y-6">
        <Block k="hero_banner" title="Banner utama" c={get('hero_banner')} photo />
        <Block k="promo_text" title="Teks promo (opsional)" c={get('promo_text')} />
        <Block k="footer" title="Footer" c={get('footer')} />
      </div>
    </section>
  )
}
