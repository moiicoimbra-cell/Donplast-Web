import { useEffect, useState } from 'react'
import { Link, Navigate, useNavigate } from 'react-router-dom'
import { sb } from './supabase'
import { P, A, A0, P0, CATEGORIAS } from './types'
import { COLORES } from './colores'
export function Login() {
  const [e, setE] = useState(''); const [pw, setPw] = useState(''); const [err, setErr] = useState(''); const nav = useNavigate()
  const go = async () => { const r = await sb.auth.signInWithPassword({ email: e, password: pw }); r.error ? setErr('Correo o contraseña incorrectos') : nav('/admin') }
  return <div className="box"><h2>Ingresar</h2><input placeholder="Correo" value={e} onChange={x => setE(x.target.value)} /><input type="password" placeholder="Contraseña" value={pw} onChange={x => setPw(x.target.value)} onKeyDown={x => x.key === 'Enter' && go()} />{err && <p className="no">{err}</p>}<button className="btn rojo" onClick={go}>Entrar</button><Link to="/">Volver a la tienda</Link></div>
}

function Productos({ puede }: { puede: boolean }) {
  const [ps, setPs] = useState<P[]>([]); const [f, setF] = useState<P>(P0); const [m, setM] = useState(''); const [q, setQ] = useState('')
  const [tallas, setTallas] = useState(''); const [subiendo, setSubiendo] = useState(false)
  const load = () => sb.from('productos').select('*').order('orden').order('nombre').then(r => setPs((r.data || []) as P[]))
  useEffect(() => { load() }, [])
  const limpiar = () => { setF(P0); setTallas('') }
  const editar = (p: P) => { setF({ ...P0, ...p, colores: p.colores || [], tallas: p.tallas || [], fotos_color: p.fotos_color || {} }); setTallas((p.tallas || []).join(', ')); setM(''); scrollTo(0, 0) }
  const save = async () => {
    if (!f.nombre.trim() || !f.imagen_url) return setM('Falta el nombre o la foto')
    const datos = { ...f, tallas: tallas.split(',').map(x => x.trim()).filter(Boolean) }
    const r = await sb.from('productos').upsert(datos)
    setM(r.error ? 'Error: ' + r.error.message : 'Producto guardado'); if (!r.error) { limpiar(); load() }
  }
  const del = async (id: string) => { if (confirm('¿Eliminar este producto?')) { const r = await sb.from('productos').delete().eq('id', id); if (r.error) setM(r.error.message); load() } }
  const subir = async (file: File | undefined, color?: string) => {
    if (!file) return
    setSubiendo(true); setM('Subiendo foto…')
    const nombre = `${Date.now()}-${Math.random().toString(36).slice(2, 8)}.${file.name.split('.').pop()?.toLowerCase() || 'jpg'}`
    const r = await sb.storage.from('productos').upload(nombre, file)
    setSubiendo(false)
    if (r.error) return setM('No se pudo subir: ' + r.error.message)
    const url = sb.storage.from('productos').getPublicUrl(nombre).data.publicUrl
    setF(v => color ? { ...v, fotos_color: { ...v.fotos_color, [color]: url } } : { ...v, imagen_url: url })
    setM('Foto subida. Falta guardar el producto.')
  }
  const texto = (k: 'nombre' | 'categoria' | 'descripcion' | 'medidas') => (e: any) => setF({ ...f, [k]: e.target.value })
  const numero = (k: 'precio' | 'precio_docena' | 'precio_cuarta' | 'orden') => (e: any) => setF({ ...f, [k]: Number(e.target.value) })
  const alternar = (c: string) => setF({ ...f, colores: f.colores.includes(c) ? f.colores.filter(x => x !== c) : [...f.colores, c] })
  const vis = ps.filter(p => (p.nombre + p.categoria).toLowerCase().includes(q.toLowerCase()))
  return <div>
    {puede && <div className="form"><h3>{f.id ? 'Editar producto' : 'Nuevo producto'}</h3>
      <label>Nombre<input value={f.nombre} onChange={texto('nombre')} /></label>
      <label>Categoría<input list="cats" value={f.categoria} onChange={texto('categoria')} /></label>
      <datalist id="cats">{CATEGORIAS.map(c => <option key={c[0]} value={c[0]} />)}</datalist>
      <label>Descripción<textarea value={f.descripcion} onChange={texto('descripcion')} /></label>
      <label>Medidas<input value={f.medidas} onChange={texto('medidas')} /></label>
      <div className="tres">
        <label>Precio unidad (0 = consultar)<input type="number" min="0" value={f.precio} onChange={numero('precio')} /></label>
        <label>Precio docena<input type="number" min="0" value={f.precio_docena} onChange={numero('precio_docena')} /></label>
        <label>Precio cuarta (3 u.)<input type="number" min="0" value={f.precio_cuarta} onChange={numero('precio_cuarta')} /></label>
      </div>
      <div className="tres">
        <label>Stock (vacío = sin control)<input type="number" min="0" value={f.stock ?? ''} onChange={e => setF({ ...f, stock: e.target.value === '' ? null : Number(e.target.value) })} /></label>
        <label>Tamaños (separados por coma)<input value={tallas} onChange={e => setTallas(e.target.value)} /></label>
        <label>Orden (menor sale primero)<input type="number" value={f.orden} onChange={numero('orden')} /></label>
      </div>
      <b>Colores disponibles</b>
      <div className="paleta">{Object.entries(COLORES).map(([n, hex]) => <button key={n} type="button" className={f.colores.includes(n) ? 'on' : ''} onClick={() => alternar(n)}><i style={{ background: hex }} />{n}</button>)}</div>
      <label>Foto principal<input type="file" accept="image/*" disabled={subiendo} onChange={e => subir(e.target.files?.[0])} /></label>
      {f.imagen_url && <img className="previa" src={f.imagen_url} alt="Foto actual" />}
      {f.colores.length > 0 && <details><summary>Foto por color (opcional)</summary>{f.colores.map(c => <label key={c} className="fotocolor"><span>{c}</span>{f.fotos_color[c] && <img src={f.fotos_color[c]} alt={c} />}<input type="file" accept="image/*" disabled={subiendo} onChange={e => subir(e.target.files?.[0], c)} /></label>)}</details>}
      <label className="check"><input type="checkbox" checked={f.destacado} onChange={e => setF({ ...f, destacado: e.target.checked })} /> Producto destacado en el inicio</label>
      <label className="check"><input type="checkbox" checked={f.activo} onChange={e => setF({ ...f, activo: e.target.checked })} /> Visible en la tienda</label>
      <div><button className="btn rojo" disabled={subiendo} onClick={save}>Guardar producto</button> {f.id && <button onClick={limpiar}>Cancelar</button>} <span>{m}</span></div></div>}
    <div className="filtro"><input placeholder="Buscar en el inventario" value={q} onChange={e => setQ(e.target.value)} /></div>
    <div className="tabla"><table><thead><tr><th></th><th>Producto</th><th>Precio</th><th>Stock</th><th></th></tr></thead><tbody>
      {vis.map(p => <tr key={p.id}><td><img src={p.imagen_url} width="48" height="48" alt="" /></td><td>{p.nombre}<small>{p.categoria}{!p.activo && ' (oculto)'}</small></td><td>{Number(p.precio) > 0 ? p.precio : 'Consultar'}</td><td>{p.stock ?? 'Sin control'}</td>
        <td>{puede && <><button onClick={() => editar(p)}>Editar</button> <button onClick={() => del(p.id!)}>Eliminar</button></>}</td></tr>)}</tbody></table></div></div>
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
    <input placeholder="Enlace de Facebook" value={a.facebook || ''} onChange={e => setA({ ...a, facebook: e.target.value })} /><input placeholder="Enlace de Instagram" value={a.instagram || ''} onChange={e => setA({ ...a, instagram: e.target.value })} />
    <input placeholder="Año del catálogo" value={a.anio || ''} onChange={e => setA({ ...a, anio: e.target.value })} />
    <div><button className="btn rojo" onClick={save}>Guardar cambios</button> <span>{m}</span></div></div>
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
    <div><button className="btn rojo" onClick={crear}>Crear usuario</button> <span>{m}</span></div></div>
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

