import { useState } from 'react'
import { useStore } from '../../lib/store'
import { useAuth } from '../../lib/auth'
import { useFilas, useNombreUsuario } from '../../lib/datos'
import { ETIQUETA_ALERTA } from '../../lib/reglas'
import { fmtFecha, textoDias } from '../../lib/fechas'
import { Etiqueta, Modal, Vacio, useToast } from '../../components/ui'

export default function Alertas() {
  const { estado, atenderAlerta, reasignarAlerta } = useStore(); const { user, can } = useAuth(); const { resultado } = useToast(); const filas = useFilas(); const nombre = useNombreUsuario()
  const [est, setEst] = useState('abierta'); const [pri, setPri] = useState(''); const [soloMias, setSoloMias] = useState(false)
  const [aten, setAten] = useState<{ id: string; nota: string } | null>(null)
  const lista = estado.alertas.filter(a => (!est || a.estado === est) && (!pri || a.prioridad === pri) && (!soloMias || a.responsableId === user?.id)).sort((a, b) => b.fecha.localeCompare(a.fecha))
  const encargados = estado.usuarios.filter(u => u.rol === 'encargado' && u.activo)
  return (
    <div className="space-y-4">
      <div className="card flex flex-wrap items-end gap-3 p-4">
        <div><label className="label" htmlFor="ae">Estado</label><select id="ae" className="input" value={est} onChange={e => setEst(e.target.value)}><option value="">Todos</option><option value="abierta">Pendientes</option><option value="atendida">Atendidas</option><option value="superada">Superadas</option></select></div>
        <div><label className="label" htmlFor="ap">Prioridad</label><select id="ap" className="input" value={pri} onChange={e => setPri(e.target.value)}><option value="">Todas</option><option value="critica">Crítica</option><option value="alta">Alta</option><option value="media">Media</option></select></div>
        <label className="flex items-center gap-2 pb-2 text-sm"><input type="checkbox" checked={soloMias} onChange={e => setSoloMias(e.target.checked)} />Solo mis alertas</label>
        <p className="ml-auto max-w-sm text-xs text-ink-500">Las alertas se generan solas según las fechas y los umbrales, y no se duplican.</p>
      </div>
      <div className="card overflow-x-auto"><table className="w-full"><thead><tr><th className="th">Tipo</th><th className="th">Producto</th><th className="th">Lote</th><th className="th">Vence</th><th className="th">Días</th><th className="th">Prioridad</th><th className="th">Responsable</th><th className="th">Estado</th><th className="th">Acciones</th></tr></thead>
        <tbody>{lista.map(a => { const f = filas.find(x => x.lote.id === a.loteId); return (
          <tr key={a.id}><td className="td">{ETIQUETA_ALERTA[a.tipo]}</td><td className="td font-semibold">{f?.nombre}</td><td className="td font-mono text-xs">{f?.lote.codigo}</td><td className="td">{f?.lote.requiereRevision ? '—' : fmtFecha(f?.lote.vencimiento)}</td><td className="td">{f && !f.lote.requiereRevision ? textoDias(f.dias) : '—'}</td>
            <td className="td"><Etiqueta tono={a.prioridad === 'critica' ? 'rojo' : a.prioridad === 'alta' ? 'naranja' : 'amarillo'}>{a.prioridad}</Etiqueta></td>
            <td className="td">{a.estado === 'abierta' && can('alertas.gestionar') ? <select aria-label="Reasignar responsable" className="input !py-1 text-xs" value={a.responsableId} onChange={e => resultado(reasignarAlerta(a.id, e.target.value, user!.id), 'Alerta reasignada.')}>{encargados.map(u => <option key={u.id} value={u.id}>{u.nombre}</option>)}{!encargados.some(u => u.id === a.responsableId) && <option value={a.responsableId}>{nombre(a.responsableId)}</option>}</select> : nombre(a.responsableId)}</td>
            <td className="td"><Etiqueta tono={a.estado === 'abierta' ? 'rojo' : a.estado === 'atendida' ? 'verde' : 'gris'}>{a.estado === 'abierta' ? 'Pendiente' : a.estado}</Etiqueta></td>
            <td className="td">{a.estado === 'abierta' && can('alertas.gestionar') && <button className="btn btn-ghost border border-ink-200 !py-1" onClick={() => setAten({ id: a.id, nota: '' })}>Marcar atendida</button>}{a.nota && <div className="text-[11px] text-ink-500">{a.nota}</div>}</td></tr>) })}</tbody></table>{!lista.length && <Vacio texto="No hay alertas con esos filtros." />}</div>
      <Modal abierto={!!aten} onCerrar={() => setAten(null)} titulo="Marcar alerta como atendida" ancho="max-w-md">
        {aten && <form onSubmit={e => { e.preventDefault(); if (resultado(atenderAlerta(aten.id, aten.nota, user!.id), 'Alerta atendida.')) setAten(null) }} className="space-y-3"><textarea className="input" rows={3} aria-label="Nota" placeholder="Describa qué se hizo" value={aten.nota} onChange={e => setAten({ ...aten, nota: e.target.value })} /><div className="flex justify-end gap-2"><button type="button" className="btn btn-ghost" onClick={() => setAten(null)}>Cancelar</button><button className="btn btn-primary">Guardar</button></div></form>}
      </Modal>
    </div>
  )
}
