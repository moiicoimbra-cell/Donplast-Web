export type P = {
  id?: string; codigo?: string | null; nombre: string; categoria: string; descripcion: string; medidas: string
  colores: string[]; tallas: string[]; precio: number; precio_docena: number; precio_cuarta: number
  stock: number | null; imagen_url: string; fotos_color: Record<string, string>; activo: boolean; destacado: boolean; orden: number
}
export type A = { nombre: string; whatsapp: string; banner: string; moneda: string; direccion: string; horario: string; facebook: string; instagram: string; anio: string }
export const A0: A = { nombre: 'DONPLAST', whatsapp: '59164543896', banner: 'Vasos, baldes, tuppers, cajas organizadoras, sillas, mesas y más. Arma tu pedido y envíalo por WhatsApp.', moneda: 'Bs', direccion: '', horario: '', facebook: 'https://www.facebook.com/profile.php?id=61583965014280', instagram: 'https://www.instagram.com/donplast/', anio: '2027' }
export const CATEGORIAS: [string, string][] = [
  ['Vasos y tomatodos', '/catalogo/v500.webp'], ['Cumpleaños', '/catalogo/cumple.webp'], ['Tupper', '/catalogo/division.webp'],
  ['Cajas organizadoras', '/catalogo/cajas.webp'], ['Sillas y mesas', '/catalogo/s_con.webp'], ['Extras', '/catalogo/maceta.webp']
]
export const P0: P = { nombre: '', categoria: CATEGORIAS[0][0], descripcion: '', medidas: '', colores: [], tallas: [], precio: 0, precio_docena: 0, precio_cuarta: 0, stock: null, imagen_url: '', fotos_color: {}, activo: true, destacado: false, orden: 1000 }
