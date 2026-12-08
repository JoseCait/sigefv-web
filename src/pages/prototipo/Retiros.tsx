import { useState } from 'react'
import { FileDown, Plus, Printer } from 'lucide-react'
import { useStore } from '../../lib/store'
import { useAuth } from '../../lib/auth'
import { useFilas, useNombreUsuario } from '../../lib/datos'
import { cantidadComprobada } from '../../lib/reglas'
import { fmtFecha } from '../../lib/fechas'
import { exportarActaPDF } from '../../lib/exportar'
import { SUCURSALES } from '../../data/productos'
import { Modal, Vacio, useToast } from '../../components/ui'
import type { MotivoRetiro, Retiro } from '../../lib/tipos'

const MOTIVOS: MotivoRetiro[] = ['Vencido', 'No apto en inspección', 'Envase dañado', 'Fecha ilegible', 'Decisión de calidad', 'Otro']
export default function Retiros() {
  const { estado, registrarRetiro } = useStore(); const { user, can } = useAuth(); const { resultado } = useToast(); const filas = useFilas(); const nombre = useNombreUsuario()
  const [f, setF] = useState<{ loteId: string; cantidad: number; motivo: MotivoRetiro; evidencia: string; observaciones: string } | null>(null)
  const [acta, setActa] = useState<Retiro | null>(null)
  const sel = f ? filas.find(x => x.lote.id === f.loteId) : undefined
  const comprobada = sel ? cantidadComprobada(estado, sel.lote) : 0
  const datosActa = (r: Retiro) => { const x = filas.find(y => y.lote.id === r.loteId); return { acta: r.acta, fecha: fmtFecha(r.fecha), producto: x?.nombre ?? '', lote: x?.lote.codigo ?? '', cantidad: r.cantidad, motivo: r.motivo, responsable: nombre(r.responsableId), evidencia: r.evidencia, observaciones: r.observaciones, sucursal: SUCURSALES.find(s => s.id === x?.lote.sucursalId)?.nombre ?? '' } }
  const lista = [...estado.retiros].sort((a, b) => b.ts.localeCompare(a.ts))
  return (
    <div className="space-y-4">
      <div className="card flex flex-wrap items-center gap-3 p-4"><p className="text-sm text-ink-700">Un retiro requiere inspección previa y no puede superar la cantidad comprobada.</p>{can('retiros.crear') && <button className="btn btn-primary ml-auto" onClick={() => setF({ loteId: '', cantidad: 1, motivo: 'No apto en inspección', evidencia: '', observaciones: '' })}><Plus size={16} />Registrar retiro</button>}</div>
      <div className="card overflow-x-auto"><table className="w-full"><thead><tr><th className="th">Acta</th><th className="th">Fecha</th><th className="th">Producto</th><th className="th">Lote</th><th className="th">Cant.</th><th className="th">Motivo</th><th className="th">Responsable</th><th className="th">Acta</th></tr></thead>
        <tbody>{lista.map(r => { const x = filas.find(y => y.lote.id === r.loteId); return <tr key={r.id}><td className="td font-mono text-xs">{r.acta}</td><td className="td">{fmtFecha(r.fecha)}</td><td className="td font-semibold">{x?.nombre}</td><td className="td font-mono text-xs">{x?.lote.codigo}</td><td className="td">{r.cantidad}</td><td className="td">{r.motivo}</td><td className="td">{nombre(r.responsableId)}</td><td className="td"><button className="btn btn-ghost border border-ink-200 !py-1" onClick={() => setActa(r)}>Ver acta</button></td></tr> })}</tbody></table>{!lista.length && <Vacio texto="No hay retiros registrados." />}</div>
      <Modal abierto={!!f} onCerrar={() => setF(null)} titulo="Registrar retiro">
        {f && <form onSubmit={e => { e.preventDefault(); if (resultado(registrarRetiro(f, user!.id), "Retiro registrado.")) setF(null) }} className="space-y-3" noValidate>
          <div><label className="label" htmlFor="rl">Producto y lote</label><select id="rl" className="input" value={f.loteId} onChange={e => { const x = filas.find(y => y.lote.id === e.target.value); setF({ ...f, loteId: e.target.value, cantidad: x ? Math.max(1, cantidadComprobada(estado, x.lote)) : 1, motivo: x?.estado === 'vencido' ? 'Vencido' : f.motivo }) }}><option value="">Seleccione…</option>{filas.filter(x => !x.lote.retirado && x.lote.cantidad > 0).map(x => <option key={x.lote.id} value={x.lote.id}>{x.nombre} · {x.lote.codigo} · {x.lote.cantidad} unid.</option>)}</select></div>
          {sel && <p className="rounded-lg bg-sun-300/30 p-2 text-xs">Cantidad comprobada en la última inspección: <b>{comprobada}</b>{comprobada === 0 && ' — registre primero una inspección del lote.'}</p>}
          <div className="grid grid-cols-2 gap-3"><div><label className="label" htmlFor="rq">Cantidad a retirar</label><input id="rq" type="number" min={1} className="input" value={f.cantidad} onChange={e => setF({ ...f, cantidad: Number(e.target.value) })} /></div><div><label className="label" htmlFor="rm">Motivo</label><select id="rm" className="input" value={f.motivo} onChange={e => setF({ ...f, motivo: e.target.value as MotivoRetiro })}>{MOTIVOS.map(m => <option key={m}>{m}</option>)}</select></div></div>
          <div><label className="label" htmlFor="rev">Evidencia (simulada)</label><input id="rev" className="input" placeholder="Ej.: retiro_foto.jpg" value={f.evidencia} onChange={e => setF({ ...f, evidencia: e.target.value })} /></div>
          <div><label className="label" htmlFor="rob">Observaciones</label><textarea id="rob" rows={2} className="input" value={f.observaciones} onChange={e => setF({ ...f, observaciones: e.target.value })} /></div>
          <p className="text-xs text-ink-500">Responsable: {user?.nombre}</p>
          <div className="flex justify-end gap-2"><button type="button" className="btn btn-ghost" onClick={() => setF(null)}>Cancelar</button><button className="btn btn-primary">Registrar retiro</button></div></form>}
      </Modal>
      <Modal abierto={!!acta} onCerrar={() => setActa(null)} titulo="Acta de retiro" ancho="max-w-xl">
        {acta && (() => { const d = datosActa(acta); return (<div><div className="print-area space-y-2 text-sm"><h3 className="font-display text-lg font-extrabold text-maxi-700">ACTA DE RETIRO DE PRODUCTO · {d.acta}</h3>{([['Fecha', d.fecha], ['Sucursal', d.sucursal], ['Producto', d.producto], ['Lote', d.lote], ['Cantidad retirada', String(d.cantidad)], ['Motivo', d.motivo], ['Responsable', d.responsable], ['Evidencia (simulada)', d.evidencia || '—'], ['Observaciones', d.observaciones || '—']] as [string, string][]).map(([k, v]) => <div key={k} className="flex gap-3 border-b border-ink-100 py-1"><span className="w-40 shrink-0 font-semibold">{k}</span><span>{v}</span></div>)}<div className="grid grid-cols-2 gap-10 pt-12 text-center text-xs"><div className="border-t border-ink-700 pt-1">Responsable</div><div className="border-t border-ink-700 pt-1">Supervisor</div></div><p className="pt-2 text-[11px] text-ink-500">Documento de demostración con datos ficticios.</p></div>
          <div className="no-print mt-4 flex justify-end gap-2"><button className="btn btn-ghost border border-ink-200" onClick={() => window.print()}><Printer size={16} />Imprimir</button><button className="btn btn-primary" onClick={() => exportarActaPDF(d)}><FileDown size={16} />Descargar PDF</button></div></div>) })()}
      </Modal>
    </div>
  )
}
