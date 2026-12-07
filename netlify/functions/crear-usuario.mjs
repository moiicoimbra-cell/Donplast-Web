export default async (req) => {
  const URL = process.env.VITE_SUPABASE_URL, KEY = process.env.SUPABASE_SERVICE_ROLE_KEY, ANON = process.env.VITE_SUPABASE_ANON_KEY
  const out = (o, s = 200) => new Response(JSON.stringify(o), { status: s, headers: { 'content-type': 'application/json' } })
  if (req.method !== 'POST') return out({ error: 'Método no permitido' }, 405)
  if (!KEY) return out({ error: 'Falta SUPABASE_SERVICE_ROLE_KEY en Netlify' }, 500)
  const token = (req.headers.get('authorization') || '').replace('Bearer ', '')
  const me = await (await fetch(`${URL}/auth/v1/user`, { headers: { apikey: ANON, Authorization: `Bearer ${token}` } })).json()
  if (!me.id) return out({ error: 'Sesión inválida' }, 401)
  const H = { apikey: KEY, Authorization: `Bearer ${KEY}`, 'content-type': 'application/json' }
  const p = await (await fetch(`${URL}/rest/v1/perfiles?id=eq.${me.id}&select=rol`, { headers: H })).json()
  if (p[0]?.rol !== 'admin') return out({ error: 'Solo el administrador puede crear usuarios' }, 403)
  const { email, password, nombre, rol } = await req.json()
  if (!['admin', 'vendedor', 'almacen'].includes(rol)) return out({ error: 'Rol inválido' }, 400)
  const u = await (await fetch(`${URL}/auth/v1/admin/users`, { method: 'POST', headers: H, body: JSON.stringify({ email, password, email_confirm: true }) })).json()
  if (!u.id) return out({ error: u.msg || u.message || 'No se pudo crear' }, 400)
  await fetch(`${URL}/rest/v1/perfiles`, { method: 'POST', headers: H, body: JSON.stringify({ id: u.id, email, nombre, rol }) })
  return out({ ok: true })
}
