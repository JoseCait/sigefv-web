import { useState } from 'react'
import { useStore } from '../../lib/store'
import { useFilas } from '../../lib/datos'
import { Calendario } from '../../components/Calendario'
import { Badge, Vacio } from '../../components/ui'
import { COLOR_ESTADO, ETIQUETA_ESTADO } from '../../lib/reglas'
import { fmtFecha, textoDias } from '../../lib/fechas'
import type { EstadoLote } from '../../lib/tipos'

export default function Vencimientos() {
  const { hoy } = useStore(); const filas = useFilas()
  const [dia, setDia] = useState<string>(); const [est, setEst] = useState<'' | EstadoLote>('')
  const lista = filas.filter(f => (!dia || f.lote.vencimiento === dia) && (!est || f.estado === est) && !f.lote.requiereRevision)
  return (
    <div className="grid gap-4 xl:grid-cols-[340px_1fr]">
      <div className="space-y-4"><div className="card p-5"><Calendario filas={filas} hoy={hoy} onDia={d => setDia(x => (x === d ? undefined : d))} seleccionado={dia} />{dia && <button className="btn btn-ghost mt-3 w-full border border-ink-200" onClick={() => setDia(undefined)}>Quitar día ({fmtFecha(dia)})</button>}</div>
        <div className="card p-4 text-xs"><div className="mb-2 font-semibold">Colores</div><ul className="space-y-1">{(Object.keys(ETIQUETA_ESTADO) as EstadoLote[]).map(e => <li key={e} className="flex items-center gap-2"><span className="h-3 w-3 rounded" style={{ background: COLOR_ESTADO[e] }} />{ETIQUETA_ESTADO[e]}</li>)}</ul></div></div>
      <div className="space-y-3">
        <div className="card flex flex-wrap items-end gap-3 p-4"><div><label className="label" htmlFor="ve">Estado</label><select id="ve" className="input" value={est} onChange={e => setEst(e.target.value as EstadoLote | '')}><option value="">Todos</option>{Object.entries(ETIQUETA_ESTADO).map(([k, v]) => <option key={k} value={k}>{v}</option>)}</select></div><p className="text-xs text-ink-500">Orden FEFO (primero vence, primero sale). Verde: vigente · Amarillo: próximo · Naranja: prioritario · Rojo: vencido · Gris: retirado.</p></div>
        <div className="card overflow-x-auto"><table className="w-full"><thead><tr><th className="th">#</th><th className="th">Producto</th><th className="th">Lote</th><th className="th">Vence</th><th className="th">Días restantes</th><th className="th">Cant.</th><th className="th">Ubicación</th><th className="th">Estado</th></tr></thead>
          <tbody>{lista.map((f, i) => <tr key={f.lote.id} style={{ boxShadow: `inset 4px 0 0 ${COLOR_ESTADO[f.estado]}` }}><td className="td text-ink-500">{i + 1}</td><td className="td font-semibold">{f.nombre}</td><td className="td font-mono text-xs">{f.lote.codigo}</td><td className="td">{fmtFecha(f.lote.vencimiento)}</td><td className="td">{textoDias(f.dias)}</td><td className="td">{f.lote.cantidad}</td><td className="td">{f.lote.ubicacion}</td><td className="td"><Badge estado={f.estado} /></td></tr>)}</tbody></table>{!lista.length && <Vacio texto="Sin lotes para mostrar." />}</div>
      </div>
    </div>
  )
}
