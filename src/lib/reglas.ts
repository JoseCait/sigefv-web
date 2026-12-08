import type { Alerta, Config, Estado, EstadoLote, Historial, Inspeccion, Lote, Prioridad, Producto, TipoAlerta } from './tipos'
import { difDias, hoyConOffset } from './fechas'

export const hoyDe = (c: Config) => hoyConOffset(c.offsetDias)
export const diasRestantes = (l: Lote, hoy: string) => difDias(l.vencimiento, hoy)

/** R4, R3 y estados visuales: vencido/bloqueado = rojo, prioritario = naranja, próximo = amarillo, activo = verde, retirado = gris. */
export function estadoLote(l: Lote, hoy: string, c: Config): EstadoLote {
  if (l.retirado) return 'retirado'
  const d = diasRestantes(l, hoy)
  if (d < 0) return 'vencido'
  if (l.bloqueado || l.requiereRevision) return 'bloqueado'
  if (d <= c.prioritario) return 'prioritario'
  if (d <= c.proximo) return 'proximo'
  return 'activo'
}
export const esVendible = (e: EstadoLote) => e === 'activo' || e === 'proximo' || e === 'prioritario'
export const ETIQUETA_ESTADO: Record<EstadoLote, string> = { activo: 'Activo', proximo: 'Próximo a vencer', prioritario: 'Inspección prioritaria', vencido: 'Vencido', bloqueado: 'Bloqueado', retirado: 'Retirado' }
export const COLOR_ESTADO: Record<EstadoLote, string> = { activo: '#16a34a', proximo: '#eab308', prioritario: '#f97316', vencido: '#dc2626', bloqueado: '#9f1239', retirado: '#9ca3af' }

/** FEFO: el lote que vence primero se revisa y se vende primero. */
export const fefo = (a: Lote, b: Lote) => (a.vencimiento < b.vencimiento ? -1 : a.vencimiento > b.vencimiento ? 1 : 0)

export const ETIQUETA_ALERTA: Record<TipoAlerta, string> = { proximo: 'Próximo a vencer', prioritaria: 'Inspección prioritaria', vencido: 'Lote vencido', fecha_ilegible: 'Fecha ilegible' }
const RANGO: Record<TipoAlerta, number> = { fecha_ilegible: 0, proximo: 1, prioritaria: 2, vencido: 3 }
const PRIORIDAD: Record<TipoAlerta, Prioridad> = { proximo: 'media', prioritaria: 'alta', vencido: 'critica', fecha_ilegible: 'alta' }

export const nuevoId = (pref: string, lista: { id: string }[], largo = 3) => {
  const max = lista.reduce((m, x) => Math.max(m, Number(x.id.replace(/\D/g, '')) || 0), 0)
  return `${pref}-${String(max + 1).padStart(largo, '0')}`
}
export const hist = (usuarioId: string, entidad: string, entidadId: string, accion: string, detalle: string): Historial => ({
  id: `H-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`, ts: new Date().toISOString(), usuarioId, entidad, entidadId, accion, detalle,
})

/** Última inspección de un lote y cantidad comprobada disponible para retirar (R9). */
export const ultimaInspeccion = (s: Estado, loteId: string): Inspeccion | undefined =>
  s.inspecciones.filter(i => i.loteId === loteId && i.condicion !== 'pendiente').sort((a, b) => (a.ts < b.ts ? 1 : -1))[0]
export function cantidadComprobada(s: Estado, l: Lote): number {
  const i = ultimaInspeccion(s, l.id)
  if (!i) return 0
  const yaRetirado = s.retiros.filter(r => r.loteId === l.id && r.ts > i.ts).reduce((a, r) => a + r.cantidad, 0)
  return Math.max(0, Math.min(l.cantidad, i.cantidadObservada - yaRetirado))
}
/** R5: lote sin aptitud comprobada o bloqueado no puede recibir aprobación comercial. */
export function motivoSinAprobacionComercial(s: Estado, l: Lote): string | null {
  const e = estadoLote(l, hoyDe(s.config), s.config)
  if (e === 'vencido') return 'El lote está vencido (R4, R12).'
  if (e === 'bloqueado') return 'El lote está bloqueado; el bloqueo prevalece sobre la acción comercial (R12).'
  if (e === 'retirado') return 'El lote ya fue retirado.'
  const i = ultimaInspeccion(s, l.id)
  if (i && i.condicion === 'no_apto') return 'La última inspección lo declaró no apto (R5).'
  return null
}
const responsableDe = (s: Estado, l: Lote) =>
  (s.usuarios.find(u => u.rol === 'encargado' && u.activo && u.sucursalId === l.sucursalId) || s.usuarios.find(u => u.rol === 'encargado' && u.activo) || s.usuarios[0]).id

