import { useEffect, useRef, useState } from 'react'
import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom'
import { AnimatePresence, motion } from 'framer-motion'
import { ChevronDown, LogIn, LogOut, Menu, X, Network, Workflow, Layers, Database, Users, Boxes, Activity, ListOrdered, GitBranch, Building2 } from 'lucide-react'
import { Logo } from './Logo'
import { useAuth } from '../lib/auth'
import { NOMBRE_ROL } from '../lib/permisos'
import { DIAGRAMAS } from '../data/diagramas'

const ICONOS: Record<string, typeof Network> = { contexto: Network, 'dfd-nivel-0': Workflow, 'dfd-nivel-1': Layers, 'entidad-relacion': Database, 'casos-de-uso': Users, 'clases-uml': Boxes, actividades: Activity, secuencia: ListOrdered, estados: GitBranch, arquitectura: Building2 }
export const iconoDiagrama = (slug: string) => ICONOS[slug] ?? Network

const ENLACES = [['/', 'Inicio'], ['/informe', 'Informe']] as const
const ENLACES2 = [['/prototipo', 'Prototipo'], ['/video', 'Video'], ['/acerca', 'Acerca del proyecto']] as const
const cls = ({ isActive }: { isActive: boolean }) => `px-4 py-3 text-sm font-bold uppercase tracking-wide transition ${isActive ? 'text-white bg-black/15' : 'text-white/95 hover:bg-black/10'}`
const clsM = ({ isActive }: { isActive: boolean }) => `px-3 py-2 rounded-lg text-sm font-semibold transition ${isActive ? 'text-maxi-700 bg-maxi-50' : 'text-ink-700 hover:text-maxi-700 hover:bg-maxi-50'}`

