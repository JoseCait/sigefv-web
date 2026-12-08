import { useRef, useState } from 'react'
import { Link, Navigate, useParams } from 'react-router-dom'
import { ArrowLeft, Download, Maximize2, ZoomIn, ZoomOut } from 'lucide-react'
import { DIAGRAMAS } from '../data/diagramas'
import { Mermaid } from '../components/Mermaid'
import { Modal, Reveal } from '../components/ui'
import { iconoDiagrama } from '../components/Navbar'

export function Galeria() {
  return (
    <div className="mx-auto max-w-7xl px-4 py-12">
      <Reveal><h1 className="font-display text-4xl font-extrabold">Diagramas del sistema</h1><p className="mt-2 max-w-2xl text-ink-700">Diez diagramas que explican el sistema desde distintos ángulos. Toque uno para verlo en detalle.</p></Reveal>
      <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {DIAGRAMAS.map((d, i) => { const I = iconoDiagrama(d.slug); return (
          <Reveal key={d.slug} delay={(i % 3) * 0.06}><Link to={`/diagramas/${d.slug}`} className="card group flex h-full flex-col p-5 transition hover:-translate-y-1 hover:shadow-lift">
            <div className="mb-3 grid h-12 w-12 place-items-center rounded-xl bg-maxi-100 text-maxi-700 transition group-hover:bg-maxi-600 group-hover:text-white"><I size={24} /></div>
            <div className="text-xs font-bold text-maxi-600">DIAGRAMA {i + 1}</div><h2 className="font-display font-bold leading-snug">{d.titulo}</h2><p className="mt-2 line-clamp-3 text-sm text-ink-700">{d.descripcion}</p></Link></Reveal>) })}
      </div>
    </div>
  )
}

export function Detalle() {
  const { slug } = useParams()
  const idx = DIAGRAMAS.findIndex(d => d.slug === slug)
  const [v, setV] = useState(0); const [grande, setGrande] = useState(false); const [zoom, setZoom] = useState(1)
  const svgs = useRef<Record<string, string>>({})
  if (idx < 0) return <Navigate to="/diagramas" replace />
  const d = DIAGRAMAS[idx]; const vari = d.variantes[Math.min(v, d.variantes.length - 1)]
  const descargar = () => {
    const s = svgs.current[vari.codigo]; if (!s) return
    const blob = new Blob([s.includes('xmlns=') ? s : s.replace('<svg', '<svg xmlns="http://www.w3.org/2000/svg"')], { type: 'image/svg+xml' })
    const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = `${d.slug}${d.variantes.length > 1 ? '-' + (v + 1) : ''}.svg`; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 500)
  }
  return (
    <div className="mx-auto max-w-6xl px-4 py-10">
      <Link to="/diagramas" className="inline-flex items-center gap-1 text-sm font-semibold text-maxi-700 hover:underline"><ArrowLeft size={16} />Volver a los diagramas</Link>
      <h1 className="mt-3 font-display text-3xl font-extrabold">{d.titulo}</h1>
      <p className="mt-2 max-w-3xl text-ink-700">{d.descripcion}</p>
      {d.variantes.length > 1 && <div className="mt-4 flex gap-2" role="tablist">{d.variantes.map((x, i) => <button key={x.titulo} role="tab" aria-selected={v === i} onClick={() => setV(i)} className={`btn ${v === i ? 'btn-primary' : 'btn-ghost border border-ink-200'}`}>{x.titulo}</button>)}</div>}
      <div className="card mt-5 p-4">
        <div className="mb-3 flex flex-wrap justify-end gap-2 no-print">
          <button className="btn btn-ghost border border-ink-200" onClick={() => setGrande(true)}><Maximize2 size={16} />Ampliar</button>
          <button className="btn btn-primary" onClick={descargar}><Download size={16} />Descargar SVG</button>
        </div>
        <div className="overflow-auto rounded-lg bg-ink-50 p-3"><Mermaid key={vari.codigo} codigo={vari.codigo} onSvg={s => { svgs.current[vari.codigo] = s }} /></div>
      </div>
      <div className="mt-6 grid gap-5 lg:grid-cols-[2fr_1fr]">
        <div className="card p-5"><h2 className="font-display font-bold">Qué contiene</h2><dl className="mt-3 space-y-3">{d.componentes.map(c => <div key={c.nombre}><dt className="text-sm font-bold text-maxi-700">{c.nombre}</dt><dd className="text-sm text-ink-700">{c.detalle}</dd></div>)}</dl></div>
        <div className="card border-l-4 border-sun-500 bg-sun-300/20 p-5"><h2 className="font-display font-bold">Ejemplo práctico</h2><p className="mt-2 text-sm text-ink-900">{d.ejemplo}</p></div>
      </div>
      <div className="mt-6 flex justify-between text-sm font-semibold">
        {idx > 0 ? <Link className="text-maxi-700 hover:underline" to={`/diagramas/${DIAGRAMAS[idx - 1].slug}`}>← {DIAGRAMAS[idx - 1].corto}</Link> : <span />}
        {idx < DIAGRAMAS.length - 1 ? <Link className="text-maxi-700 hover:underline" to={`/diagramas/${DIAGRAMAS[idx + 1].slug}`}>{DIAGRAMAS[idx + 1].corto} →</Link> : <span />}
      </div>
      <Modal abierto={grande} onCerrar={() => { setGrande(false); setZoom(1) }} titulo={vari.titulo} ancho="max-w-[96vw]">
        <div className="mb-3 flex gap-2"><button className="btn btn-ghost border border-ink-200" aria-label="Alejar" onClick={() => setZoom(z => Math.max(0.4, z - 0.2))}><ZoomOut size={16} /></button><button className="btn btn-ghost border border-ink-200" aria-label="Acercar" onClick={() => setZoom(z => Math.min(3, z + 0.2))}><ZoomIn size={16} /></button><span className="self-center text-sm text-ink-500">{Math.round(zoom * 100)}%</span></div>
        <div className="max-h-[72vh] overflow-auto rounded-lg bg-ink-50 p-3"><div style={{ width: `${zoom * 100}%`, minWidth: 'min-content' }}><Mermaid codigo={vari.codigo} /></div></div>
      </Modal>
    </div>
  )
}