/**
 * Motor de reglas. Devuelve el mismo objeto si no hay nada que cambiar (evita ciclos de render).
 *  - R4: bloquea lotes vencidos.  - R12: anula acciones comerciales pendientes sobre lotes bloqueados.
 *  - R7: no duplica alertas abiertas.  - R8: deja historial de cada cambio de estado.
 */
export function sincronizar(s: Estado): Estado {
  const hoy = hoyDe(s.config)
  let cambio = false
  const nuevosHist: Historial[] = []
  const lotes = s.lotes.map(l => {
    if (!l.retirado && diasRestantes(l, hoy) < 0 && !l.bloqueado) {
      cambio = true
      nuevosHist.push(hist('sistema', 'Lote', l.id, 'BLOQUEO_AUTOMATICO', `Lote ${l.codigo} bloqueado por vencimiento (R4).`))
      return { ...l, bloqueado: true, motivoBloqueo: 'Vencido: bloqueo automático' }
    }
    return l
  })
  const por = new Map(lotes.map(l => [l.id, l]))
  const acciones = s.acciones.map(a => {
    const l = por.get(a.loteId)
    if (l && (a.estado === 'propuesta' || a.estado === 'aprobada') && (a.tipo === 'promocion' || a.tipo === 'exhibicion') && (l.bloqueado || l.retirado || diasRestantes(l, hoy) < 0)) {
      cambio = true
      nuevosHist.push(hist('sistema', 'Acción', a.id, 'ANULADA_POR_BLOQUEO', `La acción ${a.id} se anuló porque el lote ${l.codigo} está bloqueado (R12).`))
      return { ...a, estado: 'anulada' as const, comentario: 'Anulada automáticamente: el bloqueo prevalece (R12).' }
    }
    return a
  })
  let alertas = s.alertas
  const mutar = (f: (a: Alerta[]) => Alerta[]) => { alertas = f(alertas.slice()); cambio = true }
  for (const l of lotes) {
    const abiertas = alertas.filter(a => a.loteId === l.id && a.estado === 'abierta')
    if (l.retirado || l.cantidad <= 0) {
      abiertas.forEach(a => mutar(arr => arr.map(x => (x.id === a.id ? { ...x, estado: 'atendida', fechaCierre: hoy, nota: 'Cerrada: lote retirado.' } : x))))
      continue
    }
    const d = diasRestantes(l, hoy)
    let tipo: TipoAlerta | null = null
    if (l.requiereRevision) tipo = 'fecha_ilegible'
    else if (d < 0) tipo = 'vencido'
    else if (d <= s.config.prioritario) tipo = 'prioritaria'
    else if (d <= s.config.proximo) tipo = 'proximo'
    if (!tipo) continue
    if (abiertas.some(a => a.tipo === tipo)) continue
    const inferiores = abiertas.filter(a => RANGO[a.tipo] < RANGO[tipo!])
    inferiores.forEach(a => mutar(arr => arr.map(x => (x.id === a.id ? { ...x, estado: 'superada', fechaCierre: hoy, nota: 'Reemplazada por una alerta de mayor nivel.' } : x))))
    const alerta: Alerta = { id: nuevoId('AL', alertas), tipo, loteId: l.id, prioridad: PRIORIDAD[tipo], responsableId: responsableDe(s, l), estado: 'abierta', fecha: hoy }
    mutar(arr => [...arr, alerta])
    nuevosHist.push(hist('sistema', 'Alerta', alerta.id, 'ALERTA_GENERADA', `${ETIQUETA_ALERTA[tipo]} para el lote ${l.codigo}.`))
  }
  if (!cambio) return s
  return { ...s, lotes, acciones, alertas, historial: [...nuevosHist, ...s.historial].slice(0, 600) }
}
export const nombreProducto = (ps: Producto[], id: string) => ps.find(p => p.id === id)?.nombre ?? id
