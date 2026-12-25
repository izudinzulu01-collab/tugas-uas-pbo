'use server'
import { redirect } from 'next/navigation'
import { revalidatePath } from 'next/cache'
import { createClient } from '@/lib/supabase/server'
import { log } from '@/lib/helpers'

async function who(superOnly = false) {
  const sb = await createClient()
  const { data: { user } } = await sb.auth.getUser()
  if (!user) redirect('/login')
  const { data: p } = await sb.from('profiles').select('role').eq('id', user.id).single()
  const ok = superOnly ? p?.role === 'super_admin' : ['admin', 'super_admin'].includes(p?.role)
  if (!ok) redirect('/')
  return { sb, user }
}
async function upload(sb, folder, file) {
  if (!file || !file.size) return null
  const path = `${folder}/${Date.now()}-${file.name.replace(/[^a-zA-Z0-9.]/g, '_')}`
  const { error } = await sb.storage.from('products').upload(path, file)
  return error ? null : sb.storage.from('products').getPublicUrl(path).data.publicUrl
}
const done = (id) => { revalidatePath('/', 'layout'); redirect('/admin/produk/' + id) }

export async function editProduct(fd) {
  const { sb, user } = await who()
  const id = fd.get('id')
  await sb.from('products').update({ name: fd.get('name'), gender: fd.get('gender'), category: fd.get('category'), price: Number(fd.get('price')),
    description: fd.get('description'), is_featured: fd.get('featured') === 'on', updated_at: new Date().toISOString() }).eq('id', id)
  const url = await upload(sb, id, fd.get('photo'))
  if (url) {
    const { count } = await sb.from('product_images').select('*', { count: 'exact', head: true }).eq('product_id', id)
    await sb.from('product_images').insert({ product_id: id, image_url: url, is_primary: !count, sort_order: count || 0 })
  }
  await log(sb, user, 'UPDATE_PRODUCT', 'products', id, { name: fd.get('name') })
  done(id)
}
export async function deletePhoto(fd) {
  const { sb, user } = await who()
  const url = fd.get('url'), pid = fd.get('product_id')
  await sb.storage.from('products').remove([decodeURIComponent(url.split('/products/')[1])])
  await sb.from('product_images').delete().eq('id', fd.get('id'))
  await log(sb, user, 'DELETE_PHOTO', 'product_images', fd.get('id'), { product_id: pid })
  done(pid)
}
export async function setPrimary(fd) {
  const { sb, user } = await who()
  const pid = fd.get('product_id')
  await sb.from('product_images').update({ is_primary: false }).eq('product_id', pid)
  await sb.from('product_images').update({ is_primary: true }).eq('id', fd.get('id'))
  await log(sb, user, 'UPDATE_PRODUCT', 'product_images', fd.get('id'), { primary: true })
  done(pid)
}
export async function addVariants(fd) {
  const { sb, user } = await who()
  const pid = fd.get('product_id')
  const sizes = String(fd.get('sizes') || '').split(',').map((s) => s.trim()).filter(Boolean)
  if (sizes.length) await sb.from('product_variants').insert(sizes.map((size) => ({ product_id: pid, size, color_name: fd.get('color_name') || 'Hitam',
    color_hex: fd.get('color_hex') || '#000000', stock: Number(fd.get('stock') || 0) })))
  await log(sb, user, 'UPDATE_PRODUCT', 'product_variants', pid, { added: sizes })
  done(pid)
}
export async function deleteVariant(fd) {
  const { sb, user } = await who()
  await sb.from('product_variants').delete().eq('id', fd.get('id'))
  await log(sb, user, 'UPDATE_PRODUCT', 'product_variants', fd.get('id'), { deleted: true })
  done(fd.get('product_id'))
}
export async function saveContent(fd) {
  const { sb, user } = await who()
  const key = fd.get('key')
  const row = { section_key: key, title: fd.get('title'), subtitle: fd.get('subtitle'), updated_by: user.id, updated_at: new Date().toISOString() }
  const url = await upload(sb, 'site', fd.get('photo'))
  if (url) row.image_url = url
  await sb.from('site_contents').upsert(row, { onConflict: 'section_key' })
  await log(sb, user, 'UPDATE_LANDING_PAGE', 'site_contents', key, { title: row.title })
  revalidatePath('/', 'layout'); redirect('/admin/konten')
}
export async function setRole(fd) {
  const { sb, user } = await who(true)
  const id = fd.get('id'), role = fd.get('role')
  if (id === user.id || !['user', 'admin', 'super_admin'].includes(role)) redirect('/super-admin/users')
  await sb.from('profiles').update({ role }).eq('id', id)
  await log(sb, user, 'CHANGE_ROLE', 'profiles', id, { role })
  revalidatePath('/super-admin/users'); redirect('/super-admin/users')
}
