import { useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import { AlertCircle, Eye, EyeOff, Loader2, LogIn } from 'lucide-react'
import { Logo } from '../components/Logo'
import { useAuth } from '../lib/auth'
import { CREDENCIALES_DEMO } from '../data/usuarios'

export default function Login() {
  const { iniciar } = useAuth(); const nav = useNavigate(); const loc = useLocation()
  const [u, setU] = useState(''); const [c, setC] = useState(''); const [ver, setVer] = useState(false)
  const [cargando, setCargando] = useState(false); const [error, setError] = useState(''); const [exito, setExito] = useState(false)
  const destino = (loc.state as { destino?: string } | null)?.destino ?? '/prototipo'
  const enviar = async (e: React.FormEvent) => {
    e.preventDefault(); setError('')
    if (!u.trim() || !c) { setError('Ingrese su usuario y su contraseña.'); return }
    setCargando(true); const r = await iniciar(u, c); setCargando(false)
    if (!r.ok) { setError(r.error ?? 'No se pudo iniciar sesión.'); return }
    setExito(true); setTimeout(() => nav(destino, { replace: true }), 700)
  }
  return (
    <div className="relative min-h-[calc(100vh-4rem)] overflow-hidden bg-gradient-to-br from-maxi-700 via-maxi-600 to-maxi-800">
      {[...Array(14)].map((_, i) => <motion.span key={i} aria-hidden className="absolute rounded-full bg-white/10" style={{ width: 40 + (i * 23) % 90, height: 40 + (i * 23) % 90, left: `${(i * 37) % 100}%`, top: `${(i * 53) % 100}%` }} animate={{ y: [0, -30, 0], opacity: [0.4, 0.8, 0.4] }} transition={{ duration: 6 + (i % 5), repeat: Infinity, delay: i * 0.3 }} />)}
      <div className="relative mx-auto grid max-w-5xl gap-6 px-4 py-12 lg:grid-cols-[1fr_340px] items-start">
        <motion.form onSubmit={enviar} initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} className="card p-7" noValidate>
          <Logo /><h1 className="mt-5 font-display text-2xl font-extrabold">Iniciar sesión</h1><p className="text-sm text-ink-500">Acceso de demostración al prototipo.</p>
          <div className="mt-5 space-y-4">
            <div><label className="label" htmlFor="usr">Usuario</label><input id="usr" className="input" autoComplete="username" value={u} onChange={e => setU(e.target.value)} /></div>
            <div><label className="label" htmlFor="pwd">Contraseña</label><div className="relative"><input id="pwd" className="input pr-11" type={ver ? 'text' : 'password'} autoComplete="current-password" value={c} onChange={e => setC(e.target.value)} /><button type="button" aria-label={ver ? 'Ocultar contraseña' : 'Mostrar contraseña'} className="absolute right-2 top-1/2 -translate-y-1/2 p-1.5 text-ink-500 hover:text-ink-900" onClick={() => setVer(v => !v)}>{ver ? <EyeOff size={18} /> : <Eye size={18} />}</button></div></div>
          </div>
          <AnimatePresence>{error && <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} exit={{ opacity: 0, height: 0 }} role="alert" className="mt-4 flex gap-2 rounded-lg bg-maxi-50 p-3 text-sm text-maxi-800"><AlertCircle size={18} className="shrink-0" />{error}</motion.div>}</AnimatePresence>
          <button className="btn btn-primary mt-5 w-full" disabled={cargando || exito}>{cargando ? <><Loader2 className="animate-spin" size={18} />Verificando…</> : exito ? 'Ingresando…' : <><LogIn size={18} />Ingresar</>}</button>
          <p className="mt-4 text-xs text-ink-500">Autenticación simulada en el navegador, solo con fines académicos. No ofrece seguridad real ni debe usarse con información confidencial.</p>
          <Link to="/" className="mt-3 inline-block text-sm font-semibold text-maxi-700 hover:underline">← Volver al inicio</Link>
        </motion.form>
        <motion.aside initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.12 }} className="card p-5">
          <h2 className="font-display font-bold">Credenciales de demostración</h2><p className="text-xs text-ink-500">Toque una fila para rellenar el formulario.</p>
          <ul className="mt-3 space-y-2">{CREDENCIALES_DEMO.map(d => <li key={d.usuario}><button type="button" onClick={() => { setU(d.usuario); setC(d.clave); setError('') }} className="w-full rounded-xl border border-ink-200 p-3 text-left transition hover:border-maxi-400 hover:bg-maxi-50"><div className="flex justify-between text-sm"><b>{d.rol}</b></div><div className="font-mono text-xs text-ink-700">{d.usuario} / {d.clave}</div><div className="mt-0.5 text-xs text-ink-500">{d.detalle}</div></button></li>)}</ul>
        </motion.aside>
      </div>
    </div>
  )
}
