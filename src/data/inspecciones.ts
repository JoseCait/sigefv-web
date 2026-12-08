import type { Inspeccion, Retiro } from '../lib/tipos'
import { sumarDias } from '../lib/fechas'

const ts = (hoy: string, d: number, h: number) => `${sumarDias(hoy, d)}T${String(h).padStart(2, '0')}:15:00`

export const crearInspeccionesIniciales = (hoy: string): Inspeccion[] => [
  { id: 'IN-001', loteId: 'LT-006', fecha: sumarDias(hoy, -1), ts: ts(hoy, -1, 9), condicion: 'apto', cantidadObservada: 40, observaciones: 'Envases íntegros, fecha legible.', evidencia: 'foto_gondola_y01.jpg', responsableId: 'u3' },
  { id: 'IN-002', loteId: 'LT-002', fecha: sumarDias(hoy, -1), ts: ts(hoy, -1, 10), condicion: 'apto', cantidadObservada: 60, observaciones: 'Se recomienda priorizar la exhibición.', evidencia: 'foto_leche_lote_b.jpg', responsableId: 'u3' },
  { id: 'IN-003', loteId: 'LT-009', fecha: sumarDias(hoy, -2), ts: ts(hoy, -2, 11), condicion: 'apto', cantidadObservada: 90, observaciones: 'Sin novedades.', evidencia: 'foto_yogur_frutilla.jpg', responsableId: 'u3' },
  { id: 'IN-004', loteId: 'LT-043', fecha: sumarDias(hoy, -2), ts: ts(hoy, -2, 12), condicion: 'no_apto', cantidadObservada: 18, observaciones: 'Envases hinchados en la cámara C3.', evidencia: 'foto_salchicha_c3.jpg', responsableId: 'u3' },
  { id: 'IN-005', loteId: 'LT-022', fecha: sumarDias(hoy, -3), ts: ts(hoy, -3, 15), condicion: 'pendiente', cantidadObservada: 120, observaciones: 'Falta verificar el lote del pallet.', evidencia: 'sin_evidencia', responsableId: 'u3' },
  { id: 'IN-006', loteId: 'LT-045', fecha: sumarDias(hoy, -8), ts: ts(hoy, -8, 8), condicion: 'no_apto', cantidadObservada: 60, observaciones: 'Producto vencido, se procede al retiro total.', evidencia: 'foto_retiro_yf.jpg', responsableId: 'u3' },
]

export const crearRetirosIniciales = (hoy: string): Retiro[] => [
  { id: 'RT-001', acta: 'ACTA-0001', loteId: 'LT-045', fecha: sumarDias(hoy, -8), ts: ts(hoy, -8, 9), cantidad: 60, motivo: 'Vencido', responsableId: 'u3', evidencia: 'acta_firmada_001.jpg', observaciones: 'Retiro total del lote vencido.' },
]
