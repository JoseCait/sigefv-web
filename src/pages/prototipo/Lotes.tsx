import { useState } from 'react'
import { Lock, Pencil, Plus, Search, Unlock, CalendarCheck } from 'lucide-react'
import { useStore } from '../../lib/store'
import { useAuth } from '../../lib/auth'
import { useFilas, type FilaLote } from '../../lib/datos'
import { ETIQUETA_ESTADO } from '../../lib/reglas'
import { fmtFecha, textoDias } from '../../lib/fechas'
import { SUCURSALES } from '../../data/productos'
import { Badge, Modal, Vacio, useToast } from '../../components/ui'
import type { EstadoLote } from '../../lib/tipos'

interface F { id?: string; productoId: string; codigo: string; recepcion: string; vencimiento: string; cantidad: number; ubicacion: string; sucursalId: string; fechaIlegible: boolean }

export default function Lotes() {
  const { estado, hoy, guardarLote, revisarFecha, cambiarBloqueo } = useStore(); const { user, can } = useAuth(); const { resultado } = useToast(); const filas = useFilas()
  const [q, setQ] = useState(''); const [est, setEst] = useState<'' | EstadoLote>('')
  const [f, setF] = useState<F | null>(null); const [rev, setRev] = useState<{ fila: FilaLote; fecha: string } | null>(null); const [blq, setBlq] = useState<{ fila: FilaLote; motivo: string } | null>(null)
  const lista = filas.filter(x => (!est || x.estado === est) && x.lote.codigo.toLowerCase().includes(q.toLowerCase()))
  const nuevo = (): F => ({ productoId: estado.productos[0]?.id ?? '', codigo: '', recepcion: hoy, vencimiento: '', cantidad: 1, ubicacion: '', sucursalId: user?.sucursalId ?? 's1', fechaIlegible: false })
  const guardar = (e: React.FormEvent) => { e.preventDefault(); if (f && resultado(guardarLote(f, user!.id), f.id ? 'Lote actualizado.' : 'Lote registrado.')) setF(null) }
  return (
    <div className="space-y-4">
      <div className="card flex flex-wrap items-end gap-3 p-4">
        <div className="relative min-w-[200px] flex-1"><label className="label" htmlFor="bl">Buscar por código de lote</label><Search size={16} className="absolute left-3 top-[38px] text-ink-500" /><input id="bl" className="input pl-9" value={q} onChange={e => setQ(e.target.value)} /></div>
        <div><label className="label" htmlFor="el">Estado</label><select id="el" className="input" value={est} onChange={e => setEst(e.target.value as EstadoLote | '')}><option value="">Todos</option>{Object.entries(ETIQUETA_ESTADO).map(([k, v]) => <option key={k} value={k}>{v}</option>)}</select></div>
        {can('lotes.editar') && <button className="btn btn-primary" onClick={() => setF(nuevo())}><Plus size={16} />Registrar lote</button>}
      </div>
      <p className="text-xs text-ink-500">Ordenado por FEFO: el lote que vence primero aparece primero.</p>
      <div className="card overflow-x-auto"><table className="w-full"><thead><tr><th className="th">Lote</th><th className="th">Producto</th><th className="th">Recepción</th><th className="th">Vencimiento</th><th className="th">Restan</th><th className="th">Cant.</th><th className="th">Ubicación</th><th className="th">Estado</th><th className="th">Acciones</th></tr></thead>
        <tbody>{lista.map(x => <tr key={x.lote.id} className="hover:bg-maxi-50/40"><td className="td font-mono text-xs">{x.lote.codigo}</td><td className="td font-semibold">{x.nombre}</td><td className="td">{fmtFecha(x.lote.recepcion)}</td><td className="td">{x.lote.requiereRevision ? <span className="text-maxi-700">Ilegible</span> : fmtFecha(x.lote.vencimiento)}</td><td className="td">{textoDias(x.dias)}</td><td className="td">{x.lote.cantidad}/{x.lote.cantidadInicial}</td><td className="td">{x.lote.ubicacion}</td><td className="td"><Badge estado={x.estado} />{x.lote.motivoBloqueo && x.estado === 'bloqueado' && <div className="mt-0.5 text-[11px] text-ink-500">{x.lote.motivoBloqueo}</div>}</td>
          <td className="td"><div className="flex gap-1">
            {can('lotes.editar') && !x.lote.retirado && <button className="rounded-lg p-2 hover:bg-ink-100" aria-label={`Modificar lote ${x.lote.codigo}`} onClick={() => setF({ id: x.lote.id, productoId: x.lote.productoId, codigo: x.lote.codigo, recepcion: x.lote.recepcion, vencimiento: x.lote.vencimiento, cantidad: x.lote.cantidad, ubicacion: x.lote.ubicacion, sucursalId: x.lote.sucursalId, fechaIlegible: false })}><Pencil size={16} /></button>}
            {can('lotes.editar') && x.lote.requiereRevision && <button className="rounded-lg p-2 text-maxi-700 hover:bg-maxi-50" aria-label="Revisar fecha" title="Revisar fecha ilegible" onClick={() => setRev({ fila: x, fecha: '' })}><CalendarCheck size={16} /></button>}
            {can('lotes.bloquear') && !x.lote.retirado && x.estado !== 'vencido' && <button className="rounded-lg p-2 hover:bg-ink-100" aria-label={x.lote.bloqueado ? 'Desbloquear' : 'Bloquear'} title={x.lote.bloqueado ? 'Desbloquear' : 'Bloquear'} onClick={() => (x.lote.bloqueado ? resultado(cambiarBloqueo(x.lote.id, false, '', user!.id), 'Lote desbloqueado.') : setBlq({ fila: x, motivo: '' }))}>{x.lote.bloqueado ? <Unlock size={16} /> : <Lock size={16} />}</button>}
          </div></td></tr>)}</tbody></table>{!lista.length && <Vacio texto="No hay lotes con esos criterios." />}</div>
      <Modal abierto={!!f} onCerrar={() => setF(null)} titulo={f?.id ? 'Modificar lote' : 'Registrar lote'}>
        {f && <form onSubmit={guardar} className="space-y-3">
          <div><label className="label" htmlFor="lp">Producto</label><select id="lp" className="input" disabled={!!f.id} value={f.productoId} onChange={e => setF({ ...f, productoId: e.target.value })}>{estado.productos.filter(p => p.estado === 'activo').map(p => <option key={p.id} value={p.id}>{p.nombre}</option>)}</select></div>
          <div className="grid grid-cols-2 gap-3"><div><label className="label" htmlFor="lc">Código de lote</label><input id="lc" className="input" value={f.codigo} onChange={e => setF({ ...f, codigo: e.target.value })} /></div><div><label className="label" htmlFor="lq">Cantidad</label><input id="lq" type="number" min={1} className="input" value={f.cantidad} onChange={e => setF({ ...f, cantidad: Number(e.target.value) })} /></div></div>
          <div className="grid grid-cols-2 gap-3"><div><label className="label" htmlFor="lr">Fecha de recepción</label><input id="lr" type="date" className="input" value={f.recepcion} onChange={e => setF({ ...f, recepcion: e.target.value })} /></div><div><label className="label" htmlFor="lv">Fecha de vencimiento</label><input id="lv" type="date" className="input" disabled={f.fechaIlegible} value={f.vencimiento} onChange={e => setF({ ...f, vencimiento: e.target.value })} /></div></div>
          {!f.id && <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={f.fechaIlegible} onChange={e => setF({ ...f, fechaIlegible: e.target.checked, vencimiento: e.target.checked ? '' : f.vencimiento })} />La fecha es ilegible (el lote se registrará bloqueado hasta revisarla)</label>}
          <div className="grid grid-cols-2 gap-3"><div><label className="label" htmlFor="lu">Ubicación</label><input id="lu" className="input" placeholder="Ej.: Góndola 4" value={f.ubicacion} onChange={e => setF({ ...f, ubicacion: e.target.value })} /></div><div><label className="label" htmlFor="ls">Sucursal</label><select id="ls" className="input" value={f.sucursalId} onChange={e => setF({ ...f, sucursalId: e.target.value })}>{SUCURSALES.map(s => <option key={s.id} value={s.id}>{s.nombre}</option>)}</select></div></div>
          <div className="flex justify-end gap-2 pt-2"><button type="button" className="btn btn-ghost" onClick={() => setF(null)}>Cancelar</button><button className="btn btn-primary">Guardar</button></div></form>}
      </Modal>
      <Modal abierto={!!rev} onCerrar={() => setRev(null)} titulo="Revisar fecha de vencimiento" ancho="max-w-md">
        {rev && <form onSubmit={e => { e.preventDefault(); if (resultado(revisarFecha(rev.fila.lote.id, rev.fecha, user!.id), 'Fecha registrada.')) setRev(null) }} className="space-y-3"><p className="text-sm text-ink-700">Lote {rev.fila.lote.codigo}. Ingrese la fecha verificada físicamente.</p><input type="date" className="input" aria-label="Fecha verificada" value={rev.fecha} onChange={e => setRev({ ...rev, fecha: e.target.value })} /><div className="flex justify-end gap-2"><button type="button" className="btn btn-ghost" onClick={() => setRev(null)}>Cancelar</button><button className="btn btn-primary">Guardar fecha</button></div></form>}
      </Modal>
      <Modal abierto={!!blq} onCerrar={() => setBlq(null)} titulo="Bloquear lote" ancho="max-w-md">
        {blq && <form onSubmit={e => { e.preventDefault(); if (resultado(cambiarBloqueo(blq.fila.lote.id, true, blq.motivo, user!.id), 'Lote bloqueado.')) setBlq(null) }} className="space-y-3"><p className="text-sm text-ink-700">Lote {blq.fila.lote.codigo}: el motivo es obligatorio.</p><textarea className="input" rows={3} aria-label="Motivo del bloqueo" value={blq.motivo} onChange={e => setBlq({ ...blq, motivo: e.target.value })} /><div className="flex justify-end gap-2"><button type="button" className="btn btn-ghost" onClick={() => setBlq(null)}>Cancelar</button><button className="btn btn-danger">Bloquear</button></div></form>}
      </Modal>
    </div>
  )
}
