
import { HashRouter, Outlet, Route, Routes } from 'react-router-dom'
import { MotionConfig } from 'framer-motion'
import { StoreProvider } from './lib/store'
import { AuthProvider } from './lib/auth'
import { ToastProvider } from './components/ui'
import { Navbar } from './components/Navbar'
import { Footer } from './components/Footer'
import Home from './pages/Home'
import Informe from './pages/Informe'
import { Detalle, Galeria } from './pages/Diagramas'
import Video from './pages/Video'
import Acerca from './pages/Acerca'
import Login from './pages/Login'
import Layout from './pages/prototipo/Layout'
import Panel from './pages/prototipo/Panel'
import Productos from './pages/prototipo/Productos'
import Lotes from './pages/prototipo/Lotes'
import Vencimientos from './pages/prototipo/Vencimientos'
import Alertas from './pages/prototipo/Alertas'
import Inspecciones from './pages/prototipo/Inspecciones'
import Acciones from './pages/prototipo/Acciones'
import Retiros from './pages/prototipo/Retiros'
import Reportes from './pages/prototipo/Reportes'
import { Config, Historial, Usuarios } from './pages/prototipo/Admin'
import { useAuth } from './lib/auth'
import { Navigate } from 'react-router-dom'
import type { Permiso } from './lib/permisos'
import { useEffect } from 'react'
import { useLocation } from 'react-router-dom'


function Publico() { return <><Navbar /><main className="min-h-[60vh]"><Outlet /></main><Footer /></> }
function Subir() { const { pathname } = useLocation(); useEffect(() => { window.scrollTo(0, 0) }, [pathname]); return null }
/** Control de acceso SIMULADO por rol (solo en el navegador). */
function Req({ p, children }: { p: Permiso; children: JSX.Element }) { const { can } = useAuth(); return can(p) ? children : <Navigate to="/prototipo" replace /> }
function NoEncontrada() { return <div className="mx-auto max-w-xl px-4 py-24 text-center"><h1 className="font-display text-4xl font-extrabold">Página no encontrada</h1><a className="btn btn-primary mt-6" href="#/">Ir al inicio</a></div> }

export default function App() {
  return (
    <MotionConfig reducedMotion="user">
      <StoreProvider><AuthProvider><ToastProvider>
        <HashRouter><Subir />
          <Routes>
            <Route element={<Publico />}>
              <Route index element={<Home />} /><Route path="informe" element={<Informe />} />
              <Route path="diagramas" element={<Galeria />} /><Route path="diagramas/:slug" element={<Detalle />} />
              <Route path="video" element={<Video />} /><Route path="acerca" element={<Acerca />} /><Route path="login" element={<Login />} />
              <Route path="*" element={<NoEncontrada />} />
            </Route>
            <Route path="prototipo" element={<Layout />}>
              <Route index element={<Panel />} />
              <Route path="productos" element={<Req p="productos.ver"><Productos /></Req>} />
              <Route path="lotes" element={<Req p="lotes.ver"><Lotes /></Req>} />
              <Route path="vencimientos" element={<Req p="vencimientos.ver"><Vencimientos /></Req>} />
              <Route path="alertas" element={<Req p="alertas.ver"><Alertas /></Req>} />
              <Route path="inspecciones" element={<Req p="inspecciones.ver"><Inspecciones /></Req>} />
              <Route path="acciones" element={<Req p="acciones.ver"><Acciones /></Req>} />
              <Route path="retiros" element={<Req p="retiros.ver"><Retiros /></Req>} />
              <Route path="reportes" element={<Req p="reportes.ver"><Reportes /></Req>} />
              <Route path="usuarios" element={<Req p="usuarios.admin"><Usuarios /></Req>} />
              <Route path="config" element={<Req p="config.admin"><Config /></Req>} />
              <Route path="historial" element={<Req p="historial.ver"><Historial /></Req>} />
            </Route>
          </Routes>
        </HashRouter>
      </ToastProvider></AuthProvider></StoreProvider>
    </MotionConfig>
  )
}
