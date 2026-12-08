import { useMemo } from 'react'
import { useStore } from './store'
import { diasRestantes, estadoLote } from './reglas'
import type { EstadoLote, Lote, Producto } from './tipos'

export interface FilaLote { lote: Lote; producto: Producto | undefined; nombre: string; categoria: string; estado: EstadoLote; dias: number }
/** Lotes enriquecidos con producto, estado y días restantes, ordenados FEFO (vence primero, primero). */
export function useFilas(): FilaLote[] {
  const { estado, hoy } = useStore()
  return useMemo(() => estado.lotes.map(lote => {
    const producto = estado.productos.find(p => p.id === lote.productoId)
    return { lote, producto, nombre: producto?.nombre ?? lote.productoId, categoria: producto?.categoria ?? '—', estado: estadoLote(lote, hoy, estado.config), dias: diasRestantes(lote, hoy) }
  }).sort((a, b) => (a.lote.vencimiento < b.lote.vencimiento ? -1 : a.lote.vencimiento > b.lote.vencimiento ? 1 : 0)), [estado, hoy])
}
export function useNombreUsuario() {
  const { estado } = useStore()
  return (id: string) => id === 'sistema' ? 'Sistema (automático)' : estado.usuarios.find(u => u.id === id)?.nombre ?? id
}
