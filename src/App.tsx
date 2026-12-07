import { useEffect, useMemo, useState } from 'react'
import { Routes, Route, Link, Navigate } from 'react-router-dom'
import { sb } from './supabase'
import { Login, Admin } from './Admin'
import { P, A, A0 } from './types'

const pu = (p: P, n: number) => (p.precio_mayor > 0 && n >= p.min_mayor ? p.precio_mayor : p.precio)
const fmt = (n: number) => n.toLocaleString('es-BO', { maximumFractionDigits: 2 })

function Tienda() {
  const [a, setA] = useState<A>(A0); const [ps, setPs] = useState<P[]>([]); const [ld, setLd] = useState(true); const [err, setErr] = useState(false)
  const [q, setQ] = useState(''); const [cat, setCat] = useState('Todas'); const [c, setC] = useState<Record<string, number>>({})
  const [open, setOpen] = useState(false); const [sel, setSel] = useState<P | null>(null); const [nom, setNom] = useState('')
  useEffect(() => {
    sb.from('ajustes').select('*').eq('id', 1).single().then(r => r.data && setA({ ...A0, ...r.data }))
    sb.from('productos').select('*').eq('activo', true).order('destacado', { ascending: false }).order('creado', { ascending: false })
      .then(r => { if (r.error) { console.error(r.error); setErr(true) } else setPs(r.data || []); setLd(false) })
  }, [])
  const cats = useMemo(() => ['Todas', ...Array.from(new Set(ps.map(p => p.categoria)))], [ps])
  const vis = ps.filter(p => (cat === 'Todas' || p.categoria === cat) && (p.nombre + p.descripcion).toLowerCase().includes(q.toLowerCase()))
  const items = ps.filter(p => c[p.id!] > 0); const n = items.reduce((s, p) => s + c[p.id!], 0)
  const total = items.reduce((s, p) => s + pu(p, c[p.id!]) * c[p.id!], 0)
  const add = (p: P, d: number) => setC(o => ({ ...o, [p.id!]: Math.max(0, Math.min(p.stock, (o[p.id!] || 0) + d)) }))
  const wa = (t: string) => `https://wa.me/${a.whatsapp.replace(/\D/g, '')}?text=${encodeURIComponent(t)}`
  const pedido = `Hola ${a.nombre}, soy ${nom || 'un cliente'} y quiero pedir:\n` + items.map(p => `- ${c[p.id!]} x ${p.nombre} (${a.moneda} ${fmt(pu(p, c[p.id!]))} c/u)`).join('\n') + `\nTotal: ${a.moneda} ${fmt(total)}`
  const tier = (p: P) => p.precio_mayor > 0 ? <small className="may">Por mayor {a.moneda} {fmt(p.precio_mayor)} desde {p.min_mayor} u.</small> : <small className="may">&nbsp;</small>
  return <div>
    <header className="hd"><a href="#" className="brand">DON<span>PLAST</span></a>
      <input className="sr" placeholder="Buscar sillas, mesas, baldes…" value={q} onChange={e => setQ(e.target.value)} />
      <button className="cartb" onClick={() => setOpen(true)}>Mi pedido{n > 0 && <i>{n}</i>}</button></header>
    <section className="hero"><div className="hin"><h1>Plásticos resistentes para tu hogar y tu negocio</h1><p>{a.banner}</p>
      <div className="acts"><a className="btn y" href="#catalogo">Ver catálogo</a><a className="btn gh" href={wa(`Hola ${a.nombre}, quiero una cotización por mayor.`)} target="_blank">Cotizar por WhatsApp</a></div></div>
      <div className="mos">{['blanca', 'negra', 'roja', 'azul'].map(x => <img key={x} src={`/sillas/${x}.svg`} alt={`Silla ${x}`} />)}</div></section>
    <section className="trust">{['Precios por mayor', 'Stock actualizado', 'Pedido directo por WhatsApp', a.horario || 'Atención personalizada'].map(t => <span key={t}>{t}</span>)}</section>
    <main id="catalogo" className="wrap"><div className="chips">{cats.map(x => <button key={x} className={x === cat ? 'on' : ''} onClick={() => setCat(x)}>{x}{x !== 'Todas' && <em> {ps.filter(p => p.categoria === x).length}</em>}</button>)}</div>
      {err && <p className="msg">El catálogo no está disponible en este momento. Intenta de nuevo en unos minutos.</p>}
      <div className="grid">{ld ? [1, 2, 3, 4, 5, 6].map(i => <div key={i} className="card sk" />) : vis.map(p => <article key={p.id} className="card">
        <div className="ph" onClick={() => setSel(p)}><img src={p.imagen_url} alt={p.nombre} loading="lazy" />
          {p.stock <= 0 ? <b className="tag no">Agotado</b> : p.destacado ? <b className="tag">Destacado</b> : p.stock <= 10 ? <b className="tag lo">Últimas unidades</b> : null}</div>
        <div className="inf"><span className="cat">{p.categoria}</span><h3 onClick={() => setSel(p)}>{p.nombre}</h3>
          <div className="pr"><b>{a.moneda} {fmt(p.precio)}</b></div>{tier(p)}
          <button className="btn full" disabled={p.stock <= 0} onClick={() => { add(p, 1); setOpen(true) }}>{p.stock > 0 ? 'Agregar al pedido' : 'Sin stock'}</button></div></article>)}</div>
      {!ld && !err && !vis.length && <p className="msg">No encontramos productos con esa búsqueda. Prueba con otra palabra o elige otra categoría.</p>}</main>
    <footer className="ft"><div><b className="brand">DON<span>PLAST</span></b><p>{a.banner}</p></div>
      <div><b>Contacto</b><p>{a.direccion}</p><p>{a.horario}</p>{a.whatsapp && <a href={wa(`Hola ${a.nombre}`)} target="_blank">WhatsApp {a.whatsapp}</a>}</div>
      <div><Link to="/login">Acceso personal</Link></div></footer>
    {sel && <div className="ov" onClick={() => setSel(null)}><div className="mod" onClick={e => e.stopPropagation()}>
      <img src={sel.imagen_url} alt={sel.nombre} /><div className="inf"><span className="cat">{sel.categoria}</span><h2>{sel.nombre}</h2><p>{sel.descripcion}</p>
        <div className="pr"><b>{a.moneda} {fmt(sel.precio)}</b></div>{tier(sel)}<p className={sel.stock > 0 ? 'ok' : 'no'}>{sel.stock > 0 ? `${sel.stock} unidades disponibles` : 'Agotado'}</p>
        <button className="btn full" disabled={sel.stock <= 0} onClick={() => { add(sel, 1); setSel(null); setOpen(true) }}>Agregar al pedido</button>
        <button className="x" onClick={() => setSel(null)}>Cerrar</button></div></div></div>}
    {open && <div className="ov" onClick={() => setOpen(false)}><aside className="drw" onClick={e => e.stopPropagation()}>
      <div className="dh"><h2>Mi pedido</h2><button onClick={() => setOpen(false)}>Cerrar</button></div>
      {!items.length ? <p className="msg">Aún no agregaste productos. Elige del catálogo y aparecerán aquí.</p> : <>
        {items.map(p => <div key={p.id} className="li"><img src={p.imagen_url} /><div><b>{p.nombre}</b><small>{a.moneda} {fmt(pu(p, c[p.id!]))} c/u{pu(p, c[p.id!]) < p.precio ? ' · precio por mayor' : ''}</small>
          <div className="qt"><button onClick={() => add(p, -1)}>−</button><span>{c[p.id!]}</span><button disabled={c[p.id!] >= p.stock} onClick={() => add(p, 1)}>+</button></div></div><b>{a.moneda} {fmt(pu(p, c[p.id!]) * c[p.id!])}</b></div>)}
        <div className="dt"><input placeholder="Tu nombre" value={nom} onChange={e => setNom(e.target.value)} /><div className="tot"><span>Total</span><b>{a.moneda} {fmt(total)}</b></div>
          <a className="btn y full" href={wa(pedido)} target="_blank">Enviar pedido por WhatsApp</a><small>Confirmaremos disponibilidad, entrega y forma de pago por WhatsApp.</small></div></>}</aside></div>}
  </div>
}
export default function App() { return <Routes><Route path="/" element={<Tienda />} /><Route path="/login" element={<Login />} /><Route path="/admin" element={<Admin />} /><Route path="*" element={<Navigate to="/" />} /></Routes> }
