import Link from 'next/link'
import Image from 'next/image'
import Stars from './Stars'
import { rupiah } from '@/lib/helpers'
export default function ProductCard({ p }) {
  const img = (p.product_images?.find((i) => i.is_primary) || p.product_images?.[0])?.image_url
  return (
    <Link href={`/produk/${p.slug}`} className="group block">
      <div className="relative aspect-square overflow-hidden bg-neutral-100">
        {img ? <Image src={img} alt={p.name} fill sizes="(max-width:768px) 50vw, 25vw" className="object-cover transition duration-500 group-hover:scale-105" />
          : <span className="absolute inset-0 grid place-items-center text-sm text-neutral-400">Foto segera hadir</span>}
      </div>
      <h3 className="mt-3 font-semibold transition group-hover:text-brand">{p.name}</h3>
      <p className="mb-1 text-sm font-medium text-neutral-700">{rupiah(p.price)}</p>
      <Stars value={Number(p.rating?.avg || 0)} count={p.rating?.count ?? 0} />
    </Link>
  )
}
