import { createClient } from '@/lib/supabase/server'
import { withRatings } from '@/lib/helpers'
import ProductCard from '@/components/ProductCard'
const map = { pria: ['gender', 'Pria'], wanita: ['gender', 'Wanita'], sepatu: ['category', 'Sepatu'], sandal: ['category', 'Sandal'], 'sandal-kulit': ['category', 'Sandal Kulit'], semua: [null, 'Semua Produk'] }
export default async function Kategori({ params, searchParams }) {
  const { slug } = await params
  const { q } = await searchParams
  const [field, title] = map[slug] || [null, 'Semua Produk']
  const sb = await createClient()
  let query = sb.from('products').select('*, product_images(image_url,is_primary)').order('created_at', { ascending: false })
  if (field === 'gender') query = query.in('gender', [slug, 'unisex'])
  if (field === 'category') query = query.eq('category', slug)
  if (q) query = query.ilike('name', `%${q}%`)
  const items = await withRatings(sb, (await query).data || [])
  return (
    <section className="mx-auto max-w-6xl px-5 py-10">
      <h1 className="mb-8 text-4xl font-extrabold tracking-tight">{q ? `Hasil untuk "${q}"` : title}</h1>
      {items.length ? <div className="grid grid-cols-2 gap-x-4 gap-y-8 md:grid-cols-4">{items.map((p) => <ProductCard key={p.id} p={p} />)}</div> : <p className="text-neutral-500">Belum ada produk di sini.</p>}
    </section>
  )
}
