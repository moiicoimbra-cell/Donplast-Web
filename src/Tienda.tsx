import { useEffect, useState } from 'react'
import { Routes, Route, Link, NavLink, Navigate, useLocation, useNavigate, useParams, useSearchParams } from 'react-router-dom'
import { sb } from './supabase'
import { P, A, A0, CATEGORIAS } from './types'
import { COLORES } from './colores'
import { fmt, subtotal } from './precios'

type Linea = { id: string; color: string; talla: string; n: number }
type Agregar = (p: P, color: string, talla: string, n: number) => void
const LOGO = '/catalogo/logo.webp'
const rutaCat = (c: string) => '/catalogo/' + encodeURIComponent(c)
const waNum = (a: A) => a.whatsapp.replace(/\D/g, '')
const precio = (a: A, p: P) => Number(p.precio) > 0 ? `${a.moneda} ${fmt(Number(p.precio))} c/u` : 'Consultar precio'
const leer = (): Linea[] => { try { const v = JSON.parse(localStorage.getItem('dp-pedido') || '[]'); return Array.isArray(v) ? v : [] } catch { return [] } }

function Tarjeta({ a, p, add }: { a: A; p: P; add: Agregar }) {
  const agotado = p.stock === 0
  return <article className="card">
    <Link to={'/producto/' + p.id} className="card-top">
      <h3>{p.nombre}</h3>
      <img src={p.imagen_url} alt={p.nombre} loading="lazy" />
    </Link>
    <div className="card-info">
      <div className="dots">{(p.colores || []).slice(0, 12).map(c => <i key={c} title={c} style={{ background: COLORES[c] || '#bbb' }} />)}</div>
      <b>{precio(a, p)}</b>
      <button className="btn negro" disabled={agotado} onClick={() => add(p, p.colores?.[0] || '', p.tallas?.[0] || '', 1)}>{agotado ? 'Agotado' : 'Agregar'}</button>
    </div>
  </article>
}

