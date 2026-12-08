import { useEffect, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { ChevronDown, Download, Lightbulb } from 'lucide-react'
import { INFORME } from '../data/informe'
import { Reveal } from '../components/ui'

const PDF = './informe/informe-sigefv.pdf'

export default function Informe() {
  const [cap, setCap] = useState(INFORME[0].id)
  const [abierta, setAbierta] = useState<string | null>(INFORME[0].secciones[0].id)
  const [pdf, setPdf] = useState(false)
  useEffect(() => { fetch(PDF, { method: 'HEAD' }).then(r => setPdf(r.ok && (r.headers.get('content-type') ?? '').includes('pdf'))).catch(() => setPdf(false)) }, [])
  const c = INFORME.find(x => x.id === cap)!
  return (
    <div className="mx-auto max-w-5xl px-4 py-12">
      <Reveal><div className="flex flex-wrap items-end justify-between gap-4"><div><h1 className="font-display text-4xl font-extrabold">Informe del proyecto</h1><p className="mt-2 max-w-2xl text-ink-700">El contenido del informe, explicado en lenguaje sencillo y organizado por capítulos.</p></div>
        {pdf && <a className="btn btn-primary" href={PDF} download><Download size={16} />Descargar informe en PDF</a>}</div></Reveal>
      <div className="mt-8 grid gap-3 sm:grid-cols-3" role="tablist">
        {INFORME.map(x => (
          <button key={x.id} role="tab" aria-selected={cap === x.id} onClick={() => { setCap(x.id); setAbierta(x.secciones[0].id) }} className={`rounded-2xl border p-4 text-left transition ${cap === x.id ? 'border-maxi-600 bg-maxi-600 text-white shadow-lift' : 'border-ink-200 bg-white hover:border-maxi-300'}`}>
            <div className={`text-xs font-bold ${cap === x.id ? 'text-sun-300' : 'text-maxi-600'}`}>CAPÍTULO {x.numero}</div><div className="font-display font-bold leading-snug">{x.titulo}</div></button>))}
      </div>
      <AnimatePresence mode="wait">
        <motion.div key={c.id} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}>
          <p className="mt-6 rounded-xl bg-sun-300/30 p-4 text-sm text-ink-900"><b>En breve:</b> {c.intro}</p>
          <div className="mt-4 space-y-3">
            {c.secciones.map(s => { const open = abierta === s.id; return (
              <div key={s.id} className="card overflow-hidden">
                <button className="flex w-full items-center justify-between gap-3 p-4 text-left" aria-expanded={open} onClick={() => setAbierta(open ? null : s.id)}>
                  <span><span className="mr-2 text-sm font-bold text-maxi-600">{s.id.replace('-', '.')}</span><span className="font-display font-bold">{s.titulo}</span></span>
                  <motion.span animate={{ rotate: open ? 180 : 0 }}><ChevronDown /></motion.span></button>
                <AnimatePresence initial={false}>{open && (
                  <motion.div initial={{ height: 0 }} animate={{ height: 'auto' }} exit={{ height: 0 }} className="overflow-hidden"><div className="space-y-4 border-t border-ink-200 p-4 pt-4">
                    <p className="text-ink-900">{s.resumen}</p>
                    {s.puntos && <ul className="list-disc space-y-1 pl-5 text-sm text-ink-700">{s.puntos.map(p => <li key={p}>{p}</li>)}</ul>}
                    {s.tabla && <div className="overflow-x-auto"><table className="w-full text-sm"><thead><tr>{s.tabla.cabeceras.map(h => <th key={h} className="th">{h}</th>)}</tr></thead><tbody>{s.tabla.filas.map((f, i) => <tr key={i} className="odd:bg-ink-50">{f.map((x, j) => <td key={j} className="td">{x}</td>)}</tr>)}</tbody></table></div>}
                    {s.ejemplo && <div className="flex gap-2 rounded-lg bg-maxi-50 p-3 text-sm text-maxi-900"><Lightbulb size={18} className="shrink-0 text-maxi-600" /><span><b>Ejemplo:</b> {s.ejemplo}</span></div>}
                  </div></motion.div>)}</AnimatePresence>
              </div>) })}
          </div>
        </motion.div>
      </AnimatePresence>
    </div>
  )
}
