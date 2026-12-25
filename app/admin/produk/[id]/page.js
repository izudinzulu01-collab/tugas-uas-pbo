import Image from 'next/image'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'
import { editProduct, deletePhoto, setPrimary, addVariants, deleteVariant } from '@/app/admin-actions'
import AdminNav from '@/components/AdminNav'
const inp = 'w-full border border-neutral-300 px-3 py-2 font-normal focus:border-black focus:outline-none'
const lab = 'block text-sm font-semibold'
const btn = 'bg-black px-6 py-2.5 text-sm font-semibold text-white transition hover:bg-brand'
export default async function EditProduk({ params }) {
  const { id } = await params
  const sb = await createClient()
  const { data: p } = await sb.from('products').select('*, product_images(*), product_variants(*)').eq('id', id).maybeSingle()
  if (!p) notFound()
  const imgs = [...p.product_images].sort((a, b) => a.sort_order - b.sort_order)
  return (
    <section className="mx-auto max-w-6xl px-5 py-10"><AdminNav />
      <h1 className="text-3xl font-extrabold tracking-tight">Edit: {p.name}</h1>
      <Link href={`/produk/${p.slug}`} className="text-sm underline">Lihat di toko</Link>
      <form action={editProduct} className="mt-6 grid gap-4 border border-neutral-200 p-6 md:grid-cols-2">
        <input type="hidden" name="id" value={p.id} />
        <label className={lab}>Nama<input name="name" defaultValue={p.name} required className={inp} /></label>
        <label className={lab}>Harga (Rp)<input name="price" type="number" defaultValue={p.price} required className={inp} /></label>
        <label className={lab}>Gender<select name="gender" defaultValue={p.gender} className={inp}><option>pria</option><option>wanita</option><option>unisex</option></select></label>
        <label className={lab}>Jenis<select name="category" defaultValue={p.category} className={inp}><option>sepatu</option><option>sandal</option><option>sandal-kulit</option></select></label>
        <label className={lab + ' md:col-span-2'}>Deskripsi<textarea name="description" defaultValue={p.description} rows={4} className={inp} /></label>
        <label className={lab}>Tambah foto baru<input name="photo" type="file" accept="image/*" className={inp} /></label>
        <label className="flex items-center gap-2 self-end pb-2 text-sm font-semibold"><input name="featured" type="checkbox" defaultChecked={p.is_featured} className="size-4 accent-black" /> Tampilkan di beranda</label>
        <button className={btn + ' md:col-span-2 md:justify-self-start'}>Simpan perubahan</button>
      </form>
      <h2 className="mb-3 mt-10 text-xl font-extrabold">Foto</h2>
      <div className="grid grid-cols-2 gap-4 md:grid-cols-4">{imgs.map((i) => (
        <div key={i.id}><div className="relative aspect-square bg-neutral-100"><Image src={i.image_url} alt="" fill sizes="25vw" className="object-cover" /></div>
          <div className="mt-2 flex items-center gap-3 text-sm">
            {i.is_primary ? <b>Foto utama</b> : <form action={setPrimary}><input type="hidden" name="id" value={i.id} /><input type="hidden" name="product_id" value={p.id} /><button className="underline">Jadikan utama</button></form>}
            <form action={deletePhoto}><input type="hidden" name="id" value={i.id} /><input type="hidden" name="url" value={i.image_url} /><input type="hidden" name="product_id" value={p.id} /><button className="font-semibold text-brand underline">Hapus</button></form>
          </div></div>))}
        {!imgs.length && <p className="text-neutral-500">Belum ada foto.</p>}</div>
      <h2 className="mb-3 mt-10 text-xl font-extrabold">Varian warna dan ukuran</h2>
      <table className="w-full text-sm"><tbody>{p.product_variants.map((v) => (
        <tr key={v.id} className="border-b border-neutral-200"><td className="py-2"><span className="mr-2 inline-block size-4 rounded-full align-middle ring-1 ring-neutral-300" style={{ background: v.color_hex }} />{v.color_name}</td><td>Ukuran {v.size}</td><td>Stok {v.stock}</td>
          <td className="text-right"><form action={deleteVariant}><input type="hidden" name="id" value={v.id} /><input type="hidden" name="product_id" value={p.id} /><button className="font-semibold text-brand underline">Hapus</button></form></td></tr>))}</tbody></table>
      <form action={addVariants} className="mt-4 grid gap-3 border border-neutral-200 p-4 md:grid-cols-5">
        <input type="hidden" name="product_id" value={p.id} />
        <label className={lab}>Warna<input name="color_name" placeholder="Putih" className={inp} /></label>
        <label className={lab}>Kode warna<input name="color_hex" type="color" defaultValue="#ffffff" className={inp + ' h-10 p-1'} /></label>
        <label className={lab}>Ukuran (pisah koma)<input name="sizes" placeholder="39,40,41" className={inp} /></label>
        <label className={lab}>Stok<input name="stock" type="number" defaultValue={10} className={inp} /></label>
        <button className={btn + ' self-end'}>Tambah varian</button>
      </form>
    </section>
  )
}
