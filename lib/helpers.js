export const rupiah = (n) => new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', maximumFractionDigits: 0 }).format(n)
export async function withRatings(sb, items = []) {
  if (!items.length) return []
  const { data } = await sb.from('product_ratings').select('*').in('product_id', items.map((i) => i.id))
  const m = Object.fromEntries((data || []).map((r) => [r.product_id, r]))
  return items.map((i) => ({ ...i, rating: m[i.id] || { avg: 0, count: 0 } }))
}
export async function log(sb, user, action, table, id, details) {
  const { data: p } = await sb.from('profiles').select('role').eq('id', user.id).single()
  await sb.from('activity_logs').insert({ actor_id: user.id, actor_role: p?.role, action, target_table: table, target_id: String(id ?? ''), details })
}
