import { Link } from 'react-router-dom'
import { Logo } from './Logo'
export function Footer() {
  return (
    <footer className="mt-20 bg-ink-900 text-ink-300 no-print">
      <div className="mx-auto max-w-7xl px-4 py-10 grid gap-8 md:grid-cols-3">
        <div><Logo claro /><p className="mt-3 text-sm max-w-xs">Propuesta académica de análisis y diseño de sistemas, inspirada en el contexto de Hipermaxi S.A. No es un producto oficial de la empresa.</p></div>
        <div className="text-sm"><div className="font-semibold text-white mb-2">Secciones</div><ul className="space-y-1"><li><Link className="hover:text-white" to="/informe">Informe</Link></li><li><Link className="hover:text-white" to="/diagramas">Diagramas</Link></li><li><Link className="hover:text-white" to="/prototipo">Prototipo</Link></li><li><Link className="hover:text-white" to="/acerca">Acerca del proyecto</Link></li></ul></div>
        <div className="text-sm"><div className="font-semibold text-white mb-2">Aviso</div><p>Todos los datos son ficticios. El inicio de sesión es una simulación en el navegador y no ofrece seguridad real.</p></div>
      </div>
      <div className="border-t border-white/10 py-4 text-center text-xs">Análisis y Diseño de Sistemas · La Paz, Bolivia · septiembre de 2026</div>
    </footer>
  )
}