export function Navbar() {
  const { user, rol, cerrar } = useAuth()
  const [menu, setMenu] = useState(false)
  const [sub, setSub] = useState(false)
  const [subMovil, setSubMovil] = useState(false)
  const loc = useLocation(); const nav = useNavigate()
  const temporizador = useRef<number>()
  useEffect(() => { setMenu(false); setSub(false) }, [loc.pathname])
  const abrir = () => { window.clearTimeout(temporizador.current); setSub(true) }
  const cerrarSub = () => { temporizador.current = window.setTimeout(() => setSub(false), 140) }
  const enDiagramas = loc.pathname.startsWith('/diagramas')

  return (
    <header className="sticky top-0 z-50 bg-white shadow-sm no-print">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4">
        <Link to="/" aria-label="Ir al inicio"><Logo /></Link>
        <div className="flex items-center gap-2">
          {user ? (
            <div className="hidden sm:flex items-center gap-3">
              <div className="flex items-center gap-2"><span className="grid h-9 w-9 place-items-center rounded-full bg-maxi-600 text-white text-sm font-bold" aria-hidden>{user.nombre.split(' ').map(x => x[0]).slice(0, 2).join('')}</span>
                <div className="leading-tight"><div className="text-sm font-semibold text-ink-900">{user.nombre}</div><div className="text-[11px] text-ink-500">{NOMBRE_ROL[rol!]}</div></div></div>
              <button className="btn btn-ghost" onClick={() => { cerrar(); nav('/') }}><LogOut size={16} />Salir</button>
            </div>
          ) : <Link to="/login" className="btn btn-ghost hidden border border-ink-200 font-bold text-navy-900 sm:inline-flex"><LogIn size={16} />Iniciar sesión</Link>}
          <button className="lg:hidden p-2 rounded-lg hover:bg-ink-100" aria-label={menu ? 'Cerrar menú' : 'Abrir menú'} aria-expanded={menu} onClick={() => setMenu(m => !m)}>{menu ? <X /> : <Menu />}</button>
        </div>
      </div>
      <div className="hidden bg-maxi-600 lg:block">
        <nav className="mx-auto hidden max-w-7xl items-center justify-center lg:flex" aria-label="Principal">
          {ENLACES.map(([a, t]) => <NavLink key={a} to={a} end={a === '/'} className={cls}>{t}</NavLink>)}
          <div className="relative" onMouseEnter={abrir} onMouseLeave={cerrarSub}>
            <button className={`flex items-center gap-1 px-4 py-3 text-sm font-bold uppercase tracking-wide transition ${enDiagramas || sub ? 'text-white bg-black/15' : 'text-white/95 hover:bg-black/10'}`} aria-haspopup="true" aria-expanded={sub} onClick={() => setSub(s => !s)} onFocus={abrir}>
              Diagramas <motion.span animate={{ rotate: sub ? 180 : 0 }}><ChevronDown size={15} /></motion.span>
            </button>
            <AnimatePresence>
              {sub && (
                <motion.div initial={{ opacity: 0, y: -8, scale: 0.98 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, y: -6 }} transition={{ duration: 0.16 }} className="absolute left-1/2 -translate-x-1/2 top-full pt-2 w-[540px]" role="menu">
                  <div className="card p-2 grid grid-cols-2 gap-1">
                    <Link to="/diagramas" role="menuitem" className="col-span-2 rounded-lg px-3 py-2 text-sm font-bold text-maxi-700 hover:bg-maxi-50">Ver todos los diagramas →</Link>
                    {DIAGRAMAS.map((d, i) => { const I = iconoDiagrama(d.slug); return (
                      <motion.div key={d.slug} initial={{ opacity: 0, x: -8 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: i * 0.02 }}>
                        <Link to={`/diagramas/${d.slug}`} role="menuitem" className="flex items-center gap-2.5 rounded-lg px-3 py-2 text-sm text-ink-700 hover:bg-maxi-50 hover:text-maxi-700 transition"><I size={16} className="text-maxi-600 shrink-0" />{d.corto}</Link>
                      </motion.div>) })}
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
          {ENLACES2.map(([a, t]) => <NavLink key={a} to={a} className={cls}>{t}</NavLink>)}
        </nav>
      </div>
      <AnimatePresence>
        {menu && (
          <motion.nav initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }} className="lg:hidden overflow-hidden border-t border-ink-200 bg-white" aria-label="Móvil">
            <div className="px-4 py-3 flex flex-col gap-1 max-h-[75vh] overflow-auto">
              {ENLACES.map(([a, t]) => <NavLink key={a} to={a} end={a === '/'} className={clsM}>{t}</NavLink>)}
              <button className="flex items-center justify-between px-3 py-2 rounded-lg text-sm font-semibold text-ink-700 hover:bg-maxi-50" aria-expanded={subMovil} onClick={() => setSubMovil(s => !s)}>Diagramas <motion.span animate={{ rotate: subMovil ? 180 : 0 }}><ChevronDown size={16} /></motion.span></button>
              <AnimatePresence>{subMovil && (
                <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }} className="overflow-hidden pl-3">
                  <Link to="/diagramas" className="block px-3 py-2 text-sm font-bold text-maxi-700">Ver todos →</Link>
                  {DIAGRAMAS.map(d => { const I = iconoDiagrama(d.slug); return <Link key={d.slug} to={`/diagramas/${d.slug}`} className="flex items-center gap-2.5 px-3 py-2 text-sm text-ink-700 hover:bg-maxi-50 rounded-lg"><I size={16} className="text-maxi-600" />{d.corto}</Link> })}
                </motion.div>)}</AnimatePresence>
              {ENLACES2.map(([a, t]) => <NavLink key={a} to={a} className={clsM}>{t}</NavLink>)}
              <div className="mt-2 pt-3 border-t border-ink-200">
                {user ? <div className="flex items-center justify-between gap-3"><div><div className="text-sm font-semibold">{user.nombre}</div><div className="text-xs text-ink-500">{NOMBRE_ROL[rol!]}</div></div><button className="btn btn-ghost" onClick={() => { cerrar(); nav('/') }}><LogOut size={16} />Salir</button></div>
                  : <Link to="/login" className="btn btn-primary w-full"><LogIn size={16} />Iniciar sesión</Link>}
              </div>
            </div>
          </motion.nav>
        )}
      </AnimatePresence>
    </header>
  )
}
