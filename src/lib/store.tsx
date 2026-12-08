import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from 'react'
import type { Accion, Condicion, Estado, Inspeccion, Lote, MotivoRetiro, Producto, Resultado, Retiro, TipoAccion, Usuario } from './tipos'
import { hoyReal, sumarDias } from './fechas'
import { cantidadComprobada, hist, hoyDe, motivoSinAprobacionComercial, nuevoId, sincronizar, estadoLote } from './reglas'
import { PRODUCTOS_INICIALES } from '../data/productos'
import { crearLotesIniciales } from '../data/lotes'
import { crearInspeccionesIniciales, crearRetirosIniciales } from '../data/inspecciones'
import { crearAccionesIniciales } from '../data/acciones'
import { ALERTAS_INICIALES } from '../data/alertas'
import { USUARIOS_INICIALES } from '../data/usuarios'

const CLAVE = 'sigefv-demo-v2'
const VERSION = 2

export function estadoInicial(): Estado {
  const hoy = hoyReal()
  const base: Estado = {
    version: VERSION, productos: PRODUCTOS_INICIALES, lotes: crearLotesIniciales(hoy), alertas: ALERTAS_INICIALES,
    inspecciones: crearInspeccionesIniciales(hoy), retiros: crearRetirosIniciales(hoy), usuarios: USUARIOS_INICIALES,
    acciones: crearAccionesIniciales(hoy), historial: [{ ...hist('sistema', 'Sistema', 'INI', 'DATOS_DEMO', 'Datos de demostración cargados.'), ts: new Date().toISOString() }],
    config: { proximo: 30, prioritario: 7, offsetDias: 0 },
  }
  return sincronizar(base)
}
function cargar(): Estado {
  try {
    const raw = localStorage.getItem(CLAVE)
    if (raw) { const s = JSON.parse(raw) as Estado; if (s.version === VERSION) return sincronizar(s) }
  } catch { /* sin almacenamiento disponible */ }
  return estadoInicial()
}

interface Api {
  estado: Estado
  hoy: string
  restaurar: () => void
  guardarProducto: (p: Omit<Producto, 'id'> & { id?: string }, por: string) => Resultado
  eliminarProducto: (id: string, por: string) => Resultado
  guardarLote: (l: Partial<Lote> & { productoId: string; codigo: string; recepcion: string; vencimiento: string; cantidad: number; ubicacion: string; sucursalId: string; fechaIlegible?: boolean }, por: string) => Resultado
  revisarFecha: (loteId: string, nuevaFecha: string, por: string) => Resultado
  cambiarBloqueo: (loteId: string, bloquear: boolean, motivo: string, por: string) => Resultado
  registrarInspeccion: (i: { loteId: string; condicion: Condicion; cantidadObservada: number; observaciones: string; evidencia: string; fechaVerificada?: boolean }, por: string) => Resultado
  proponerAccion: (a: { tipo: TipoAccion; loteId: string; descripcion: string; descuentoPct?: number }, por: string) => Resultado
  resolverAccion: (id: string, aprobar: boolean, comentario: string, por: string) => Resultado
  ejecutarAccion: (id: string, por: string) => Resultado
  registrarRetiro: (r: { loteId: string; cantidad: number; motivo: MotivoRetiro; evidencia: string; observaciones: string }, por: string) => Resultado
  atenderAlerta: (id: string, nota: string, por: string) => Resultado
  reasignarAlerta: (id: string, responsableId: string, por: string) => Resultado
  guardarUsuario: (u: Omit<Usuario, 'id'> & { id?: string }, por: string) => Resultado
  guardarUmbrales: (proximo: number, prioritario: number, por: string) => Resultado
  fijarOffset: (dias: number, por: string) => Resultado
}
const Ctx = createContext<Api | null>(null)
const err = (error: string): Resultado => ({ ok: false, error })

