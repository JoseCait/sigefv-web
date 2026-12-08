export type Rol = 'admin' | 'productos' | 'encargado' | 'comun'

export interface Usuario { id: string; usuario: string; clave: string; nombre: string; rol: Rol; activo: boolean; sucursalId: string }
export interface Sucursal { id: string; nombre: string }
export interface Producto { id: string; codigo: string; nombre: string; categoria: string; unidad: string; estado: 'activo' | 'inactivo' }
export interface Lote {
  id: string; codigo: string; productoId: string; sucursalId: string
  recepcion: string; vencimiento: string
  cantidadInicial: number; cantidad: number; ubicacion: string
  bloqueado: boolean; motivoBloqueo?: string
  retirado: boolean
  /** R3: fecha ilegible, el lote no se activa hasta que una persona la revise */
  requiereRevision: boolean
}
export type EstadoLote = 'activo' | 'proximo' | 'prioritario' | 'vencido' | 'bloqueado' | 'retirado'
export type TipoAlerta = 'proximo' | 'prioritaria' | 'vencido' | 'fecha_ilegible'
export type Prioridad = 'media' | 'alta' | 'critica'
export interface Alerta {
  id: string; tipo: TipoAlerta; loteId: string; prioridad: Prioridad; responsableId: string
  estado: 'abierta' | 'atendida' | 'superada'; fecha: string; fechaCierre?: string; nota?: string
}
export type Condicion = 'apto' | 'no_apto' | 'pendiente'
export interface Inspeccion {
  id: string; loteId: string; fecha: string; ts: string; condicion: Condicion
  cantidadObservada: number; observaciones: string; evidencia: string; responsableId: string; fechaVerificada?: boolean
}
export type MotivoRetiro = 'Vencido' | 'No apto en inspección' | 'Envase dañado' | 'Fecha ilegible' | 'Decisión de calidad' | 'Otro'
export interface Retiro {
  id: string; acta: string; loteId: string; fecha: string; ts: string; cantidad: number
  motivo: MotivoRetiro; responsableId: string; evidencia: string; observaciones: string
}
export type TipoAccion = 'promocion' | 'exhibicion' | 'revision' | 'retiro'
export interface Accion {
  id: string; tipo: TipoAccion; loteId: string; propuestaPor: string; fecha: string
  estado: 'propuesta' | 'aprobada' | 'rechazada' | 'anulada' | 'ejecutada'
  descripcion: string; descuentoPct?: number
  resueltaPor?: string; fechaResolucion?: string; comentario?: string
}
export interface Historial { id: string; ts: string; usuarioId: string; entidad: string; entidadId: string; accion: string; detalle: string }
export interface Config { proximo: number; prioritario: number; offsetDias: number }
export interface Estado {
  version: number
  productos: Producto[]; lotes: Lote[]; alertas: Alerta[]; inspecciones: Inspeccion[]; retiros: Retiro[]
  usuarios: Usuario[]; acciones: Accion[]; historial: Historial[]; config: Config
}
export type Resultado = { ok: true; mensaje?: string } | { ok: false; error: string }