function Redes({ a }: { a: A }) {
  return <>
    {waNum(a) && <a className="btn borde" href={`https://wa.me/${waNum(a)}`} target="_blank" rel="noreferrer">WhatsApp {waNum(a).replace(/^591/, '')}</a>}
    {a.facebook && <a className="btn borde" href={a.facebook} target="_blank" rel="noreferrer">
      <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M14 9V7c0-1 .5-1.5 1.6-1.5H17V2.2c-.7-.1-1.6-.2-2.5-.2C11.9 2 10 3.6 10 6.5V9H7v3.6h3V22h4v-9.4h3l.5-3.6z" /></svg>Facebook</a>}
    {a.instagram && <a className="btn borde" href={a.instagram} target="_blank" rel="noreferrer">
      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true"><rect x="3" y="3" width="18" height="18" rx="5" /><circle cx="12" cy="12" r="4" /><circle cx="17.5" cy="6.5" r=".8" /></svg>Instagram</a>}
  </>
}

function Inicio({ a, ps, cats, add }: { a: A; ps: P[]; cats: string[]; add: Agregar }) {
  const destacados = ps.filter(p => p.destacado).slice(0, 10)
  const mundial = ps.filter(p => p.codigo === 'mund' || p.codigo === 'copa')
  return <>
    <section className="hero"><div className="ancho hero-in">
      <div className="hero-txt">
        <h1>Catálogo<img src={LOGO} alt="DONPLAST" /></h1>
        <div className="anio">{a.anio}</div>
        <p>{a.banner}</p>
        <div className="acciones"><Link className="btn blanco" to="/catalogo">Ver productos</Link><Redes a={a} /></div>
      </div>
      <div className="hero-fotos">
        <img src="/catalogo/alfa_roja.webp" alt="Silla Alfa roja" /><img src="/catalogo/cumple.webp" alt="Balde y vaso amarillos" /><img className="fino" src="/catalogo/v1l.webp" alt="Vaso de 1 litro" />
      </div>
    </div></section>
    <section className="ancho bloque"><h2>Categorías</h2>
      <div className="cats">{cats.map(c => {
        const lista = ps.filter(p => p.categoria === c)
        return <Link key={c} to={rutaCat(c)} className="cat"><span>{c}</span><img src={CATEGORIAS.find(x => x[0] === c)?.[1] || lista[0]?.imagen_url} alt="" /><small>{lista.length} productos</small></Link>
      })}</div>
    </section>
    {mundial.length > 0 && <section className="ancho bloque"><div className="mundial">
      <div className="mundial-txt"><h2>Edición mundialera</h2>
        {mundial.map(p => <p key={p.id}><b>{p.nombre}:</b> {a.moneda} {fmt(Number(p.precio))}{Number(p.precio_docena) > 0 && `, docena ${a.moneda} ${fmt(Number(p.precio_docena))}`}</p>)}
        <Link className="btn blanco" to={rutaCat('Vasos y tomatodos')}>Ver vasos</Link></div>
      <div className="mundial-fotos"><img src="/catalogo/mund1.webp" alt="Vaso mundialero" /><img src="/catalogo/mund2.webp" alt="Vaso mundialero 26" /><img src="/catalogo/copa.webp" alt="Tomatodo copa" /></div>
    </div></section>}
    {destacados.length > 0 && <section className="ancho bloque"><h2>Destacados</h2><div className="grid">{destacados.map(p => <Tarjeta key={p.id} a={a} p={p} add={add} />)}</div></section>}
  </>
}

function Catalogo({ a, ps, add }: { a: A; ps: P[]; add: Agregar }) {
  const { cat } = useParams(); const [sp] = useSearchParams()
  const q = (sp.get('q') || '').trim().toLowerCase()
  const lista = ps.filter(p => q ? `${p.nombre} ${p.descripcion} ${p.categoria}`.toLowerCase().includes(q) : !cat || p.categoria === cat)
  return <>
    <section className="titulo"><h1>{q ? 'Resultados' : cat || 'Todos los productos'}</h1><p>{lista.length} productos</p></section>
    <main className="ancho bloque">
      <div className="grid">{lista.map(p => <Tarjeta key={p.id} a={a} p={p} add={add} />)}</div>
      {!lista.length && <p className="vacio">No encontramos ese producto. Prueba con otra palabra o escríbenos por WhatsApp.</p>}
    </main>
  </>
}

function Ficha({ a, ps, add }: { a: A; ps: P[]; add: Agregar }) {
  const { id } = useParams(); const nav = useNavigate()
  const [color, setColor] = useState(''); const [talla, setTalla] = useState(''); const [n, setN] = useState(1)
  useEffect(() => { setColor(''); setTalla(''); setN(1) }, [id])
  const p = ps.find(x => x.id === id)
  if (!p) return <main className="ancho bloque"><p className="vacio">Este producto ya no está disponible. <Link to="/catalogo">Ver el catálogo</Link></p></main>
  const col = p.colores?.includes(color) ? color : p.colores?.[0] || ''
  const tal = p.tallas?.includes(talla) ? talla : p.tallas?.[0] || ''
  const max = p.stock ?? 9999
  const t = subtotal(p, n)
  return <main className="ancho bloque ficha-wrap">
    <Link to={rutaCat(p.categoria)} className="volver">Volver a {p.categoria}</Link>
    <div className="ficha">
      <div className="ficha-foto"><img src={p.fotos_color?.[col] || p.imagen_url} alt={p.nombre} /><img className="marca" src="/catalogo/logon.webp" alt="DONPLAST" /></div>
      <div className="ficha-info">
        <h1>{p.nombre}</h1><p>{p.descripcion}</p>
        {p.medidas && <div><b>Dimensiones</b><div>{p.medidas}</div></div>}
        {p.colores?.length > 0 && <div><b>Color: {col}</b><div className="muestras">{p.colores.map(c => <button key={c} aria-label={c} title={c} className={c === col ? 'on' : ''} style={{ background: COLORES[c] || '#bbb' }} onClick={() => setColor(c)} />)}</div></div>}
        {p.tallas?.length > 0 && <div><b>Tamaño</b><div className="tallas">{p.tallas.map(x => <button key={x} className={x === tal ? 'on' : ''} onClick={() => setTalla(x)}>{x}</button>)}</div></div>}
        <div className="compra">
          <div className="grande">{precio(a, p)}</div>
          {Number(p.precio_docena) > 0 && <div>Docena: {a.moneda} {fmt(Number(p.precio_docena))}</div>}
          {Number(p.precio_cuarta) > 0 && <div>Cuarta (3 unidades): {a.moneda} {fmt(Number(p.precio_cuarta))}</div>}
          {t === null ? <small>Te pasamos el precio por WhatsApp al recibir tu pedido.</small> : n > 1 && <small>{n} unidades: {a.moneda} {fmt(t)}</small>}
          {p.stock === 0 ? <b>Agotado</b> : <>
            <div className="cant"><button aria-label="Restar uno" onClick={() => setN(Math.max(1, n - 1))}>−</button><span>{n}</span><button aria-label="Sumar uno" onClick={() => setN(Math.min(max, n + 1))}>+</button>
              <button className="docena" onClick={() => setN(Math.min(max, 12))}>Pedir docena</button></div>
            <button className="btn rojo" onClick={() => { add(p, col, tal, n); nav('/pedido') }}>Agregar al pedido</button></>}
        </div>
      </div>
    </div>
  </main>
}

function Pedido({ a, ps, cart, setCart }: { a: A; ps: P[]; cart: Linea[]; setCart: (c: Linea[]) => void }) {
  const [nombre, setNombre] = useState('')
  const lineas = cart.map((l, i) => ({ l, i, p: ps.find(p => p.id === l.id)! })).filter(x => x.p)
  const total = lineas.reduce((s, x) => s + (subtotal(x.p, x.l.n) || 0), 0)
  const consultar = lineas.filter(x => subtotal(x.p, x.l.n) === null).length
  const opciones = (l: Linea) => [l.color && 'Color ' + l.color, l.talla && 'Tamaño ' + l.talla].filter(Boolean).join(', ')
  const sub = (p: P, n: number) => { const t = subtotal(p, n); return t === null ? 'A consultar' : `${a.moneda} ${fmt(t)}` }
  const cambiar = (i: number, d: number) => setCart(cart.map((l, j) => j === i ? { ...l, n: l.n + d } : l).filter(l => l.n > 0))
  const mensaje = `Hola ${a.nombre}, soy ${nombre || 'un cliente'} y quiero pedir:\n` +
    lineas.map(({ l, p }) => `- ${l.n} x ${p.nombre}${opciones(l) ? ` (${opciones(l)})` : ''}: ${sub(p, l.n)}`).join('\n') +
    `\nTotal con precio: ${a.moneda} ${fmt(total)}`
  return <main className="ancho bloque pedido"><h2>Mi pedido</h2>
    {!lineas.length ? <div className="compra"><span>Tu pedido está vacío.</span><Link className="btn negro" to="/catalogo">Ver productos</Link></div> : <>
      {lineas.map(({ l, i, p }) => <div className="linea" key={l.id + l.color + l.talla}>
        <img src={p.fotos_color?.[l.color] || p.imagen_url} alt="" />
        <div className="linea-nom"><h3>{p.nombre}</h3><small>{opciones(l)}</small></div>
        <div className="cant"><button aria-label="Restar uno" onClick={() => cambiar(i, -1)}>−</button><span>{l.n}</span><button aria-label="Sumar uno" disabled={p.stock !== null && l.n >= p.stock} onClick={() => cambiar(i, 1)}>+</button></div>
        <b className="linea-sub">{sub(p, l.n)}</b>
      </div>)}
      <div className="resumen">
        <div className="total"><span>Total con precio</span><span>{a.moneda} {fmt(total)}</span></div>
        <small>{consultar ? `Hay ${consultar} producto(s) a consultar. Te confirmamos su precio por WhatsApp.` : 'Confirmamos disponibilidad, entrega y pago por WhatsApp.'}</small>
        <label>Tu nombre<input value={nombre} onChange={e => setNombre(e.target.value)} /></label>
        <a className="btn rojo" href={`https://wa.me/${waNum(a)}?text=${encodeURIComponent(mensaje)}`} target="_blank" rel="noreferrer">Enviar pedido por WhatsApp</a>
        <button className="vaciar" onClick={() => setCart([])}>Vaciar pedido</button>
      </div></>}
  </main>
}

export default function Tienda() {
  const [a, setA] = useState<A>(A0); const [ps, setPs] = useState<P[]>([]); const [estado, setEstado] = useState<'cargando' | 'ok' | 'error'>('cargando')
  const [cart, setCart] = useState<Linea[]>(leer)
  const nav = useNavigate(); const { pathname } = useLocation(); const [sp] = useSearchParams()

  useEffect(() => {
    sb.from('ajustes').select('*').eq('id', 1).single().then(r => r.data && setA({ ...A0, ...r.data }))
    sb.from('productos').select('*').eq('activo', true).order('orden').order('nombre').then(r => {
      if (r.error) { console.error(r.error); setEstado('error') } else { setPs((r.data || []) as P[]); setEstado('ok') }
    })
  }, [])
  useEffect(() => { try { localStorage.setItem('dp-pedido', JSON.stringify(cart)) } catch { /* sin almacenamiento */ } }, [cart])
  useEffect(() => { window.scrollTo(0, 0) }, [pathname])

  const cats = [...CATEGORIAS.map(c => c[0]), ...ps.map(p => p.categoria)].filter((c, i, l) => l.indexOf(c) === i && ps.some(p => p.categoria === c))
  const add: Agregar = (p, color, talla, n) => setCart(old => {
    const max = p.stock ?? 9999
    const igual = (l: Linea) => l.id === p.id && l.color === color && l.talla === talla
    return old.some(igual) ? old.map(l => igual(l) ? { ...l, n: Math.min(max, l.n + n) } : l) : [...old, { id: p.id!, color, talla, n: Math.min(max, n) }]
  })
  const unidades = cart.filter(l => ps.some(p => p.id === l.id)).reduce((s, l) => s + l.n, 0)
  const buscar = (v: string) => nav(v ? '/catalogo?q=' + encodeURIComponent(v) : '/catalogo', { replace: pathname === '/catalogo' })

  return <div className="tienda">
    <header className="cabecera"><div className="ancho cab-in">
      <Link to="/" className="logo"><img src={LOGO} alt={a.nombre} /></Link>
      <input className="buscar" aria-label="Buscar productos" placeholder="Buscar vasos, cajas, sillas…" value={sp.get('q') || ''} onChange={e => buscar(e.target.value)} />
      <a href="#contacto" className="cab-link">Contacto</a>
      <Link to="/pedido" className="btn negro mi">Mi pedido <i>{unidades}</i></Link>
    </div></header>
    <nav className="menu" aria-label="Categorías"><div className="ancho">
      <NavLink to="/catalogo" end>Todo</NavLink>{cats.map(c => <NavLink key={c} to={rutaCat(c)}>{c}</NavLink>)}
    </div></nav>

    {estado === 'cargando' ? <p className="vacio">Cargando catálogo…</p>
      : estado === 'error' ? <p className="vacio">El catálogo no está disponible en este momento. Intenta de nuevo en unos minutos.</p>
        : <Routes>
          <Route path="/" element={<Inicio a={a} ps={ps} cats={cats} add={add} />} />
          <Route path="/catalogo" element={<Catalogo a={a} ps={ps} add={add} />} />
          <Route path="/catalogo/:cat" element={<Catalogo a={a} ps={ps} add={add} />} />
          <Route path="/producto/:id" element={<Ficha a={a} ps={ps} add={add} />} />
          <Route path="/pedido" element={<Pedido a={a} ps={ps} cart={cart} setCart={setCart} />} />
          <Route path="*" element={<Navigate to="/" />} />
        </Routes>}

    <footer className="contacto" id="contacto">
      <h2>Contáctanos</h2>
      <div className="acciones"><Redes a={a} /></div>
      {a.direccion && <p>{a.direccion}</p>}{a.horario && <p>{a.horario}</p>}
      <img src={LOGO} alt={a.nombre} />
      <Link to="/login">Acceso personal</Link>
    </footer>
  </div>
}
