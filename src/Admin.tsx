import { useEffect, useState } from 'react'
import { Link, Navigate, useNavigate } from 'react-router-dom'
import { sb } from './supabase'
import { P, A, A0, P0 } from './types'
export function Login() {
  const [e, setE] = useState(''); const [pw, setPw] = useState(''); const [err, setErr] = useState(''); const nav = useNavigate()
  const go = async () => { const r = await sb.auth.signInWithPassword({ email: e, password: pw }); r.error ? setErr('Correo o contraseña incorrectos') : nav('/admin') }
  return <div className="box"><h2>Ingresar</h2><input placeholder="Correo" value={e} onChange={x => setE(x.target.value)} /><input type="password" placeholder="Contraseña" value={pw} onChange={x => setPw(x.target.value)} onKeyDown={x => x.key === 'Enter' && go()} />{err && <p className="no">{err}</p>}<button className="btn" onClick={go}>Entrar</button><Link to="/">Volver a la tienda</Link></div>
}

function Productos({ puede }: { puede: boolean }) {
  const [ps, setPs] = useState<P[]>([]); const [f, setF] = useState<P>(P0); const [m, setM] = useState('')
  const load = () => sb.from('productos').select('*').order('creado', { ascending: false }).then(r => setPs(r.data || []))
  useEffect(() => { load() }, [])
  const save = async () => { const r = await sb.from('productos').upsert(f); setM(r.error ? 'Error: ' + r.error.message : 'Guardado'); if (!r.error) { setF(P0); load() } }
  const del = async (id: string) => { if (confirm('¿Eliminar este producto?')) { await sb.from('productos').delete().eq('id', id); load() } }
  const set = (k: keyof P, num = false) => (x: any) => setF({ ...f, [k]: num ? Number(x.target.value) : x.target.value })
  return <div>
    {puede && <div className="form"><h3>{f.id ? 'Editar producto' : 'Nuevo producto'}</h3>
      <input placeholder="Nombre" value={f.nombre} onChange={set('nombre')} /><input placeholder="Categoría" value={f.categoria} onChange={set('categoria')} />
      <input type="number" placeholder="Precio" value={f.precio} onChange={set('precio', true)} /><input type="number" placeholder="Stock" value={f.stock} onChange={set('stock', true)} />
      <input type="number" placeholder="Precio por mayor" value={f.precio_mayor} onChange={set('precio_mayor', true)} /><input type="number" placeholder="Cantidad mínima para precio por mayor" value={f.min_mayor} onChange={set('min_mayor', true)} /><label><input type="checkbox" checked={f.destacado} onChange={x => setF({ ...f, destacado: x.target.checked })} /> Producto destacado</label>
      <input placeholder="Enlace de la foto (https://… o /sillas/azul.svg)" value={f.imagen_url} onChange={set('imagen_url')} />
      <textarea placeholder="Descripción" value={f.descripcion} onChange={set('descripcion')} />
      <label><input type="checkbox" checked={f.activo} onChange={x => setF({ ...f, activo: x.target.checked })} /> Visible en la tienda</label>
      <div><button className="btn" onClick={save}>Guardar producto</button> {f.id && <button onClick={() => setF(P0)}>Cancelar</button>} <span>{m}</span></div></div>}
    <table><thead><tr><th></th><th>Producto</th><th>Precio</th><th>Stock</th><th></th></tr></thead><tbody>
      {ps.map(p => <tr key={p.id}><td><img src={p.imagen_url} width="48" /></td><td>{p.nombre}{!p.activo && ' (oculto)'}</td><td>{p.precio}</td><td>{p.stock}</td>
        <td>{puede && <><button onClick={() => { setF(p); scrollTo(0, 0) }}>Editar</button> <button onClick={() => del(p.id!)}>Eliminar</button></>}</td></tr>)}</tbody></table></div>
}

