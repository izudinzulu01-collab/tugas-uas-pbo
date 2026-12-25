import { Plus_Jakarta_Sans } from 'next/font/google'
import Navbar from '@/components/Navbar'
import { createClient } from '@/lib/supabase/server'
import './globals.css'
const font = Plus_Jakarta_Sans({ subsets: ['latin'], weight: ['400', '500', '600', '700', '800'], variable: '--font-jakarta' })
export const metadata = { title: 'Estunice', description: 'Sepatu dan sandal Estunice' }
export default async function RootLayout({ children }) {
  const sb = await createClient()
  const { data: ft } = await sb.from('site_contents').select('title,subtitle').eq('section_key', 'footer').maybeSingle()
  return (
    <html lang="id"><body className={`${font.variable} font-sans`}>
      <Navbar /><main className="min-h-[70vh]">{children}</main>
      <footer className="mt-20 bg-black text-white"><div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-5 py-8">
        <b className="text-xl tracking-wide">{ft?.title || 'ESTUNICE'}</b><span className="text-sm text-neutral-400">{ft?.subtitle || 'Sepatu dan sandal untuk setiap hari.'}</span></div></footer>
    </body></html>
  )
}
