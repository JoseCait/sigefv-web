import { useEffect, useState } from 'react'
import { Navigate, NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom'
import { BarChart3, Bell, CalendarDays, ClipboardCheck, FileBarChart, History, LayoutDashboard, LogOut, Menu, Package, PackageX, Settings, ShieldAlert, Tags, Users, X, Zap } from 'lucide-react'
import { useAuth } from '../../lib/auth'
import { NOMBRE_ROL, type Permiso } from '../../lib/permisos'
import { Logo } from '../../components/Logo'
import { ModalRestringido } from '../../components/AccesoPrototipo'
import { AnimatePresence, motion } from 'framer-motion'

export const MENU: { a: string; t: string; I: typeof Package; p: Permiso }[] = [
  { a: '', t: 'Panel', I: LayoutDashboard, p: 'prototipo' },
  { a: 'productos', t: 'Productos', I: Tags, p: 'productos.ver' },
  { a: 'lotes', t: 'Lotes', I: Package, p: 'lotes.ver' },
  { a: 'vencimientos', t: 'Control de vencimientos', I: CalendarDays, p: 'vencimientos.ver' },
  { a: 'alertas', t: 'Alertas', I: Bell, p: 'alertas.ver' },
  { a: 'inspecciones', t: 'Inspecciones', I: ClipboardCheck, p: 'inspecciones.ver' },
  { a: 'acciones', t: 'Acciones preventivas', I: Zap, p: 'acciones.ver' },
  { a: 'retiros', t: 'Retiros', I: PackageX, p: 'retiros.ver' },
  { a: 'reportes', t: 'Reportes', I: FileBarChart, p: 'reportes.ver' },
  { a: 'usuarios', t: 'Usuarios simulados', I: Users, p: 'usuarios.admin' },
  { a: 'config', t: 'Configuración', I: Settings, p: 'config.admin' },
  { a: 'historial', t: 'Historial', I: History, p: 'historial.ver' },
]

export default function Layout() {
  const { user, rol, can, cerrar } = useAuth(); const nav = useNavigate(); const loc = useLocation()
  const [abierto, setAbierto] = useState(false)
  useEffect(() => setAbierto(false), [loc.pathname])
  if (!user) return <Navigate to="/login" state={{ destino: loc.pathname }} replace />
  if (!can('prototipo')) return <ModalRestringido abierto onCerrar={() => nav('/')} />
  const items = MENU.filter(m => can(m.p))
  const actual = MENU.find(m => m.a && loc.pathname.endsWith('/' + m.a)) ?? MENU[0]
  const barra = (
    <nav className="flex h-full flex-col" aria-label="Prototipo">
      <div className="px-4 py-4 border-b border-ink-200"><Logo /></div>
      <div className="flex-1 space-y-1 overflow-auto p-3">
        {items.map(m => <NavLink key={m.a} to={m.a ? `/prototipo/${m.a}` : '/prototipo'} end={!m.a} className={({ isActive }) => `flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-semibold transition ${isActive ? 'bg-maxi-600 text-white shadow-soft' : 'text-ink-700 hover:bg-maxi-50 hover:text-maxi-700'}`}><m.I size={18} />{m.t}</NavLink>)}
      </div>
      <div className="border-t border-ink-200 p-3 text-sm">
        <div className="font-semibold">{user.nombre}</div><div className="text-xs text-ink-500">{NOMBRE_ROL[rol!]}</div>
        <button className="btn btn-ghost mt-2 w-full border border-ink-200" onClick={() => { cerrar(); nav('/') }}><LogOut size={16} />Cerrar sesión</button>
        <NavLink to="/" className="mt-2 block text-center text-xs font-semibold text-maxi-700 hover:underline">← Sitio del proyecto</NavLink>
      </div>
    </nav>
  )
  return (
    <div className="flex min-h-screen bg-ink-50">
      <aside className="sticky top-0 hidden h-screen w-64 shrink-0 border-r border-ink-200 bg-white lg:block no-print">{barra}</aside>
      <AnimatePresence>{abierto && <motion.div className="fixed inset-0 z-50 lg:hidden no-print" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}><div className="absolute inset-0 bg-ink-900/50" onClick={() => setAbierto(false)} /><motion.aside initial={{ x: -280 }} animate={{ x: 0 }} exit={{ x: -280 }} className="absolute left-0 top-0 h-full w-64 bg-white shadow-lift">{barra}</motion.aside></motion.div>}</AnimatePresence>
      <div className="min-w-0 flex-1">
        <header className="sticky top-0 z-30 flex h-14 items-center gap-3 border-b border-ink-200 bg-white/90 px-4 backdrop-blur no-print">
          <button className="rounded-lg p-2 hover:bg-ink-100 lg:hidden" aria-label={abierto ? 'Cerrar menú' : 'Abrir menú'} onClick={() => setAbierto(a => !a)}>{abierto ? <X /> : <Menu />}</button>
          <h1 className="font-display text-lg font-bold">{actual.t}</h1>
          <span className="ml-auto hidden items-center gap-1.5 rounded-full bg-sun-300/50 px-3 py-1 text-xs font-bold text-ink-900 sm:flex"><ShieldAlert size={14} />Demostración · datos ficticios</span>
        </header>
        <main className="mx-auto max-w-7xl p-4 sm:p-6"><Outlet /></main>
      </div>
    </div>
  )
}
export { BarChart3 }
