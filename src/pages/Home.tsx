import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import { AlertTriangle, ArrowRight, CalendarClock, ClipboardCheck, ClipboardList, Eye, FileBarChart, PackageCheck, PackageSearch, ScanSearch, ShieldCheck, Siren, Timer, Trash2, TrendingDown, Truck, Milk, Apple, Wheat } from 'lucide-react'
import { Reveal } from '../components/ui'
import { useAccesoPrototipo } from '../components/AccesoPrototipo'

function Flotante({ children, className, d = 0 }: { children: React.ReactNode; className: string; d?: number }) {
  return <motion.div className={`absolute card p-3 ${className}`} animate={{ y: [0, -14, 0] }} transition={{ duration: 5 + d, repeat: Infinity, ease: 'easeInOut', delay: d }} aria-hidden>{children}</motion.div>
}

function Ilustracion() {
  return (
    <div className="relative mx-auto w-full max-w-[520px] aspect-[5/4]" aria-hidden>
      <div className="absolute inset-0 rounded-[2.5rem] bg-gradient-to-br from-maxi-100 via-white to-sun-300/40" />
      <svg viewBox="0 0 500 400" className="absolute inset-0 h-full w-full">
        <rect x="40" y="120" width="420" height="200" rx="16" fill="#fff" stroke="#e7e1e2" strokeWidth="2" />
        <rect x="40" y="100" width="420" height="40" rx="12" fill="#ea680c" />
        {Array.from({ length: 8 }).map((_, i) => <rect key={i} x={40 + i * 52.5} y="100" width="26" height="40" fill="#fff" opacity=".18" />)}
        {[0, 1, 2].map(r => (
          <g key={r}>
            <rect x="62" y={170 + r * 50} width="376" height="6" rx="3" fill="#b9b0b3" />
            {Array.from({ length: 9 }).map((_, i) => <rect key={i} x={70 + i * 41} y={140 + r * 50} width="30" height="30" rx="5" fill={['#ea680c', '#ffd23f', '#ffe6d3', '#f68a3a', '#ffc400'][(i + r) % 5]} opacity={0.9} />)}
          </g>
        ))}
        <rect x="190" y="310" width="120" height="14" rx="7" fill="#e7e1e2" />
        <g transform="translate(350,265)"><path d="M0 0h18l10 45h60l12-35H24" fill="none" stroke="#1c1517" strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" /><circle cx="42" cy="62" r="7" fill="#1c1517" /><circle cx="82" cy="62" r="7" fill="#1c1517" /><rect x="34" y="14" width="22" height="22" rx="4" fill="#ffd23f" /><rect x="60" y="20" width="22" height="16" rx="4" fill="#ea680c" /></g>
      </svg>
      <Flotante className="left-0 top-6" d={0}><CalendarClock className="text-maxi-600" size={28} /></Flotante>
      <Flotante className="right-0 top-2" d={1}><Siren className="text-orange-500" size={28} /></Flotante>
      <Flotante className="left-6 bottom-2" d={0.6}><Timer className="text-sun-500" size={28} /></Flotante>
      <Flotante className="right-4 bottom-10" d={1.4}><Milk className="text-maxi-700" size={26} /></Flotante>
      <Flotante className="left-1/3 -top-3" d={2}><Apple className="text-green-600" size={26} /></Flotante>
      <Flotante className="right-1/3 bottom-0" d={0.9}><Wheat className="text-yellow-600" size={26} /></Flotante>
    </div>
  )
}

const FLUJO = [
  ['Recepción', Truck], ['Registro del lote', ClipboardList], ['Seguimiento', Eye], ['Alerta', Siren], ['Inspección', ScanSearch], ['Decisión', ClipboardCheck], ['Acción preventiva o retiro', Trash2], ['Reporte', FileBarChart],
] as const

