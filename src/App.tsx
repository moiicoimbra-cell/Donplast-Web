import { useEffect, useState } from 'react'
import { Routes, Route, Link, Navigate, useNavigate } from 'react-router-dom'
import { sb } from './supabase'
type P = { id?: string; nombre: string; categoria: string; descripcion: string; precio: number; stock: number; imagen_url: string; activo: boolean }
type A = { nombre: string; whatsapp: string; banner: string; moneda: string }
const A0: A = { nombre: 'DONPLAST', whatsapp: '', banner: '', moneda: 'Bs' }
const P0: P = { nombre: '', categoria: 'Sillas', descripcion: '', precio: 0, stock: 0, imagen_url: '/sillas/blanca.svg', activo: true }

function Tienda() {
  const [a, setA] = useState<A>(A0); const [ps, setPs] = useState<P[]>([]); const [q, setQ] = useState(''); const [cat, setCat] = useState('Todas'); const [c, setC] = useState<Record<string, number>>({})
  useEffect(() => {
    sb.from('ajustes').select('*').eq('id', 1).single().then(r => r.data && setA(r.data))
    sb.from('productos').select('*').eq('activo', true).order('creado', { ascending: false }).then(r => setPs(r.data || []))
  }, [])
  const cats = ['Todas', ...Array.from(new Set(ps.map(p => p.categoria)))]
  const vis = ps.filter(p => (cat === 'Todas' || p.categoria === cat) && p.nombre.toLowerCase().includes(q.toLowerCase()))
  const items = ps.filter(p => c[p.id!]); const total = items.reduce((s, p) => s + p.precio * c[p.id!], 0)
  const msg = encodeURIComponent(`Hola ${a.nombre}, quiero pedir:\n` + items.map(p => `${c[p.id!]} x ${p.nombre} (${a.moneda} ${p.precio})`).join('\n') + `\nTotal: ${a.moneda} ${total}`)
  const add = (p: P, d: number) => setC(o => ({ ...o, [p.id!]: Math.max(0, Math.min(p.stock, (o[p.id!] || 0) + d)) }))
  return <div>
    <header className="top"><b className="logo">{a.nombre}</b><Link to="/login" className="lnk">Acceso personal</Link></header>
    <section className="hero"><h1>{a.banner || 'Sillas plásticas resistentes'}</h1>
      <input placeholder="Buscar silla…" value={q} onChange={e => setQ(e.target.value)} />
      <div className="chips">{cats.map(x => <button key={x} className={x === cat ? 'on' : ''} onClick={() => setCat(x)}>{x}</button>)}</div></section>
    <main className="grid">{vis.map(p => <article key={p.id} className="card">
      <img src={p.imagen_url} alt={p.nombre} loading="lazy" /><h3>{p.nombre}</h3><p>{p.descripcion}</p>
      <div className="row"><b>{a.moneda} {p.precio}</b><span className={p.stock > 0 ? 'ok' : 'no'}>{p.stock > 0 ? `${p.stock} disponibles` : 'Agotado'}</span></div>
      <div className="row"><button disabled={!c[p.id!]} onClick={() => add(p, -1)}>−</button><b>{c[p.id!] || 0}</b><button disabled={p.stock <= 0} onClick={() => add(p, 1)}>+</button></div>
    </article>)}{!vis.length && <p>No hay sillas que coincidan con tu búsqueda.</p>}</main>
    {items.length > 0 && <div className="bar"><span>{items.reduce((s, p) => s + c[p.id!], 0)} sillas · {a.moneda} {total}</span>
      <a className="btn" href={`https://wa.me/${a.whatsapp.replace(/\D/g, '')}?text=${msg}`} target="_blank">Pedir por WhatsApp</a></div>}
  </div>
}

function Login() {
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
    <input placeholder="Moneda" value={a.moneda} onChange={e => setA({ ...a, moneda: e.target.value })} />
    <div><button className="btn" onClick={save}>Guardar cambios</button> <span>{m}</span></div></div>
}

function Usuarios() {
  const [l, setL] = useState<any[]>([]); const [f, setF] = useState({ email: '', password: '', nombre: '', rol: 'vendedor' }); const [m, setM] = useState('')
  const load = () => sb.from('perfiles').select('*').then(r => setL(r.data || [])); useEffect(() => { load() }, [])
  const crear = async () => {
    const { data } = await sb.auth.getSession()
    const r = await fetch('/.netlify/functions/crear-usuario', { method: 'POST', headers: { Authorization: `Bearer ${data.session?.access_token}`, 'content-type': 'application/json' }, body: JSON.stringify(f) })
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

function Admin() {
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

export default function App() { return <Routes><Route path="/" element={<Tienda />} /><Route path="/login" element={<Login />} /><Route path="/admin" element={<Admin />} /><Route path="*" element={<Navigate to="/" />} /></Routes> }
