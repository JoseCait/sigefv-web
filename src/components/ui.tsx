import { createContext, useCallback, useContext, useEffect, useRef, useState, type ReactNode } from 'react'
import { AnimatePresence, motion, useInView, useReducedMotion } from 'framer-motion'
import { CheckCircle2, AlertTriangle, Info, X, XCircle } from 'lucide-react'
import type { EstadoLote, Resultado } from '../lib/tipos'
import { COLOR_ESTADO, ETIQUETA_ESTADO } from '../lib/reglas'

export function Reveal({ children, delay = 0, className = '' }: { children: ReactNode; delay?: number; className?: string }) {
  return <motion.div className={className} initial={{ opacity: 0, y: 24 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, margin: '-60px' }} transition={{ duration: 0.5, delay }}>{children}</motion.div>
}

export function Counter({ to, className = '' }: { to: number; className?: string }) {
  const ref = useRef<HTMLSpanElement>(null)
  const vis = useInView(ref, { once: true })
  const reduce = useReducedMotion()
  const [n, setN] = useState(reduce ? to : 0)
  useEffect(() => {
    if (reduce) { setN(to); return }
    if (!vis) return
    let raf = 0; const t0 = performance.now(); const dur = 900
    const paso = (t: number) => { const p = Math.min(1, (t - t0) / dur); setN(Math.round(to * (1 - Math.pow(1 - p, 3)))); if (p < 1) raf = requestAnimationFrame(paso) }
    raf = requestAnimationFrame(paso); return () => cancelAnimationFrame(raf)
  }, [vis, to, reduce])
  return <span ref={ref} className={className}>{n}</span>
}

