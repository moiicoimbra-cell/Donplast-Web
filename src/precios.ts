import { P } from './types'
export const fmt = (n: number) => n.toLocaleString('es-BO', { maximumFractionDigits: 2 })
// Total de una línea: primero docenas, luego cuartas (3 u.) y el resto por unidad. null = a consultar
export function subtotal(p: P, n: number): number | null {
  const u = Number(p.precio), doc = Number(p.precio_docena), cua = Number(p.precio_cuarta)
  if (!(u > 0)) return null
  let t = 0, r = n
  if (doc > 0) { t += Math.floor(r / 12) * doc; r %= 12 }
  if (cua > 0) { t += Math.floor(r / 3) * cua; r %= 3 }
  return t + r * u
}
