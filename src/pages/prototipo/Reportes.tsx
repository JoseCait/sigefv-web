import { useMemo, useState } from 'react'
import { Bar, BarChart, CartesianGrid, Cell, Pie, PieChart, ResponsiveContainer, Tooltip as RT, XAxis, YAxis, Legend } from 'recharts'
import { FileDown, FileSpreadsheet } from 'lucide-react'
import { useStore } from '../../lib/store'
import { useAuth } from '../../lib/auth'
import { useFilas, useNombreUsuario } from '../../lib/datos'
import { ETIQUETA_ALERTA, ETIQUETA_ESTADO } from '../../lib/reglas'
import { fmtFecha } from '../../lib/fechas'
import { exportarExcel, exportarPDF } from '../../lib/exportar'
import { CATEGORIAS } from '../../data/productos'
import { Vacio } from '../../components/ui'

type Tipo = 'productos' | 'proximos' | 'vencidos' | 'alertas' | 'inspecciones' | 'retiros' | 'motivos'
const TODOS: { k: Tipo; t: string; completo: boolean }[] = [
  { k: 'productos', t: 'Productos registrados', completo: false }, { k: 'proximos', t: 'Lotes próximos a vencer', completo: false }, { k: 'vencidos', t: 'Lotes vencidos', completo: false },
  { k: 'alertas', t: 'Alertas atendidas', completo: false }, { k: 'inspecciones', t: 'Inspecciones realizadas', completo: true }, { k: 'retiros', t: 'Cantidades retiradas', completo: true }, { k: 'motivos', t: 'Motivos de retiro', completo: true },
]
const COLORES = ['#ea680c', '#ffc400', '#f97316', '#6f6468', '#f68a3a', '#16a34a']

