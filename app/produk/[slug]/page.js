import Link from 'next/link'
import Image from 'next/image'
import { notFound } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'
import { rupiah } from '@/lib/helpers'
import { rate } from '@/app/actions'
import Stars from '@/components/Stars'
import Variants from '@/components/Variants'
export default async function Produk({ params }) {
  const { slug } = await params
  const sb = await createClient()
  const { data: p } = await sb.from('products').select('*, product_images(*), product_variants(*)').eq('slug', slug).maybeSingle()
  if (!p) notFound()
  const { data: r } = await sb.from('product_ratings').select('*').eq('product_id', p.id).maybeSingle()
  const { data: { user } } = await sb.auth.getUser()
  const { data: mine } = user ? await sb.from('product_reviews').select('rating').eq('product_id', p.id).eq('user_id', user.id).maybeSingle() : { data: null }
  const imgs = [...p.product_images].sort((a, b) => a.sort_order - b.sort_order)
  return (
    <section className="mx-auto grid max-w-6xl gap-10 px-5 py-10 md:grid-cols-[1.2fr_1fr]">
      <div className="grid grid-cols-2 content-start gap-3">
        {imgs.length ? imgs.map((i, n) => (
          <div key={i.id} className={`relative aspect-square bg-neutral-100 ${n === 0 ? 'col-span-2' : ''}`}><Image src={i.image_url} alt={p.name} fill sizes="50vw" className="object-cover" /></div>))
          : <div className="col-span-2 grid aspect-square place-items-center bg-neutral-100 text-neutral-400">Foto segera hadir</div>}
      </div>
      <div className="md:sticky md:top-24 md:self-start">
        <h1 className="text-4xl font-extrabold leading-tight tracking-tight">{p.name}</h1>
        <div className="mt-2"><Stars value={Number(r?.avg || 0)} count={r?.count || 0} /></div>
        <p className="my-5 text-3xl font-extrabold">{rupiah(p.price)}</p>
        <Variants variants={p.product_variants} />
        <p className="my-6 max-w-prose whitespace-pre-line text-neutral-600">{p.description}</p>
        <form action={rate} className="mt-10 border-t border-neutral-200 pt-5">
          <input type="hidden" name="product_id" value={p.id} /><input type="hidden" name="slug" value={p.slug} />
          <p className="mb-1 text-sm font-semibold">{mine ? `Rating kamu: ${mine.rating}. Ketuk bintang untuk mengubah.` : 'Beri rating produk ini'}</p>
          <div className="flex">{[1, 2, 3, 4, 5].map((n) => (
            <button key={n} name="rating" value={n} aria-label={`${n} bintang`} className={`text-4xl transition hover:text-brand ${mine && n <= mine.rating ? 'text-brand' : 'text-neutral-300'}`}>★</button>))}</div>
          {!user && <p className="mt-1 text-sm text-neutral-500">Kamu perlu masuk dulu untuk memberi rating.</p>}
        </form>
      </div>
    </section>
  )
}
