import { useMemo, useState } from 'react'
import { ChevronLeft, ChevronRight } from 'lucide-react'
import { aISO, MESES } from '../lib/fechas'
import { COLOR_ESTADO } from '../lib/reglas'
import type { FilaLote } from '../lib/datos'

const DIAS = ['L', 'M', 'X', 'J', 'V', 'S', 'D']
export function Calendario({ filas, hoy, onDia, seleccionado }: { filas: FilaLote[]; hoy: string; onDia?: (iso: string) => void; seleccionado?: string }) {
  const [y0, m0] = hoy.split('-').map(Number)
  const [mes, setMes] = useState({ y: y0, m: m0 - 1 })
  const porDia = useMemo(() => { const m = new Map<string, FilaLote[]>(); filas.forEach(f => { const a = m.get(f.lote.vencimiento) ?? []; a.push(f); m.set(f.lote.vencimiento, a) }); return m }, [filas])
  const primero = new Date(mes.y, mes.m, 1); const offset = (primero.getDay() + 6) % 7
  const total = new Date(mes.y, mes.m + 1, 0).getDate()
  const celdas = Array.from({ length: Math.ceil((offset + total) / 7) * 7 }, (_, i) => { const d = i - offset + 1; return d >= 1 && d <= total ? aISO(new Date(mes.y, mes.m, d)) : null })
  const mover = (n: number) => setMes(({ y, m }) => { const d = new Date(y, m + n, 1); return { y: d.getFullYear(), m: d.getMonth() } })
  return (
    <div>
      <div className="mb-3 flex items-center justify-between">
        <button className="p-1.5 rounded-lg hover:bg-ink-100" aria-label="Mes anterior" onClick={() => mover(-1)}><ChevronLeft size={18} /></button>
        <div className="font-display font-bold">{MESES[mes.m]} {mes.y}</div>
        <button className="p-1.5 rounded-lg hover:bg-ink-100" aria-label="Mes siguiente" onClick={() => mover(1)}><ChevronRight size={18} /></button>
      </div>
      <div className="grid grid-cols-7 gap-1 text-center text-xs">
        {DIAS.map(d => <div key={d} className="py-1 font-semibold text-ink-500">{d}</div>)}
        {celdas.map((iso, i) => {
          if (!iso) return <div key={i} />
          const lotes = porDia.get(iso) ?? []
          const peor = lotes.length ? lotes.reduce((a, b) => (['vencido', 'bloqueado', 'prioritario', 'proximo', 'activo', 'retirado'].indexOf(a.estado) <= ['vencido', 'bloqueado', 'prioritario', 'proximo', 'activo', 'retirado'].indexOf(b.estado) ? a : b)) : null
          const esHoy = iso === hoy; const sel = iso === seleccionado
          return (
            <button key={iso} type="button" disabled={!onDia} onClick={() => onDia?.(iso)} title={lotes.length ? `${lotes.length} lote(s) vencen este día` : undefined}
              className={`relative aspect-square rounded-lg text-sm transition ${sel ? 'ring-2 ring-maxi-600' : ''} ${esHoy ? 'font-extrabold ring-1 ring-ink-900' : ''} ${lotes.length ? 'text-white font-bold hover:scale-105' : 'text-ink-700 hover:bg-ink-100'}`}
              style={lotes.length ? { background: COLOR_ESTADO[peor!.estado] } : undefined} aria-label={`${iso}${lotes.length ? `, ${lotes.length} lotes` : ''}`}>
              {Number(iso.slice(8))}{lotes.length > 1 && <span className="absolute right-0.5 top-0.5 rounded-full bg-white/90 px-1 text-[9px] font-bold text-ink-900">{lotes.length}</span>}
            </button>)
        })}
      </div>
    </div>
  )
}