function Ajustes() {
  const [a, setA] = useState<A>(A0); const [m, setM] = useState('')
  useEffect(() => { sb.from('ajustes').select('*').eq('id', 1).single().then(r => r.data && setA(r.data)) }, [])
  const save = async () => { const r = await sb.from('ajustes').update(a).eq('id', 1); setM(r.error ? r.error.message : 'Cambios guardados') }
  return <div className="form"><h3>Datos de la tienda</h3>
    <input placeholder="Nombre" value={a.nombre} onChange={e => setA({ ...a, nombre: e.target.value })} />
    <input placeholder="Frase principal" value={a.banner} onChange={e => setA({ ...a, banner: e.target.value })} />
    <input placeholder="WhatsApp con código de país (ej. 59170000000)" value={a.whatsapp} onChange={e => setA({ ...a, whatsapp: e.target.value })} />
    <input placeholder="Dirección" value={a.direccion} onChange={e => setA({ ...a, direccion: e.target.value })} /><input placeholder="Horario de atención" value={a.horario} onChange={e => setA({ ...a, horario: e.target.value })} />
    <input placeholder="Moneda" value={a.moneda} onChange={e => setA({ ...a, moneda: e.target.value })} />
    <div><button className="btn" onClick={save}>Guardar cambios</button> <span>{m}</span></div></div>
}

function Usuarios() {
  const [l, setL] = useState<any[]>([]); const [f, setF] = useState({ email: '', password: '', nombre: '', rol: 'vendedor' }); const [m, setM] = useState('')
  const load = () => sb.from('perfiles').select('*').then(r => setL(r.data || [])); useEffect(() => { load() }, [])
  const crear = async () => {
    const { data } = await sb.auth.getSession()
    const r = await fetch('/api/crear-usuario', { method: 'POST', headers: { Authorization: `Bearer ${data.session?.access_token}`, 'content-type': 'application/json' }, body: JSON.stringify(f) })
    const j = await r.json(); setM(j.error || 'Usuario creado'); if (j.ok) { setF({ ...f, email: '', password: '', nombre: '' }); load() }
  }
  const rol = async (id: string, r: string) => { await sb.from('perfiles').update({ rol: r }).eq('id', id); load() }
  return <div><div className="form"><h3>Nuevo usuario</h3>
    <input placeholder="Nombre" value={f.nombre} onChange={e => setF({ ...f, nombre: e.target.value })} /><input placeholder="Correo" value={f.email} onChange={e => setF({ ...f, email: e.target.value })} />
    <input type="password" placeholder="Contraseña (mín. 6)" value={f.password} onChange={e => setF({ ...f, password: e.target.value })} />
    <select value={f.rol} onChange={e => setF({ ...f, rol: e.target.value })}><option value="vendedor">Vendedor</option><option value="almacen">Almacén</option><option value="admin">Administrador</option></select>
    <div><button className="btn" onClick={crear}>Crear usuario</button> <span>{m}</span></div></div>
    <table><tbody>{l.map(u => <tr key={u.id}><td>{u.nombre}</td><td>{u.email}</td><td><select value={u.rol} onChange={e => rol(u.id, e.target.value)}><option value="vendedor">Vendedor</option><option value="almacen">Almacén</option><option value="admin">Administrador</option></select></td></tr>)}</tbody></table></div>
}

export function Admin() {
  const [s, setS] = useState<any>(undefined); const [rol, setRol] = useState(''); const [tab, setTab] = useState('p')
  useEffect(() => { sb.auth.getSession().then(async ({ data }) => { setS(data.session); if (data.session) { const r = await sb.from('perfiles').select('rol').eq('id', data.session.user.id).single(); setRol(r.data?.rol || '') } }) }, [])
  const salir = () => sb.auth.signOut().then(() => (location.href = '/login'))
  if (s === undefined) return <p className="box">Cargando…</p>
  if (!s) return <Navigate to="/login" />
  if (!rol) return <div className="box"><p>Tu usuario no tiene un rol asignado. Pide al administrador que lo active.</p><button onClick={salir}>Salir</button></div>
  return <div className="adm"><header className="top"><b className="logo">Panel · {rol}</b><span><Link to="/" className="lnk">Ver tienda</Link> <button onClick={salir}>Salir</button></span></header>
    <nav className="chips"><button className={tab === 'p' ? 'on' : ''} onClick={() => setTab('p')}>Productos</button>
      {rol === 'admin' && <><button className={tab === 'a' ? 'on' : ''} onClick={() => setTab('a')}>Tienda</button><button className={tab === 'u' ? 'on' : ''} onClick={() => setTab('u')}>Usuarios</button></>}</nav>
    {tab === 'p' && <Productos puede={rol !== 'vendedor'} />}{tab === 'a' && <Ajustes />}{tab === 'u' && <Usuarios />}</div>
}

