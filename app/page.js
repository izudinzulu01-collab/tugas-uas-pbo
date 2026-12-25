import Link from 'next/link'
import Image from 'next/image'
import { createClient } from '@/lib/supabase/server'
import { withRatings } from '@/lib/helpers'
import ProductCard from '@/components/ProductCard'
export default async function Home() {
  const sb = await createClient()
  const { data: hero } = await sb.from('site_contents').select('*').eq('section_key', 'hero_banner').maybeSingle()
  const { data } = await sb.from('products').select('*, product_images(image_url,is_primary)').eq('is_featured', true).limit(8)
  const items = await withRatings(sb, data || [])
  return (
    <>
      <section className="bg-neutral-100">
        <div className="mx-auto grid max-w-6xl items-center gap-8 px-5 py-16 md:min-h-[520px] md:grid-cols-2">
          <div>
            <h1 className="text-5xl font-extrabold leading-[1.05] tracking-tight md:text-7xl">{hero?.title || 'Estunice'}</h1>
            <p className="mt-5 max-w-sm text-lg text-neutral-600">{hero?.subtitle}</p>
            <Link href="/kategori/semua" className="mt-8 inline-block bg-black px-8 py-3 font-semibold text-white transition hover:bg-brand">Lihat semua produk</Link>
          </div>
          <div className="relative aspect-square overflow-hidden bg-brand">
            {hero?.image_url && <Image src={hero.image_url} alt="" fill priority className="object-cover" />}
          </div>
        </div>
      </section>
      <section className="mx-auto max-w-6xl px-5 pt-14">
        <h2 className="mb-6 text-2xl font-extrabold">Produk unggulan</h2>
        {items.length ? <div className="grid grid-cols-2 gap-x-4 gap-y-8 md:grid-cols-4">{items.map((p) => <ProductCard key={p.id} p={p} />)}</div>
          : <p className="text-neutral-500">Belum ada produk unggulan. Admin bisa menambahkannya dari panel Admin.</p>}
      </section>
    </>
  )
}