export function Modal({ abierto, onCerrar, titulo, children, ancho = 'max-w-lg', cerrable = true }: { abierto: boolean; onCerrar: () => void; titulo?: string; children: ReactNode; ancho?: string; cerrable?: boolean }) {
  useEffect(() => {
    if (!abierto || !cerrable) return
    const f = (e: KeyboardEvent) => { if (e.key === 'Escape') onCerrar() }
    window.addEventListener('keydown', f); return () => window.removeEventListener('keydown', f)
  }, [abierto, onCerrar, cerrable])
  return (
    <AnimatePresence>
      {abierto && (
        <motion.div className="fixed inset-0 z-[70] flex items-center justify-center p-4 bg-ink-900/55 backdrop-blur-sm no-print" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onMouseDown={e => { if (cerrable && e.target === e.currentTarget) onCerrar() }}>
          <motion.div role="dialog" aria-modal="true" aria-label={titulo} className={`card w-full ${ancho} max-h-[90vh] overflow-auto p-6`} initial={{ scale: 0.94, y: 16 }} animate={{ scale: 1, y: 0 }} exit={{ scale: 0.96, opacity: 0 }}>
            {titulo && <div className="flex items-start justify-between gap-3 mb-4"><h2 className="font-display text-xl font-bold text-ink-900">{titulo}</h2>{cerrable && <button aria-label="Cerrar" onClick={onCerrar} className="p-1 rounded hover:bg-ink-100"><X size={18} /></button>}</div>}
            {children}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}

type Toast = { id: number; tipo: 'ok' | 'error' | 'info'; texto: string }
const ToastCtx = createContext<{ notificar: (t: Toast['tipo'], texto: string) => void; resultado: (r: Resultado, okTexto?: string) => boolean } | null>(null)
export function ToastProvider({ children }: { children: ReactNode }) {
  const [lista, setLista] = useState<Toast[]>([])
  const notificar = useCallback((tipo: Toast['tipo'], texto: string) => {
    const id = Date.now() + Math.random()
    setLista(l => [...l, { id, tipo, texto }])
    setTimeout(() => setLista(l => l.filter(x => x.id !== id)), tipo === 'error' ? 6000 : 3800)
  }, [])
  const resultado = useCallback((r: Resultado, okTexto?: string) => {
    if (r.ok) notificar('ok', okTexto ?? r.mensaje ?? 'Operación realizada.'); else notificar('error', r.error)
    return r.ok
  }, [notificar])
  const Icono = { ok: CheckCircle2, error: XCircle, info: Info }
  const col = { ok: 'text-green-600', error: 'text-maxi-600', info: 'text-sky-600' }
  return (
    <ToastCtx.Provider value={{ notificar, resultado }}>
      {children}
      <div className="fixed bottom-4 right-4 z-[90] flex flex-col gap-2 w-[min(92vw,380px)] no-print" aria-live="polite">
        <AnimatePresence>
          {lista.map(t => { const I = Icono[t.tipo]; return (
            <motion.div key={t.id} layout initial={{ opacity: 0, x: 40 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: 40 }} className="card flex gap-3 p-3 pr-4 border-l-4" style={{ borderLeftColor: t.tipo === 'ok' ? '#16a34a' : t.tipo === 'error' ? '#ea680c' : '#0284c7' }} role="status">
              <I size={20} className={`${col[t.tipo]} shrink-0 mt-0.5`} /><p className="text-sm text-ink-700">{t.texto}</p>
            </motion.div>) })}
        </AnimatePresence>
      </div>
    </ToastCtx.Provider>
  )
}
export const useToast = () => { const c = useContext(ToastCtx); if (!c) throw new Error('ToastProvider ausente'); return c }

export function Badge({ estado }: { estado: EstadoLote }) {
  const c = COLOR_ESTADO[estado]
  return <span className="inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-xs font-semibold whitespace-nowrap" style={{ background: c + '22', color: c === '#eab308' ? '#8a6d00' : c }}><span className="h-2 w-2 rounded-full" style={{ background: c }} />{ETIQUETA_ESTADO[estado]}</span>
}
export function Etiqueta({ children, tono = 'gris' }: { children: ReactNode; tono?: 'gris' | 'rojo' | 'verde' | 'amarillo' | 'naranja' }) {
  const m = { gris: 'bg-ink-100 text-ink-700', rojo: 'bg-maxi-100 text-maxi-800', verde: 'bg-green-100 text-green-800', amarillo: 'bg-yellow-100 text-yellow-800', naranja: 'bg-orange-100 text-orange-800' }
  return <span className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-semibold whitespace-nowrap ${m[tono]}`}>{children}</span>
}

export function Tooltip({ texto, children }: { texto: string; children: ReactNode }) {
  return <span className="relative group inline-flex">{children}<span role="tooltip" className="pointer-events-none absolute -top-9 left-1/2 -translate-x-1/2 whitespace-nowrap rounded-md bg-ink-900 px-2 py-1 text-xs text-white opacity-0 group-hover:opacity-100 group-focus-within:opacity-100 transition z-20">{texto}</span></span>
}

export function StatCard({ icono, etiqueta, valor, tono = 'rojo', ayuda }: { icono: ReactNode; etiqueta: string; valor: number; tono?: 'rojo' | 'verde' | 'amarillo' | 'naranja' | 'gris'; ayuda?: string }) {
  const m = { rojo: 'bg-maxi-100 text-maxi-700', verde: 'bg-green-100 text-green-700', amarillo: 'bg-yellow-100 text-yellow-700', naranja: 'bg-orange-100 text-orange-700', gris: 'bg-ink-100 text-ink-700' }
  return (
    <motion.div whileHover={{ y: -3 }} className="card p-4 flex items-center gap-4" title={ayuda}>
      <div className={`h-12 w-12 rounded-xl grid place-items-center shrink-0 ${m[tono]}`}>{icono}</div>
      <div className="min-w-0"><div className="font-display text-3xl font-extrabold text-ink-900 leading-none"><Counter to={valor} /></div><div className="text-xs text-ink-500 mt-1">{etiqueta}</div></div>
    </motion.div>
  )
}

export function Vacio({ texto }: { texto: string }) { return <div className="py-10 text-center text-sm text-ink-500">{texto}</div> }

export function Confirmar({ abierto, titulo, texto, onSi, onNo, textoSi = 'Confirmar' }: { abierto: boolean; titulo: string; texto: string; onSi: () => void; onNo: () => void; textoSi?: string }) {
  return <Modal abierto={abierto} onCerrar={onNo} titulo={titulo} ancho="max-w-md"><p className="text-sm text-ink-700 mb-5">{texto}</p><div className="flex justify-end gap-2"><button className="btn btn-ghost" onClick={onNo}>Cancelar</button><button className="btn btn-danger" onClick={onSi}>{textoSi}</button></div></Modal>
}
export { AlertTriangle }
