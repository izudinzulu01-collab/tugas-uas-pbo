'use client'
import { useState } from 'react'
export default function Variants({ variants }) {
  const colors = [...new Map(variants.map((v) => [v.color_name, v.color_hex])).entries()]
  const [color, setColor] = useState(colors[0]?.[0])
  const [size, setSize] = useState(null)
  if (!variants.length) return <p className="text-neutral-500">Varian belum tersedia.</p>
  return (
    <div className="space-y-5">
      <div><p className="mb-2 text-sm font-semibold">Warna: <span className="font-normal">{color}</span></p>
        <div className="flex gap-2">{colors.map(([n, h]) => (
          <button key={n} onClick={() => { setColor(n); setSize(null) }} aria-label={n} style={{ background: h }}
            className={`size-9 rounded-full ring-offset-2 transition ${n === color ? 'ring-2 ring-black' : 'ring-1 ring-neutral-300'}`} />))}</div></div>
      <div><p className="mb-2 text-sm font-semibold">Ukuran</p>
        <div className="flex flex-wrap gap-2">{variants.filter((v) => v.color_name === color).map((v) => (
          <button key={v.id} disabled={v.stock < 1} onClick={() => setSize(v.size)}
            className={`min-w-12 border px-3 py-2 text-sm font-medium transition disabled:cursor-not-allowed disabled:text-neutral-300 disabled:line-through ${v.size === size ? 'border-black bg-black text-white' : 'border-neutral-300 hover:border-black'}`}>{v.size}</button>))}</div></div>
    </div>
  )
}
