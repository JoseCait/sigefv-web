import type { Accion } from '../lib/tipos'
import { sumarDias } from '../lib/fechas'

export const crearAccionesIniciales = (hoy: string): Accion[] => [
  { id: 'AC-001', tipo: 'exhibicion', loteId: 'LT-002', propuestaPor: 'u3', fecha: sumarDias(hoy, -1), estado: 'propuesta', descripcion: 'Mover el lote al frente de la góndola L-02 (FEFO).' },
  { id: 'AC-002', tipo: 'promocion', loteId: 'LT-009', propuestaPor: 'u3', fecha: sumarDias(hoy, -1), estado: 'propuesta', descripcion: 'Propuesta de promoción de 2 unidades por una.', descuentoPct: 25 },
  { id: 'AC-003', tipo: 'revision', loteId: 'LT-024', propuestaPor: 'u2', fecha: sumarDias(hoy, -2), estado: 'aprobada', descripcion: 'Revisar el estado de los envases del lote antes del fin de semana.', resueltaPor: 'u1', fechaResolucion: sumarDias(hoy, -2), comentario: 'Aprobada.' },
]
