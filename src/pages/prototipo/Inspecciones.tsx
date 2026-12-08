import { useState } from 'react'
import { Plus } from 'lucide-react'
import { useStore } from '../../lib/store'
import { useAuth } from '../../lib/auth'
import { useFilas, useNombreUsuario } from '../../lib/datos'
import { fmtFecha } from '../../lib/fechas'
import { Etiqueta, Vacio, useToast } from '../../components/ui'
import type { Condicion } from '../../lib/tipos'

const VAC = { loteId: '', condicion: 'apto' as Condicion, cantidadObservada: 1, observaciones: '', evidencia: '', fechaVerificada: false }
export default function Inspecciones() {
  const { estado, hoy, registrarInspeccion } = useStore(); const { user, can } = useAuth(); const { resultado } = useToast(); const filas = useFilas(); const nombre = useNombreUsuario()
  const [f, setF] = useState(VAC); const [abierto, setAbierto] = useState(false); const [cond, setCond] = useState('')
  const lotesDisp = filas.filter(x => !x.lote.retirado && x.lote.cantidad > 0)
  const sel = filas.find(x => x.lote.id === f.loteId)
  const lista = [...estado.inspecciones].filter(i => !cond || i.condicion === cond).sort((a, b) => b.ts.localeCompare(a.ts))
  const enviar = (e: React.FormEvent) => { e.preventDefault(); if (resultado(registrarInspeccion(f, user!.id), 'Inspección registrada.')) { setF(VAC); setAbierto(false) } }
  return (
    <div className="space-y-4">
      <div className="card flex flex-wrap items-end gap-3 p-4">
        <div><label className="label" htmlFor="ic">Condición</label><select id="ic" className="input" value={cond} onChange={e => setCond(e.target.value)}><option value="">Todas</option><option value="apto">Apto</option><option value="no_apto">No apto</option><option value="pendiente">Pendiente</option></select></div>
        {can('inspecciones.crear') && <button className="btn btn-primary" onClick={() => setAbierto(a => !a)}><Plus size={16} />Nueva inspección</button>}
      </div>
      {abierto && (
        <form onSubmit={enviar} className="card grid gap-3 p-5 md:grid-cols-2" noValidate>
          <div className="md:col-span-2"><label className="label" htmlFor="il">Producto y lote</label><select id="il" className="input" value={f.loteId} onChange={e => { const x = filas.find(y => y.lote.id === e.target.value); setF({ ...f, loteId: e.target.value, cantidadObservada: x?.lote.cantidad ?? 1 }) }}><option value="">Seleccione…</option>{lotesDisp.map(x => <option key={x.lote.id} value={x.lote.id}>{x.nombre} · {x.lote.codigo} · {x.lote.cantidad} unid.</option>)}</select></div>
          <div><label className="label">Fecha</label><input className="input" disabled value={fmtFecha(hoy)} readOnly /></div>
          <div><label className="label" htmlFor="ico">Condición</label><select id="ico" className="input" value={f.condicion} onChange={e => setF({ ...f, condicion: e.target.value as Condicion })}><option value="apto">Apto</option><option value="no_apto">No apto</option><option value="pendiente">Pendiente</option></select></div>
          <div><label className="label" htmlFor="icq">Cantidad observada {sel && <span className="text-ink-500">(máx. {sel.lote.cantidad})</span>}</label><input id="icq" type="number" min={1} className="input" value={f.cantidadObservada} onChange={e => setF({ ...f, cantidadObservada: Number(e.target.value) })} /></div>
          <div><label className="label" htmlFor="ie">Evidencia (simulada)</label><input id="ie" className="input" placeholder="Ej.: foto_lote.jpg" value={f.evidencia} onChange={e => setF({ ...f, evidencia: e.target.value })} /></div>
          <div className="md:col-span-2"><label className="label" htmlFor="io">Observaciones</label><textarea id="io" rows={2} className="input" value={f.observaciones} onChange={e => setF({ ...f, observaciones: e.target.value })} /></div>
          {sel?.lote.requiereRevision && <label className="flex items-center gap-2 text-sm md:col-span-2"><input type="checkbox" checked={f.fechaVerificada} onChange={e => setF({ ...f, fechaVerificada: e.target.checked })} />Verifiqué la fecha de vencimiento del lote</label>}
          <div className="flex items-center justify-between gap-3 md:col-span-2"><span className="text-xs text-ink-500">Responsable: {user?.nombre}</span><div className="flex gap-2"><button type="button" className="btn btn-ghost" onClick={() => setAbierto(false)}>Cancelar</button><button className="btn btn-primary">Registrar</button></div></div>
        </form>)}
      <div className="card overflow-x-auto"><table className="w-full"><thead><tr><th className="th">Fecha</th><th className="th">Producto</th><th className="th">Lote</th><th className="th">Condición</th><th className="th">Cant.</th><th className="th">Evidencia</th><th className="th">Observaciones</th><th className="th">Responsable</th></tr></thead>
        <tbody>{lista.map(i => { const x = filas.find(y => y.lote.id === i.loteId); return <tr key={i.id}><td className="td">{fmtFecha(i.fecha)}</td><td className="td font-semibold">{x?.nombre}</td><td className="td font-mono text-xs">{x?.lote.codigo}</td><td className="td"><Etiqueta tono={i.condicion === 'apto' ? 'verde' : i.condicion === 'no_apto' ? 'rojo' : 'amarillo'}>{i.condicion === 'no_apto' ? 'No apto' : i.condicion}</Etiqueta></td><td className="td">{i.cantidadObservada}</td><td className="td text-xs">{i.evidencia || '—'}</td><td className="td max-w-[220px] text-xs">{i.observaciones || '—'}</td><td className="td">{nombre(i.responsableId)}</td></tr> })}</tbody></table>{!lista.length && <Vacio texto="Aún no hay inspecciones." />}</div>
    </div>
  )
}
