import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { Cell, Bar, BarChart, CartesianGrid, Pie, PieChart, ResponsiveContainer, Tooltip as RT, XAxis, YAxis, Legend } from 'recharts'
import { AlarmClock, Bell, CheckCircle2, ClipboardCheck, Package, PackageX, Skull, Tags, TimerReset } from 'lucide-react'
import { useStore } from '../../lib/store'
import { useAuth } from '../../lib/auth'
import { useFilas, useNombreUsuario } from '../../lib/datos'
import { COLOR_ESTADO, ETIQUETA_ALERTA, ETIQUETA_ESTADO } from '../../lib/reglas'
import { fmtFecha, fmtFechaHora, textoDias } from '../../lib/fechas'
import { Badge, Etiqueta, StatCard, Vacio } from '../../components/ui'
import { Calendario } from '../../components/Calendario'
import type { EstadoLote } from '../../lib/tipos'
import { CATEGORIAS } from '../../data/productos'

export default function Panel() {
  const { estado, hoy } = useStore(); const { user, can } = useAuth(); const filas = useFilas(); const nombre = useNombreUsuario()
  const [cat, setCat] = useState(''); const [est, setEst] = useState<'' | EstadoLote>(''); const [dia, setDia] = useState<string>()
  const vis = useMemo(() => filas.filter(f => (!cat || f.categoria === cat) && (!est || f.estado === est)), [filas, cat, est])
  const cuenta = (e: EstadoLote) => vis.filter(f => f.estado === e).length
  const abiertas = estado.alertas.filter(a => a.estado === 'abierta' && vis.some(f => f.lote.id === a.loteId))
  const porEstado = (['activo', 'proximo', 'prioritario', 'vencido', 'bloqueado', 'retirado'] as EstadoLote[]).map(e => ({ nombre: ETIQUETA_ESTADO[e], valor: cuenta(e), color: COLOR_ESTADO[e] })).filter(x => x.valor > 0)
  const porCat = CATEGORIAS.map(c => ({ cat: c, Alertas: abiertas.filter(a => vis.find(f => f.lote.id === a.loteId)?.categoria === c).length })).filter(x => x.Alertas > 0)
  const retirados = estado.retiros.reduce((s, r) => s + r.cantidad, 0)
  const prioritarias = abiertas.filter(a => a.prioridad !== 'media').sort((a, b) => (a.prioridad === b.prioridad ? 0 : a.prioridad === 'critica' ? -1 : 1)).slice(0, 6)
  const delDia = dia ? vis.filter(f => f.lote.vencimiento === dia) : []
  const mis = estado.alertas.filter(a => a.estado === 'abierta' && a.responsableId === user?.id)
  const reciente = estado.historial.filter(h => can('historial.todos') || h.usuarioId === user?.id).slice(0, 7)

  return (
    <div className="space-y-6">
      {can('tareas') && !can('dashboard.general') && (
        <div className="card p-5 border-l-4 border-maxi-600"><h2 className="font-display font-bold">Mis tareas pendientes</h2>
          {mis.length === 0 ? <Vacio texto="No tiene alertas asignadas." /> : <ul className="mt-3 divide-y divide-ink-100">{mis.map(a => { const f = filas.find(x => x.lote.id === a.loteId); return <li key={a.id} className="flex flex-wrap items-center justify-between gap-2 py-2 text-sm"><span><b>{f?.nombre}</b> · lote {f?.lote.codigo} · {ETIQUETA_ALERTA[a.tipo]}</span><Link className="btn btn-primary" to="/prototipo/inspecciones">Inspeccionar</Link></li> })}</ul>}</div>)}
      <div className="card flex flex-wrap items-end gap-3 p-4">
        <div><label className="label" htmlFor="fc">Categoría</label><select id="fc" className="input" value={cat} onChange={e => setCat(e.target.value)}><option value="">Todas</option>{CATEGORIAS.map(c => <option key={c}>{c}</option>)}</select></div>
        <div><label className="label" htmlFor="fe">Estado del lote</label><select id="fe" className="input" value={est} onChange={e => setEst(e.target.value as EstadoLote | '')}><option value="">Todos</option>{Object.entries(ETIQUETA_ESTADO).map(([k, v]) => <option key={k} value={k}>{v}</option>)}</select></div>
        {(cat || est) && <button className="btn btn-ghost border border-ink-200" onClick={() => { setCat(''); setEst('') }}>Quitar filtros</button>}
        <p className="ml-auto text-xs text-ink-500">Fecha de referencia: <b>{fmtFecha(hoy)}</b></p>
      </div>
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard icono={<Tags />} etiqueta="Total de productos" valor={estado.productos.filter(p => !cat || p.categoria === cat).length} />
        <StatCard icono={<Package />} etiqueta="Total de lotes" valor={vis.length} tono="gris" />
        <StatCard icono={<CheckCircle2 />} etiqueta="Lotes activos" valor={cuenta('activo')} tono="verde" />
        <StatCard icono={<AlarmClock />} etiqueta="Próximos a vencer" valor={cuenta('proximo') + cuenta('prioritario')} tono="amarillo" />
        <StatCard icono={<Skull />} etiqueta="Vencidos" valor={cuenta('vencido')} />
        <StatCard icono={<Bell />} etiqueta="Alertas pendientes" valor={abiertas.length} tono="naranja" />
        <StatCard icono={<ClipboardCheck />} etiqueta="Inspecciones realizadas" valor={estado.inspecciones.filter(i => vis.some(f => f.lote.id === i.loteId)).length} tono="gris" />
        <StatCard icono={<PackageX />} etiqueta="Productos retirados (unid.)" valor={retirados} ayuda="Suma de unidades retiradas" />
      </div>
      <div className="grid gap-4 lg:grid-cols-2">
        <div className="card p-5"><h2 className="font-display font-bold">Lotes por estado</h2>
          {porEstado.length ? <div className="h-64"><ResponsiveContainer><PieChart><Pie data={porEstado} dataKey="valor" nameKey="nombre" innerRadius={50} outerRadius={85} paddingAngle={2}>{porEstado.map(x => <Cell key={x.nombre} fill={x.color} />)}</Pie><RT /><Legend /></PieChart></ResponsiveContainer></div> : <Vacio texto="Sin datos para los filtros." />}</div>
        <div className="card p-5"><h2 className="font-display font-bold">Alertas abiertas por categoría</h2>
          {porCat.length ? <div className="h-64"><ResponsiveContainer><BarChart data={porCat} layout="vertical" margin={{ left: 30 }}><CartesianGrid strokeDasharray="3 3" horizontal={false} /><XAxis type="number" allowDecimals={false} /><YAxis type="category" dataKey="cat" width={120} tick={{ fontSize: 11 }} /><RT /><Bar dataKey="Alertas" fill="#ea680c" radius={[0, 6, 6, 0]} /></BarChart></ResponsiveContainer></div> : <Vacio texto="No hay alertas abiertas." />}</div>
      </div>
      <div className="grid gap-4 lg:grid-cols-3">
        <div className="card p-5"><h2 className="mb-2 font-display font-bold">Calendario de vencimientos</h2><Calendario filas={vis} hoy={hoy} onDia={setDia} seleccionado={dia} />
          {dia && <div className="mt-3 border-t border-ink-100 pt-3 text-sm"><b>{fmtFecha(dia)}</b>{delDia.length ? <ul className="mt-1 space-y-1">{delDia.map(f => <li key={f.lote.id} className="flex justify-between gap-2"><span>{f.nombre} · {f.lote.codigo}</span><Badge estado={f.estado} /></li>)}</ul> : <p className="text-ink-500">Ningún lote vence este día.</p>}</div>}</div>
        <div className="card p-5"><h2 className="font-display font-bold">Alertas prioritarias</h2>
          {prioritarias.length === 0 ? <Vacio texto="Sin alertas prioritarias." /> : <ul className="mt-3 space-y-2">{prioritarias.map(a => { const f = filas.find(x => x.lote.id === a.loteId); return <li key={a.id} className="rounded-lg border border-ink-200 p-2.5 text-sm"><div className="flex justify-between gap-2"><b className="truncate">{f?.nombre}</b><Etiqueta tono={a.prioridad === 'critica' ? 'rojo' : 'naranja'}>{a.prioridad}</Etiqueta></div><div className="text-xs text-ink-500">Lote {f?.lote.codigo} · {f && textoDias(f.dias)}</div></li> })}</ul>}
          <Link to="/prototipo/alertas" className="mt-3 inline-block text-sm font-semibold text-maxi-700 hover:underline">Ver todas →</Link></div>
        <div className="card p-5"><h2 className="font-display font-bold"><TimerReset className="mr-1 inline" size={18} />Actividad reciente</h2>
          <ul className="mt-3 space-y-2 text-sm">{reciente.map(h => <li key={h.id} className="border-l-2 border-maxi-200 pl-3"><div className="text-ink-900">{h.detalle}</div><div className="text-xs text-ink-500">{nombre(h.usuarioId)} · {fmtFechaHora(h.ts)}</div></li>)}{!reciente.length && <Vacio texto="Sin actividad." />}</ul></div>
      </div>
    </div>
  )
}
