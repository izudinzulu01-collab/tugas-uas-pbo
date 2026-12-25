import { createClient } from '@/lib/supabase/server'
import { rupiah } from '@/lib/helpers'
import Link from 'next/link'
import AdminNav from '@/components/AdminNav'
import { addProduct, deleteProduct } from '@/app/actions'
const inp = 'w-full border border-neutral-300 px-3 py-2 font-normal focus:border-black focus:outline-none'
const lab = 'block text-sm font-semibold'
export default async function Admin({ searchParams }) {
  const { error } = await searchParams
  const sb = await createClient()
  const { data: items } = await sb.from('products').select('id,name,price,gender,category').order('created_at', { ascending: false })
  return (
    <section className="mx-auto max-w-6xl px-5 py-10">
      <AdminNav /><h1 className="text-4xl font-extrabold tracking-tight">Panel Admin</h1>
      {error && <p className="mt-4 bg-red-50 p-3 text-sm font-medium text-brand">{error}</p>}
      <h2 className="mb-4 mt-10 text-xl font-extrabold">Tambah produk</h2>
      <form action={addProduct} className="grid gap-4 border border-neutral-200 p-6 md:grid-cols-2">
        <label className={lab}>Nama<input name="name" required className={inp} /></label>
        <label className={lab}>Harga (Rp)<input name="price" type="number" required className={inp} /></label>
        <label className={lab}>Gender<select name="gender" className={inp}><option>pria</option><option>wanita</option><option>unisex</option></select></label>
        <label className={lab}>Jenis<select name="category" className={inp}><option>sepatu</option><option>sandal</option><option>sandal-kulit</option></select></label>
        <label className={lab}>Warna<input name="color_name" placeholder="Hitam" className={inp} /></label>
        <label className={lab}>Kode warna<input name="color_hex" type="color" defaultValue="#000000" className={inp + ' h-10 p-1'} /></label>
        <label className={lab}>Ukuran (pisah koma)<input name="sizes" placeholder="39,40,41,42" className={inp} /></label>
        <label className={lab}>Stok per ukuran<input name="stock" type="number" defaultValue={10} className={inp} /></label>
        <label className={lab + ' md:col-span-2'}>Deskripsi<textarea name="description" rows={3} className={inp} /></label>
        <label className={lab}>Foto utama<input name="photo" type="file" accept="image/*" className={inp} /></label>
        <label className="flex items-center gap-2 self-end pb-2 text-sm font-semibold"><input name="featured" type="checkbox" className="size-4 accent-black" /> Tampilkan di beranda</label>
        <button className="bg-black px-8 py-3 font-semibold text-white transition hover:bg-brand md:col-span-2 md:justify-self-start">Simpan produk</button>
      </form>
      <h2 className="mb-4 mt-12 text-xl font-extrabold">Daftar produk</h2>
      <div className="overflow-x-auto"><table className="w-full text-left text-sm"><tbody>{(items || []).map((p) => (
        <tr key={p.id} className="border-b border-neutral-200"><td className="py-3 font-semibold">{p.name}</td><td>{p.gender} / {p.category}</td><td>{rupiah(p.price)}</td>
          <td className="text-right"><Link href={`/admin/produk/${p.id}`} className="mr-4 font-semibold underline">Edit</Link><form action={deleteProduct} className="inline"><input type="hidden" name="id" value={p.id} /><input type="hidden" name="name" value={p.name} /><button className="font-semibold text-brand underline">Hapus</button></form></td></tr>))}</tbody></table></div>
    </section>
  )
}