export default function Home() {
  const { ir, modal } = useAccesoPrototipo()
  return (
    <>
      <section className="relative overflow-hidden bg-gradient-to-b from-maxi-50 to-white">
        <div className="absolute inset-0 opacity-60 pointer-events-none" style={{ backgroundImage: 'radial-gradient(#ffcba3 1px, transparent 1px)', backgroundSize: '22px 22px' }} />
        <div className="relative mx-auto grid max-w-7xl items-center gap-10 px-4 py-14 lg:grid-cols-2 lg:py-20">
          <div>
            <motion.span initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="inline-flex items-center gap-2 rounded-full bg-sun-300/60 px-3 py-1 text-xs font-bold text-ink-900"><ShieldCheck size={14} />Propuesta académica · Hipermaxi S.A.</motion.span>
            <motion.h1 initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.08 }} className="mt-4 font-display text-4xl sm:text-5xl font-extrabold tracking-tight text-ink-900 leading-[1.08]">Sistema de Trazabilidad de Lotes y Control Preventivo de <span className="text-maxi-600">Vencimientos</span></motion.h1>
            <motion.p initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.16 }} className="mt-5 text-lg text-ink-700 max-w-xl">Una propuesta tecnológica para realizar el seguimiento de productos, anticipar vencimientos y documentar acciones preventivas en Hipermaxi.</motion.p>
            <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.24 }} className="mt-8 flex flex-wrap gap-3">
              <Link to="/informe" className="btn btn-primary">Conocer el proyecto <ArrowRight size={16} /></Link>
              <Link to="/diagramas" className="btn btn-sun">Explorar diagramas</Link>
              <button className="btn btn-ghost border border-ink-200" onClick={ir}>Acceder al prototipo</button>
            </motion.div>
          </div>
          <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} transition={{ delay: 0.2 }}><Ilustracion /></motion.div>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-16">
        <Reveal><h2 className="font-display text-3xl font-extrabold text-ink-900">El problema</h2><p className="mt-2 max-w-2xl text-ink-700">Un producto que se vence sin que nadie lo note cuesta dinero y puede afectar a los clientes.</p></Reveal>
        <div className="mt-8 grid gap-4 md:grid-cols-3">
          {[[TrendingDown, 'Pérdidas evitables', 'Los productos que llegan a su fecha sin aviso terminan como merma.'], [AlertTriangle, 'Riesgo para el cliente', 'Un producto vencido en góndola afecta la confianza y la inocuidad.'], [PackageSearch, 'Sin seguimiento por lote', 'Varios lotes del mismo producto se mezclan y no se sabe cuál vence primero.']].map(([I, t, d], i) => { const Ico = I as typeof AlertTriangle; return (
            <Reveal key={String(t)} delay={i * 0.08}><div className="card p-5 h-full hover:shadow-lift transition-shadow"><div className="mb-3 grid h-11 w-11 place-items-center rounded-xl bg-maxi-100 text-maxi-700"><Ico size={22} /></div><h3 className="font-display font-bold text-ink-900">{String(t)}</h3><p className="mt-1 text-sm text-ink-700">{String(d)}</p></div></Reveal>) })}
        </div>
      </section>

      <section className="bg-maxi-50/70 py-16">
        <div className="mx-auto max-w-7xl px-4 grid gap-10 lg:grid-cols-2 items-center">
          <Reveal><h2 className="font-display text-3xl font-extrabold text-ink-900">La solución</h2><p className="mt-3 text-ink-700">Un sistema que registra cada lote con su fecha, calcula los días restantes, avisa cuando se acerca el límite y deja constancia de cada inspección, decisión y retiro.</p>
            <ul className="mt-5 space-y-2 text-sm text-ink-700">{['Registro de lotes con ordenamiento FEFO', 'Alertas por umbrales configurables, sin duplicados', 'Inspecciones con evidencia', 'Acciones con aprobación y retiros con acta', 'Reportes e historial de auditoría'].map(x => <li key={x} className="flex gap-2"><PackageCheck size={18} className="text-maxi-600 shrink-0" />{x}</li>)}</ul></Reveal>
          <Reveal delay={0.1}><div className="card p-6"><div className="text-sm font-semibold text-ink-500">Ejemplo de un lote</div><div className="mt-3 flex items-center justify-between"><div><div className="font-display text-xl font-bold">Yogur natural 1 L</div><div className="text-sm text-ink-500">Lote YF-2611A · 48 unidades</div></div><span className="rounded-full bg-orange-100 px-3 py-1 text-xs font-bold text-orange-700">Inspección prioritaria</span></div><div className="mt-5 h-3 rounded-full bg-ink-100 overflow-hidden"><motion.div className="h-full rounded-full bg-gradient-to-r from-green-500 via-yellow-400 to-maxi-600" initial={{ width: 0 }} whileInView={{ width: '88%' }} viewport={{ once: true }} transition={{ duration: 1.2 }} /></div><div className="mt-2 flex justify-between text-xs text-ink-500"><span>Recepción</span><span>Faltan 5 días</span></div></div></Reveal>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-16">
        <Reveal><h2 className="font-display text-3xl font-extrabold text-ink-900">Beneficios</h2></Reveal>
        <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {[['Menos merma', 'Se actúa antes de que el producto se pierda.'], ['Más seguridad', 'Los lotes vencidos se bloquean y no se venden.'], ['Decisiones con respaldo', 'Cada acción queda con responsable y fecha.'], ['Información al instante', 'Tablero y reportes siempre actualizados.']].map(([t, d], i) => (
            <Reveal key={t} delay={i * 0.07}><motion.div whileHover={{ y: -4 }} className="card p-5 h-full border-t-4 border-maxi-600"><h3 className="font-display font-bold">{t}</h3><p className="mt-1 text-sm text-ink-700">{d}</p></motion.div></Reveal>))}
        </div>
      </section>

      <section className="bg-ink-900 py-16 text-white">
        <div className="mx-auto max-w-7xl px-4">
          <Reveal><h2 className="font-display text-3xl font-extrabold">Así funciona el flujo</h2><p className="mt-2 text-ink-300">De la recepción del lote hasta el reporte.</p></Reveal>
          <ol className="mt-10 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {FLUJO.map(([t, I], i) => (
              <motion.li key={t} initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: i * 0.09 }} className="relative rounded-2xl bg-white/5 p-4 ring-1 ring-white/10">
                <div className="flex items-center gap-3"><span className="grid h-10 w-10 place-items-center rounded-xl bg-maxi-600"><I size={20} /></span><span className="text-xs font-bold text-sun-400">Paso {i + 1}</span></div>
                <div className="mt-3 font-semibold">{t}</div>
                {i < FLUJO.length - 1 && <ArrowRight size={16} className="absolute -right-2 top-1/2 hidden text-sun-400 lg:block" aria-hidden />}
              </motion.li>))}
          </ol>
        </div>
      </section>
      {modal}
    </>
  )
}
