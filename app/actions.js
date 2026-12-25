'use server'
import { redirect } from 'next/navigation'
import { revalidatePath } from 'next/cache'
import { createClient } from '@/lib/supabase/server'
import { log } from '@/lib/helpers'

export async function login(formData) {
  const sb = await createClient()
  const email = formData.get('email')
  const password = formData.get('password')
  const next = formData.get('next') || '/'
  const { data, error } = await sb.auth.signInWithPassword({ email, password })
  if (error) redirect('/login?next=' + encodeURIComponent(next) + '&error=' + encodeURIComponent(error.message))
  if (data.user) await log(sb, data.user, 'LOGIN', 'auth.users', data.user.id)
  redirect(next)
}

export async function register(formData) {
  const sb = await createClient()
  const name = String(formData.get('name') || '').trim()
  const email = formData.get('email')
  const password = formData.get('password')
  const confirmation = formData.get('confirmation')
  const next = formData.get('next') || '/'
  if (!name) redirect('/register?next=' + encodeURIComponent(next) + '&error=' + encodeURIComponent('Nama lengkap wajib diisi'))
  if (password !== confirmation) redirect('/register?next=' + encodeURIComponent(next) + '&error=' + encodeURIComponent('Konfirmasi kata sandi tidak cocok'))

  const { data, error } = await sb.auth.signUp({
    email,
    password,
    options: { data: { full_name: name } },
  })
  if (error) redirect('/register?next=' + encodeURIComponent(next) + '&error=' + encodeURIComponent(error.message))
  if (data.user) await log(sb, data.user, 'REGISTER', 'auth.users', data.user.id)
  redirect(next)
}
export async function logout() { const sb = await createClient(); await sb.auth.signOut(); redirect('/') }

export async function rate(formData) {
  const sb = await createClient()
  const { data: { user } } = await sb.auth.getUser()
  const slug = formData.get('slug')
  if (!user) redirect('/login?next=/produk/' + slug)
  const product_id = formData.get('product_id'), rating = Number(formData.get('rating'))
  if (!(rating >= 1 && rating <= 5)) return
  await sb.from('product_reviews').upsert({ product_id, user_id: user.id, rating, updated_at: new Date().toISOString() }, { onConflict: 'product_id,user_id' })
  await log(sb, user, 'RATE_PRODUCT', 'product_reviews', product_id, { rating })
  revalidatePath('/produk/' + slug)
}

export async function addProduct(formData) {
  const sb = await createClient()
  const { data: { user } } = await sb.auth.getUser()
  if (!user) redirect('/login')
  const name = formData.get('name')
  const slug = name.toLowerCase().trim().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')
  const { data: p, error } = await sb.from('products').insert({
    name, slug, gender: formData.get('gender'), category: formData.get('category'), price: Number(formData.get('price')),
    description: formData.get('description'), is_featured: formData.get('featured') === 'on',
  }).select().single()
  if (error) redirect('/admin?error=' + encodeURIComponent(error.message))
  const file = formData.get('photo')
  if (file && file.size) {
    const path = `${p.id}/${Date.now()}-${file.name}`
    const up = await sb.storage.from('products').upload(path, file)
    if (!up.error) await sb.from('product_images').insert({ product_id: p.id, image_url: sb.storage.from('products').getPublicUrl(path).data.publicUrl, is_primary: true })
  }
  const sizes = String(formData.get('sizes') || '').split(',').map((s) => s.trim()).filter(Boolean)
  if (sizes.length) await sb.from('product_variants').insert(sizes.map((size) => ({
    product_id: p.id, size, color_name: formData.get('color_name') || 'Hitam', color_hex: formData.get('color_hex') || '#000000', stock: Number(formData.get('stock') || 0) })))
  await log(sb, user, 'CREATE_PRODUCT', 'products', p.id, { name })
  revalidatePath('/admin'); revalidatePath('/')
  redirect('/admin')
}
export async function deleteProduct(formData) {
  const sb = await createClient()
  const { data: { user } } = await sb.auth.getUser()
  if (!user) redirect('/login')
  const id = formData.get('id')
  await sb.from('products').delete().eq('id', id)
  await log(sb, user, 'DELETE_PRODUCT', 'products', id, { name: formData.get('name') })
  revalidatePath('/admin'); revalidatePath('/')
}
