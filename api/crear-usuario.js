export default async function handler(req, res) {
  const URL = process.env.VITE_SUPABASE_URL, KEY = process.env.SUPABASE_SERVICE_ROLE_KEY, ANON = process.env.VITE_SUPABASE_ANON_KEY
  if (req.method !== 'POST') return res.status(405).json({ error: 'Método no permitido' })
  if (!KEY) return res.status(500).json({ error: 'Falta SUPABASE_SERVICE_ROLE_KEY en Vercel' })
  const token = (req.headers.authorization || '').replace('Bearer ', '')
  const me = await (await fetch(`${URL}/auth/v1/user`, { headers: { apikey: ANON, Authorization: `Bearer ${token}` } })).json()
  if (!me.id) return res.status(401).json({ error: 'Sesión inválida' })
  const H = { apikey: KEY, Authorization: `Bearer ${KEY}`, 'content-type': 'application/json' }
  const p = await (await fetch(`${URL}/rest/v1/perfiles?id=eq.${me.id}&select=rol`, { headers: H })).json()
  if (p[0]?.rol !== 'admin') return res.status(403).json({ error: 'Solo el administrador puede crear usuarios' })
  const { email, password, nombre, rol } = req.body || {}
  if (!['admin', 'vendedor', 'almacen'].includes(rol)) return res.status(400).json({ error: 'Rol inválido' })
  const u = await (await fetch(`${URL}/auth/v1/admin/users`, { method: 'POST', headers: H, body: JSON.stringify({ email, password, email_confirm: true }) })).json()
  if (!u.id) return res.status(400).json({ error: u.msg || u.message || 'No se pudo crear' })
  await fetch(`${URL}/rest/v1/perfiles`, { method: 'POST', headers: H, body: JSON.stringify({ id: u.id, email, nombre, rol }) })
  res.json({ ok: true })
}