export default function Reportes() {
  const { estado } = useStore(); const { can } = useAuth(); const filas = useFilas(); const nombre = useNombreUsuario()
  const disp = TODOS.filter(t => !t.completo || can('reportes.completos'))
  const [tipo, setTipo] = useState<Tipo>(disp[0].k); const [cat, setCat] = useState(''); const [desde, setDesde] = useState(''); const [hasta, setHasta] = useState('')
  const enRango = (f: string) => (!desde || f >= desde) && (!hasta || f <= hasta)
  const { cab, filasT, grafico } = useMemo(() => {
    const porCat = (loteId: string) => !cat || filas.find(x => x.lote.id === loteId)?.categoria === cat
    const dato = (id: string) => filas.find(x => x.lote.id === id)
    let cab: string[] = []; let out: (string | number)[][] = []; let graf: { n: string; v: number }[] = []
    if (tipo === 'productos') {
      const ps = estado.productos.filter(p => !cat || p.categoria === cat); cab = ['Código', 'Producto', 'Categoría', 'Unidad', 'Estado', 'Lotes']
      out = ps.map(p => [p.codigo, p.nombre, p.categoria, p.unidad, p.estado, estado.lotes.filter(l => l.productoId === p.id).length])
      graf = CATEGORIAS.map(c => ({ n: c, v: ps.filter(p => p.categoria === c).length })).filter(x => x.v)
    } else if (tipo === 'proximos' || tipo === 'vencidos') {
      const l = filas.filter(f => (cat ? f.categoria === cat : true) && (tipo === 'vencidos' ? f.estado === 'vencido' : (f.estado === 'proximo' || f.estado === 'prioritario')) && enRango(f.lote.vencimiento))
      cab = ['Producto', 'Lote', 'Vencimiento', 'Días', 'Cantidad', 'Ubicación', 'Estado']; out = l.map(f => [f.nombre, f.lote.codigo, fmtFecha(f.lote.vencimiento), f.dias, f.lote.cantidad, f.lote.ubicacion, ETIQUETA_ESTADO[f.estado]])
      graf = CATEGORIAS.map(c => ({ n: c, v: l.filter(f => f.categoria === c).length })).filter(x => x.v)
    } else if (tipo === 'alertas') {
      const a = estado.alertas.filter(x => x.estado === 'atendida' && porCat(x.loteId) && enRango(x.fechaCierre ?? x.fecha)); cab = ['Alerta', 'Tipo', 'Producto', 'Lote', 'Prioridad', 'Responsable', 'Cierre', 'Nota']
      out = a.map(x => [x.id, ETIQUETA_ALERTA[x.tipo], dato(x.loteId)?.nombre ?? '', dato(x.loteId)?.lote.codigo ?? '', x.prioridad, nombre(x.responsableId), fmtFecha(x.fechaCierre), x.nota ?? ''])
      graf = (Object.keys(ETIQUETA_ALERTA) as (keyof typeof ETIQUETA_ALERTA)[]).map(k => ({ n: ETIQUETA_ALERTA[k], v: a.filter(x => x.tipo === k).length })).filter(x => x.v)
    } else if (tipo === 'inspecciones') {
      const i = estado.inspecciones.filter(x => porCat(x.loteId) && enRango(x.fecha)); cab = ['Fecha', 'Producto', 'Lote', 'Condición', 'Cant. observada', 'Responsable', 'Observaciones']
      out = i.map(x => [fmtFecha(x.fecha), dato(x.loteId)?.nombre ?? '', dato(x.loteId)?.lote.codigo ?? '', x.condicion, x.cantidadObservada, nombre(x.responsableId), x.observaciones])
      graf = ['apto', 'no_apto', 'pendiente'].map(c => ({ n: c, v: i.filter(x => x.condicion === c).length })).filter(x => x.v)
    } else if (tipo === 'retiros') {
      const r = estado.retiros.filter(x => porCat(x.loteId) && enRango(x.fecha)); cab = ['Acta', 'Fecha', 'Producto', 'Lote', 'Cantidad', 'Motivo', 'Responsable']
      out = r.map(x => [x.acta, fmtFecha(x.fecha), dato(x.loteId)?.nombre ?? '', dato(x.loteId)?.lote.codigo ?? '', x.cantidad, x.motivo, nombre(x.responsableId)])
      graf = r.map(x => ({ n: dato(x.loteId)?.nombre ?? x.loteId, v: x.cantidad }))
    } else {
      const r = estado.retiros.filter(x => porCat(x.loteId) && enRango(x.fecha)); cab = ['Motivo', 'Retiros', 'Unidades']
      const ms = [...new Set(r.map(x => x.motivo))]; out = ms.map(m => [m, r.filter(x => x.motivo === m).length, r.filter(x => x.motivo === m).reduce((s, x) => s + x.cantidad, 0)])
      graf = ms.map(m => ({ n: m, v: r.filter(x => x.motivo === m).reduce((s, x) => s + x.cantidad, 0) }))
    }
    return { cab, filasT: out, grafico: graf }
  }, [tipo, cat, desde, hasta, estado, filas, nombre])
  const titulo = TODOS.find(t => t.k === tipo)!.t
  const pie = tipo === 'inspecciones' || tipo === 'motivos' || tipo === 'alertas'
  return (
    <div className="space-y-4">
      <div className="card flex flex-wrap items-end gap-3 p-4">
        <div><label className="label" htmlFor="rt">Reporte</label><select id="rt" className="input" value={tipo} onChange={e => setTipo(e.target.value as Tipo)}>{disp.map(t => <option key={t.k} value={t.k}>{t.t}</option>)}</select></div>
        <div><label className="label" htmlFor="rc">Categoría</label><select id="rc" className="input" value={cat} onChange={e => setCat(e.target.value)}><option value="">Todas</option>{CATEGORIAS.map(c => <option key={c}>{c}</option>)}</select></div>
        {tipo !== 'productos' && <><div><label className="label" htmlFor="rd">Desde</label><input id="rd" type="date" className="input" value={desde} onChange={e => setDesde(e.target.value)} /></div><div><label className="label" htmlFor="rh">Hasta</label><input id="rh" type="date" className="input" value={hasta} onChange={e => setHasta(e.target.value)} /></div></>}
        <div className="ml-auto flex gap-2"><button className="btn btn-ghost border border-ink-200" disabled={!filasT.length} onClick={() => exportarPDF(titulo, cab, filasT, `reporte-${tipo}`)}><FileDown size={16} />PDF</button><button className="btn btn-primary" disabled={!filasT.length} onClick={() => exportarExcel(titulo, cab, filasT, `reporte-${tipo}`)}><FileSpreadsheet size={16} />Excel</button></div>
      </div>
      <div className="grid gap-4 xl:grid-cols-[1fr_380px]">
        <div className="card overflow-x-auto"><div className="border-b border-ink-100 px-4 py-3 font-display font-bold">{titulo} <span className="text-sm font-normal text-ink-500">({filasT.length} registros)</span></div><table className="w-full"><thead><tr>{cab.map(c => <th key={c} className="th">{c}</th>)}</tr></thead><tbody>{filasT.map((f, i) => <tr key={i}>{f.map((c, j) => <td key={j} className="td">{c}</td>)}</tr>)}</tbody></table>{!filasT.length && <Vacio texto="Sin registros con esos filtros." />}</div>
        <div className="card p-5"><h2 className="font-display font-bold">Gráfico</h2>{grafico.length ? <div className="h-72"><ResponsiveContainer>{pie ? <PieChart><Pie data={grafico} dataKey="v" nameKey="n" outerRadius={90}>{grafico.map((_, i) => <Cell key={i} fill={COLORES[i % COLORES.length]} />)}</Pie><RT /><Legend /></PieChart> : <BarChart data={grafico} layout="vertical" margin={{ left: 30 }}><CartesianGrid strokeDasharray="3 3" horizontal={false} /><XAxis type="number" allowDecimals={false} /><YAxis type="category" dataKey="n" width={110} tick={{ fontSize: 10 }} /><RT /><Bar dataKey="v" name="Cantidad" fill="#ea680c" radius={[0, 6, 6, 0]} /></BarChart>}</ResponsiveContainer></div> : <Vacio texto="Sin datos para graficar." />}</div>
      </div>
    </div>
  )
}