export function StoreProvider({ children }: { children: ReactNode }) {
  const [estado, setEstado] = useState<Estado>(cargar)
  const ref = useRef(estado)
  useEffect(() => { ref.current = estado; try { localStorage.setItem(CLAVE, JSON.stringify(estado)) } catch { /* ignorar */ } }, [estado])

  const aplicar = useCallback((f: (s: Estado) => { s?: Estado; r: Resultado }): Resultado => {
    const { s, r } = f(ref.current)
    if (s) { const n = sincronizar(s); ref.current = n; setEstado(n) }
    return r
  }, [])

  const api = useMemo<Api>(() => ({
    estado, hoy: hoyDe(estado.config),
    restaurar: () => { const n = estadoInicial(); ref.current = n; setEstado(n) },

    guardarProducto: (p, por) => aplicar(s => {
      if (!p.codigo.trim() || !p.nombre.trim()) return { r: err('El código y el nombre son obligatorios.') }
      if (s.productos.some(x => x.codigo === p.codigo.trim() && x.id !== p.id)) return { r: err('Ya existe un producto con ese código.') }
      const nuevo: Producto = { ...(p as Producto), id: p.id ?? nuevoId('P', s.productos), codigo: p.codigo.trim(), nombre: p.nombre.trim() }
      const productos = p.id ? s.productos.map(x => (x.id === p.id ? nuevo : x)) : [...s.productos, nuevo]
      return { s: { ...s, productos, historial: [hist(por, 'Producto', nuevo.id, p.id ? 'PRODUCTO_EDITADO' : 'PRODUCTO_CREADO', nuevo.nombre), ...s.historial] }, r: { ok: true, mensaje: p.id ? 'Producto actualizado.' : 'Producto registrado.' } }
    }),
    eliminarProducto: (id, por) => aplicar(s => {
      if (s.lotes.some(l => l.productoId === id)) return { r: err('No se puede eliminar: el producto tiene lotes registrados. Márcalo como inactivo.') }
      return { s: { ...s, productos: s.productos.filter(p => p.id !== id), historial: [hist(por, 'Producto', id, 'PRODUCTO_ELIMINADO', 'Registro de demostración eliminado.'), ...s.historial] }, r: { ok: true, mensaje: 'Producto eliminado.' } }
    }),
    guardarLote: (d, por) => aplicar(s => {
      if (!d.codigo.trim()) return { r: err('El código de lote es obligatorio.') }
      if (!d.fechaIlegible && !d.vencimiento) return { r: err('R2: cada lote debe tener su propia fecha de vencimiento.') }
      if (!(d.cantidad >= 0)) return { r: err('La cantidad no es válida.') }
      if (!d.fechaIlegible && d.vencimiento <= d.recepcion) return { r: err('El vencimiento debe ser posterior a la fecha de recepción.') }
      if (s.lotes.some(l => l.codigo === d.codigo.trim() && l.productoId === d.productoId && l.id !== d.id)) return { r: err('Ya existe ese código de lote para el producto.') }
      const prev = d.id ? s.lotes.find(l => l.id === d.id) : undefined
      const ilegible = !!d.fechaIlegible
      const base: Lote = prev ?? { id: nuevoId('LT', s.lotes), codigo: '', productoId: '', sucursalId: '', recepcion: '', vencimiento: '', cantidadInicial: d.cantidad, cantidad: d.cantidad, ubicacion: '', bloqueado: false, retirado: false, requiereRevision: false }
      const lote: Lote = {
        ...base, codigo: d.codigo.trim(), productoId: d.productoId, sucursalId: d.sucursalId, recepcion: d.recepcion, vencimiento: d.vencimiento || sumarDias(d.recepcion, 1),
        cantidad: d.cantidad, cantidadInicial: prev ? Math.max(prev.cantidadInicial, d.cantidad) : d.cantidad, ubicacion: d.ubicacion,
        ...(ilegible && !prev ? { requiereRevision: true, bloqueado: true, motivoBloqueo: 'Fecha de vencimiento ilegible: requiere revisión humana (R3)' } : {}),
      }
      const lotes = prev ? s.lotes.map(l => (l.id === lote.id ? lote : l)) : [...s.lotes, lote]
      return { s: { ...s, lotes, historial: [hist(por, 'Lote', lote.id, prev ? 'LOTE_EDITADO' : 'LOTE_REGISTRADO', `${lote.codigo} vence el ${lote.vencimiento}${ilegible && !prev ? ' (bloqueado: fecha ilegible)' : ''}`), ...s.historial] }, r: { ok: true, mensaje: ilegible && !prev ? 'Lote registrado y bloqueado hasta revisar la fecha (R3).' : prev ? 'Lote actualizado.' : 'Lote registrado.' } }
    }),
    revisarFecha: (loteId, nueva, por) => aplicar(s => {
      const l = s.lotes.find(x => x.id === loteId); if (!l) return { r: err('Lote no encontrado.') }
      if (!nueva) return { r: err('Indica la fecha de vencimiento verificada.') }
      const nl: Lote = { ...l, vencimiento: nueva, requiereRevision: false, bloqueado: false, motivoBloqueo: undefined }
      return { s: { ...s, lotes: s.lotes.map(x => (x.id === loteId ? nl : x)), historial: [hist(por, 'Lote', loteId, 'FECHA_REVISADA', `Fecha verificada por una persona: ${nueva}. Lote habilitado (R3).`), ...s.historial] }, r: { ok: true, mensaje: 'Fecha revisada; el lote quedó habilitado.' } }
    }),
    cambiarBloqueo: (loteId, bloquear, motivo, por) => aplicar(s => {
      const l = s.lotes.find(x => x.id === loteId); if (!l) return { r: err('Lote no encontrado.') }
      if (!bloquear) {
        if (l.requiereRevision) return { r: err('R3: primero debe revisarse la fecha del lote.') }
        if (estadoLote(l, hoyDe(s.config), s.config) === 'vencido') return { r: err('R4: un lote vencido no puede desbloquearse.') }
      } else if (!motivo.trim()) return { r: err('Indica el motivo del bloqueo.') }
      const nl = { ...l, bloqueado: bloquear, motivoBloqueo: bloquear ? motivo.trim() : undefined }
      return { s: { ...s, lotes: s.lotes.map(x => (x.id === loteId ? nl : x)), historial: [hist(por, 'Lote', loteId, bloquear ? 'LOTE_BLOQUEADO' : 'LOTE_DESBLOQUEADO', bloquear ? motivo : 'Desbloqueo manual autorizado.'), ...s.historial] }, r: { ok: true, mensaje: bloquear ? 'Lote bloqueado.' : 'Lote desbloqueado.' } }
    }),
    registrarInspeccion: (d, por) => aplicar(s => {
      const l = s.lotes.find(x => x.id === d.loteId); if (!l) return { r: err('Selecciona un lote.') }
      if (l.retirado) return { r: err('El lote ya fue retirado.') }
      if (!(d.cantidadObservada >= 0)) return { r: err('Indica la cantidad observada.') }
      if (d.cantidadObservada > l.cantidad) return { r: err(`La cantidad observada (${d.cantidadObservada}) no puede superar el stock registrado (${l.cantidad}).`) }
      const ins: Inspeccion = { id: nuevoId('IN', s.inspecciones), loteId: l.id, fecha: hoyDe(s.config), ts: new Date().toISOString(), condicion: d.condicion, cantidadObservada: d.cantidadObservada, observaciones: d.observaciones, evidencia: d.evidencia || 'sin_evidencia', responsableId: por, fechaVerificada: d.fechaVerificada }
      let lote = l
      const h = [hist(por, 'Inspección', ins.id, 'INSPECCION_REGISTRADA', `Lote ${l.codigo}: ${d.condicion.replace('_', ' ')}, ${d.cantidadObservada} u. (la decisión es humana, R10).`)]
      if (d.condicion === 'no_apto') { lote = { ...l, bloqueado: true, motivoBloqueo: 'No apto en inspección' }; h.push(hist(por, 'Lote', l.id, 'LOTE_BLOQUEADO', 'Producto reportado como no apto.')) }
      if (d.condicion === 'apto' && l.requiereRevision && d.fechaVerificada) { lote = { ...l, requiereRevision: false, bloqueado: false, motivoBloqueo: undefined }; h.push(hist(por, 'Lote', l.id, 'FECHA_REVISADA', 'Fecha verificada en la inspección; lote habilitado (R3).')) }
      const alertas = d.condicion === 'pendiente' ? s.alertas : s.alertas.map(a => (a.loteId === l.id && a.estado === 'abierta' ? { ...a, estado: 'atendida' as const, fechaCierre: hoyDe(s.config), nota: `Atendida por inspección ${ins.id}.` } : a))
      return { s: { ...s, inspecciones: [ins, ...s.inspecciones], lotes: s.lotes.map(x => (x.id === l.id ? lote : x)), alertas, historial: [...h, ...s.historial] }, r: { ok: true, mensaje: d.condicion === 'no_apto' ? 'Inspección registrada. El lote quedó bloqueado.' : 'Inspección registrada.' } }
    }),
    proponerAccion: (d, por) => aplicar(s => {
      const l = s.lotes.find(x => x.id === d.loteId); if (!l) return { r: err('Selecciona un lote.') }
      if (!d.descripcion.trim()) return { r: err('Describe la acción propuesta.') }
      if (d.tipo === 'promocion' || d.tipo === 'exhibicion') {
        const m = motivoSinAprobacionComercial(s, l); if (m) return { r: err(m) }
      }
      if (d.tipo === 'promocion' && !(d.descuentoPct && d.descuentoPct > 0 && d.descuentoPct <= 70)) return { r: err('Indica un descuento entre 1 % y 70 %. Es solo una propuesta: el sistema no cambia precios.') }
      const a: Accion = { id: nuevoId('AC', s.acciones), tipo: d.tipo, loteId: l.id, propuestaPor: por, fecha: hoyDe(s.config), estado: 'propuesta', descripcion: d.descripcion.trim(), descuentoPct: d.tipo === 'promocion' ? d.descuentoPct : undefined }
      return { s: { ...s, acciones: [...s.acciones, a], historial: [hist(por, 'Acción', a.id, 'ACCION_PROPUESTA', `${a.tipo} sobre ${l.codigo}`), ...s.historial] }, r: { ok: true, mensaje: 'Propuesta registrada. Queda pendiente de aprobación.' } }
    }),
    resolverAccion: (id, aprobar, comentario, por) => aplicar(s => {
      const a = s.acciones.find(x => x.id === id); if (!a || a.estado !== 'propuesta') return { r: err('La propuesta ya fue resuelta.') }
      const l = s.lotes.find(x => x.id === a.loteId)!
      if (aprobar && (a.tipo === 'promocion' || a.tipo === 'exhibicion')) { const m = motivoSinAprobacionComercial(s, l); if (m) return { r: err('No se puede aprobar: ' + m) } }
      if (!aprobar && !comentario.trim()) return { r: err('Escribe el motivo del rechazo.') }
      const na: Accion = { ...a, estado: aprobar ? 'aprobada' : 'rechazada', resueltaPor: por, fechaResolucion: hoyDe(s.config), comentario: comentario.trim() }
      return { s: { ...s, acciones: s.acciones.map(x => (x.id === id ? na : x)), historial: [hist(por, 'Acción', id, aprobar ? 'ACCION_APROBADA' : 'ACCION_RECHAZADA', comentario || '—'), ...s.historial] }, r: { ok: true, mensaje: aprobar ? 'Propuesta aprobada (simulación; no se modifican precios).' : 'Propuesta rechazada.' } }
    }),
    ejecutarAccion: (id, por) => aplicar(s => {
      const a = s.acciones.find(x => x.id === id); if (!a || a.estado !== 'aprobada') return { r: err('Solo se ejecutan acciones aprobadas.') }
      return { s: { ...s, acciones: s.acciones.map(x => (x.id === id ? { ...x, estado: 'ejecutada' as const } : x)), historial: [hist(por, 'Acción', id, 'ACCION_EJECUTADA', 'Marcada como ejecutada en sala.'), ...s.historial] }, r: { ok: true, mensaje: 'Acción marcada como ejecutada.' } }
    }),
    registrarRetiro: (d, por) => aplicar(s => {
      const l = s.lotes.find(x => x.id === d.loteId); if (!l) return { r: err('Selecciona un lote.') }
      if (l.retirado) return { r: err('El lote ya fue retirado.') }
      if (!(d.cantidad > 0)) return { r: err('La cantidad a retirar debe ser mayor que cero.') }
      const compro = cantidadComprobada(s, l)
      if (compro === 0) return { r: err('R9: no hay cantidad comprobada. Registra primero una inspección del lote.') }
      if (d.cantidad > compro) return { r: err(`R9: no puedes retirar más de lo comprobado (${compro} u.).`) }
      const ts = new Date().toISOString()
      const n = s.retiros.length + 1
      const r: Retiro = { id: nuevoId('RT', s.retiros), acta: `ACTA-${String(n).padStart(4, '0')}`, loteId: l.id, fecha: hoyDe(s.config), ts, cantidad: d.cantidad, motivo: d.motivo, responsableId: por, evidencia: d.evidencia || 'sin_evidencia', observaciones: d.observaciones }
      const cant = l.cantidad - d.cantidad
      const nl: Lote = { ...l, cantidad: cant, retirado: cant === 0, bloqueado: cant === 0 ? true : l.bloqueado }
      const h = [hist(por, 'Retiro', r.id, 'RETIRO_REGISTRADO', `${r.acta}: ${d.cantidad} u. del lote ${l.codigo} (${d.motivo}).`)]
      if (cant === 0) h.push(hist(por, 'Lote', l.id, 'LOTE_RETIRADO', 'Retiro total del lote.'))
      return { s: { ...s, retiros: [r, ...s.retiros], lotes: s.lotes.map(x => (x.id === l.id ? nl : x)), historial: [...h, ...s.historial] }, r: { ok: true, mensaje: `Retiro registrado (${r.acta}).` } }
    }),
    atenderAlerta: (id, nota, por) => aplicar(s => {
      if (!nota.trim()) return { r: err('Escribe una nota de atención.') }
      return { s: { ...s, alertas: s.alertas.map(a => (a.id === id ? { ...a, estado: 'atendida' as const, fechaCierre: hoyDe(s.config), nota } : a)), historial: [hist(por, 'Alerta', id, 'ALERTA_ATENDIDA', nota), ...s.historial] }, r: { ok: true, mensaje: 'Alerta atendida.' } }
    }),
    reasignarAlerta: (id, responsableId, por) => aplicar(s => ({ s: { ...s, alertas: s.alertas.map(a => (a.id === id ? { ...a, responsableId } : a)), historial: [hist(por, 'Alerta', id, 'ALERTA_REASIGNADA', `Nuevo responsable: ${responsableId}`), ...s.historial] }, r: { ok: true, mensaje: 'Responsable reasignado.' } })),
    guardarUsuario: (u, por) => aplicar(s => {
      if (!u.usuario.trim() || !u.nombre.trim() || !u.clave.trim()) return { r: err('Nombre, usuario y contraseña son obligatorios.') }
      if (s.usuarios.some(x => x.usuario === u.usuario.trim() && x.id !== u.id)) return { r: err('Ese nombre de usuario ya existe.') }
      const nu: Usuario = { ...(u as Usuario), id: u.id ?? nuevoId('u', s.usuarios, 1).replace('u-', 'u'), usuario: u.usuario.trim(), nombre: u.nombre.trim() }
      return { s: { ...s, usuarios: u.id ? s.usuarios.map(x => (x.id === u.id ? nu : x)) : [...s.usuarios, nu], historial: [hist(por, 'Usuario', nu.id, u.id ? 'USUARIO_EDITADO' : 'USUARIO_CREADO', `${nu.usuario} (${nu.rol})`), ...s.historial] }, r: { ok: true, mensaje: 'Usuario guardado.' } }
    }),
    guardarUmbrales: (proximo, prioritario, por) => aplicar(s => {
      if (!(prioritario >= 1) || !(proximo > prioritario)) return { r: err('El umbral "próximo" debe ser mayor que el "prioritario", y ambos mayores que cero.') }
      return { s: { ...s, config: { ...s.config, proximo, prioritario }, historial: [hist(por, 'Config', 'UMBRALES', 'UMBRALES_ACTUALIZADOS', `Próximo: ${proximo} d. Prioritario: ${prioritario} d.`), ...s.historial] }, r: { ok: true, mensaje: 'Umbrales guardados. Las alertas se recalcularon.' } }
    }),
    fijarOffset: (dias, por) => aplicar(s => ({ s: { ...s, config: { ...s.config, offsetDias: dias }, historial: [hist(por, 'Config', 'FECHA', 'FECHA_DEMO', `Fecha de demostración: hoy ${dias >= 0 ? '+' : ''}${dias} días.`), ...s.historial] }, r: { ok: true, mensaje: 'Fecha de demostración actualizada.' } })),
  }), [estado, aplicar])
  return <Ctx.Provider value={api}>{children}</Ctx.Provider>
}
export const useStore = () => { const c = useContext(Ctx); if (!c) throw new Error('StoreProvider ausente'); return c }
