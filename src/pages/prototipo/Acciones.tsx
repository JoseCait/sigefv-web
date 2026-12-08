import { useState } from 'react'
import { Check, Plus, X, PlayCircle } from 'lucide-react'
import { useStore } from '../../lib/store'
import { useAuth } from '../../lib/auth'
import { useFilas, useNombreUsuario } from '../../lib/datos'
import { fmtFecha } from '../../lib/fechas'
import { Etiqueta, Modal, Vacio, useToast } from '../../components/ui'
import type { TipoAccion } from '../../lib/tipos'

const TIPOS: Record<TipoAccion, string> = { promocion: 'Proponer acción comercial (promoción)', exhibicion: 'Priorizar exhibición', revision: 'Solicitar revisión', retiro: 'Solicitar retiro' }
const COL = { propuesta: 'amarillo', aprobada: 'verde', rechazada: 'rojo', anulada: 'gris', ejecutada: 'verde' } as const

export default function Acciones() {
  const { estado, proponerAccion, resolverAccion, ejecutarAccion } = useStore(); const { user, can } = useAuth(); const { resultado } = useToast(); const filas = useFilas(); const nombre = useNombreUsuario()
  const [f, setF] = useState<{ tipo: TipoAccion; loteId: string; descripcion: string; descuentoPct: number } | null>(null)
  const [res, setRes] = useState<{ id: string; aprobar: boolean; comentario: string } | null>(null)
  const [est, setEst] = useState('')
  const lista = estado.acciones.filter(a => !est || a.estado === est).sort((a, b) => b.fecha.localeCompare(a.fecha) || b.id.localeCompare(a.id))
  return (
    <div className="space-y-4">
      <div className="card flex flex-wrap items-end gap-3 p-4">
        <div><label className="label" htmlFor="ac">Estado</label><select id="ac" className="input" value={est} onChange={e => setEst(e.target.value)}><option value="">Todos</option>{Object.keys(COL).map(k => <option key={k} value={k}>{k}</option>)}</select></div>
        {can('acciones.proponer') && <button className="btn btn-primary" onClick={() => setF({ tipo: 'exhibicion', loteId: '', descripcion: '', descuentoPct: 20 })}><Plus size={16} />Nueva acción</button>}
        <p className="ml-auto max-w-sm text-xs text-ink-500">La aprobación comercial es simulada. El sistema nunca modifica precios.</p>
      </div>
      <div className="card overflow-x-auto"><table className="w-full"><thead><tr><th className="th">N°</th><th className="th">Tipo</th><th className="th">Producto / lote</th><th className="th">Detalle</th><th className="th">Propone</th><th className="th">Estado</th><th className="th">Gestión</th></tr></thead>
        <tbody>{lista.map(a => { const x = filas.find(y => y.lote.id === a.loteId); return (
          <tr key={a.id}><td className="td font-mono text-xs">{a.id}<div className="text-ink-500">{fmtFecha(a.fecha)}</div></td><td className="td capitalize">{a.tipo === 'promocion' ? `Promoción ${a.descuentoPct ?? ''}%` : a.tipo}</td><td className="td"><b>{x?.nombre}</b><div className="font-mono text-xs text-ink-500">{x?.lote.codigo}</div></td><td className="td max-w-[240px] text-xs">{a.descripcion}{a.comentario && <div className="mt-1 text-ink-500">Resolución: {a.comentario}</div>}</td><td className="td">{nombre(a.propuestaPor)}</td><td className="td"><Etiqueta tono={COL[a.estado]}>{a.estado}</Etiqueta></td>
            <td className="td"><div className="flex gap-1">
              {a.estado === 'propuesta' && can('acciones.resolver') && <><button className="btn btn-ghost border border-green-300 !py-1 text-green-700" onClick={() => setRes({ id: a.id, aprobar: true, comentario: '' })}><Check size={14} />Aprobar</button><button className="btn btn-ghost border border-maxi-300 !py-1 text-maxi-700" onClick={() => setRes({ id: a.id, aprobar: false, comentario: '' })}><X size={14} />Rechazar</button></>}
              {a.estado === 'aprobada' && (can('acciones.resolver') || can('acciones.proponer')) && <button className="btn btn-ghost border border-ink-200 !py-1" onClick={() => resultado(ejecutarAccion(a.id, user!.id), 'Acción marcada como ejecutada.')}><PlayCircle size={14} />Ejecutada</button>}
            </div></td></tr>) })}</tbody></table>{!lista.length && <Vacio texto="No hay acciones." />}</div>
      <Modal abierto={!!f} onCerrar={() => setF(null)} titulo="Nueva acción preventiva">
        {f && <form onSubmit={e => { e.preventDefault(); if (resultado(proponerAccion(f, user!.id), 'Acción propuesta.')) setF(null) }} className="space-y-3" noValidate>
          <div><label className="label" htmlFor="at">Tipo</label><select id="at" className="input" value={f.tipo} onChange={e => setF({ ...f, tipo: e.target.value as TipoAccion })}>{Object.entries(TIPOS).map(([k, v]) => <option key={k} value={k}>{v}</option>)}</select></div>
          <div><label className="label" htmlFor="al">Lote</label><select id="al" className="input" value={f.loteId} onChange={e => setF({ ...f, loteId: e.target.value })}><option value="">Seleccione…</option>{filas.filter(x => !x.lote.retirado).map(x => <option key={x.lote.id} value={x.lote.id}>{x.nombre} · {x.lote.codigo}</option>)}</select></div>
          {f.tipo === 'promocion' && <div><label className="label" htmlFor="ad">Descuento propuesto (%)</label><input id="ad" type="number" className="input" value={f.descuentoPct} onChange={e => setF({ ...f, descuentoPct: Number(e.target.value) })} /><p className="mt-1 text-xs text-ink-500">Es solo una propuesta; el sistema no cambia precios.</p></div>}
          <div><label className="label" htmlFor="ar">Descripción</label><textarea id="ar" rows={3} className="input" value={f.descripcion} onChange={e => setF({ ...f, descripcion: e.target.value })} /></div>
          <div className="flex justify-end gap-2"><button type="button" className="btn btn-ghost" onClick={() => setF(null)}>Cancelar</button><button className="btn btn-primary">Proponer</button></div></form>}
      </Modal>
      <Modal abierto={!!res} onCerrar={() => setRes(null)} titulo={res?.aprobar ? 'Aprobar acción' : 'Rechazar acción'} ancho="max-w-md">
        {res && <form onSubmit={e => { e.preventDefault(); if (resultado(resolverAccion(res.id, res.aprobar, res.comentario, user!.id), res.aprobar ? 'Acción aprobada.' : 'Acción rechazada.')) setRes(null) }} className="space-y-3"><label className="label" htmlFor="rc">Comentario {res.aprobar ? '(opcional)' : '(obligatorio)'}</label><textarea id="rc" rows={3} className="input" value={res.comentario} onChange={e => setRes({ ...res, comentario: e.target.value })} /><div className="flex justify-end gap-2"><button type="button" className="btn btn-ghost" onClick={() => setRes(null)}>Cancelar</button><button className={`btn ${res.aprobar ? 'btn-primary' : 'btn-danger'}`}>{res.aprobar ? 'Aprobar' : 'Rechazar'}</button></div></form>}
      </Modal>
    </div>
  )
}
