import { useState } from 'react'
import { Pencil, Check, Info } from 'lucide-react'
import { Reveal } from '../components/ui'

const CLAVE = 'sigefv-creditos'
const BASE = { integrantes: 'Torrez Fernandez Carlos Daniel.\nCoronel Quisbert Fernando Jose\nGonzales Condori Heynar Alan', docente: 'Miguel Cotaña Mier', carrera: 'Informatica', institucion: 'Universidad Mayor de San Andres' }
const TECNO = ['React 18', 'TypeScript', 'Vite', 'Tailwind CSS', 'Framer Motion', 'Lucide React', 'Recharts', 'Mermaid', 'jsPDF y xlsx (exportación)', 'LocalStorage (persistencia)']

export default function Acerca() {
  const [c, setC] = useState(() => { try { return { ...BASE, ...JSON.parse(localStorage.getItem(CLAVE) ?? '{}') } } catch { return BASE } })
  const [edit, setEdit] = useState(false)
  const guardar = () => { setEdit(false); try { localStorage.setItem(CLAVE, JSON.stringify(c)) } catch { /* ignorar */ } }
  const F = ({ k, t, multi }: { k: keyof typeof BASE; t: string; multi?: boolean }) => (
    <div><div className="text-xs font-semibold uppercase tracking-wide text-ink-500">{t}</div>
      {edit ? (multi ? <textarea className="input mt-1" rows={3} value={c[k]} onChange={e => setC({ ...c, [k]: e.target.value })} /> : <input className="input mt-1" value={c[k]} onChange={e => setC({ ...c, [k]: e.target.value })} />)
        : <div className="mt-0.5 whitespace-pre-line font-medium text-ink-900">{c[k]}</div>}</div>)
  return (
    <div className="mx-auto max-w-5xl px-4 py-12">
      <Reveal><h1 className="font-display text-4xl font-extrabold">Acerca del proyecto</h1></Reveal>
      <div className="mt-8 grid gap-5 md:grid-cols-2">
        <Reveal><div className="card p-6 h-full space-y-4">
          <div><div className="text-xs font-semibold uppercase tracking-wide text-ink-500">Proyecto</div><div className="font-display text-lg font-bold">Sistema de Trazabilidad de Lotes y Control Preventivo de Vencimientos</div></div>
          <div><div className="text-xs font-semibold uppercase tracking-wide text-ink-500">Asignatura</div>Análisis y Diseño de Sistemas</div>
          <div><div className="text-xs font-semibold uppercase tracking-wide text-ink-500">Empresa de referencia</div>Hipermaxi S.A.</div>
          <div><div className="text-xs font-semibold uppercase tracking-wide text-ink-500">Lugar y fecha</div>La Paz, Bolivia · diciembre de 2026</div>
        </div></Reveal>
        <Reveal delay={0.08}><div className="card p-6 h-full space-y-4">
          <div className="flex items-center justify-between"><h2 className="font-display font-bold">Créditos académicos</h2>
            <button className="btn btn-ghost" onClick={() => (edit ? guardar() : setEdit(true))}>{edit ? <><Check size={16} />Guardar</> : <><Pencil size={16} />Editar</>}</button></div>
          <F k="integrantes" t="Integrantes" multi /><F k="docente" t="Docente" /><F k="carrera" t="Carrera" /><F k="institucion" t="Institución" />
        </div></Reveal>
        <Reveal><div className="card p-6 h-full"><h2 className="font-display font-bold">Objetivo general</h2><p className="mt-2 text-ink-700">Diseñar un sistema que permita realizar el seguimiento de productos por lote, anticipar sus vencimientos y documentar las acciones preventivas adoptadas.</p></div></Reveal>
        <Reveal delay={0.08}><div className="card p-6 h-full"><h2 className="font-display font-bold">Alcance</h2><p className="mt-2 text-ink-700">Análisis y diseño estructurado y orientado a objetos, más un prototipo funcional en el navegador con datos ficticios, roles simulados y persistencia local.</p></div></Reveal>
      </div>
      <Reveal><div className="mt-5 card p-6"><h2 className="font-display font-bold">Tecnologías</h2><div className="mt-3 flex flex-wrap gap-2">{TECNO.map(t => <span key={t} className="rounded-full bg-maxi-50 px-3 py-1 text-sm font-medium text-maxi-800">{t}</span>)}</div></div></Reveal>
      <Reveal><div className="mt-5 flex gap-3 rounded-2xl border border-sun-400 bg-sun-300/30 p-5 text-sm text-ink-900"><Info className="shrink-0 text-maxi-700" /><p>Esta es una <strong>propuesta académica</strong>. Para aplicarse en la empresa requiere validación con una sucursal autorizada. Los datos son ficticios y el inicio de sesión es una simulación: no ofrece seguridad real.</p></div></Reveal>
    </div>
  )
}
