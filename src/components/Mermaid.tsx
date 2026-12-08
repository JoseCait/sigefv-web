import { useEffect, useId, useRef, useState } from 'react'

let inicializado = false
export async function renderMermaid(id: string, codigo: string): Promise<string> {
  const m = (await import('mermaid')).default
  if (!inicializado) {
    m.initialize({
      startOnLoad: false, securityLevel: 'strict', theme: 'base', fontFamily: 'Inter Variable, system-ui, sans-serif',
      flowchart: { htmlLabels: true, curve: 'basis', useMaxWidth: false },
      themeVariables: { primaryColor: '#ffe6d3', primaryBorderColor: '#ea680c', primaryTextColor: '#1c1517', lineColor: '#6f6468', secondaryColor: '#fff8d6', tertiaryColor: '#faf8f8', noteBkgColor: '#fff8d6', actorBkg: '#ffe6d3', actorBorder: '#ea680c', signalColor: '#3d3336' },
    })
    inicializado = true
  }
  const { svg } = await m.render('m' + id.replace(/[^a-zA-Z0-9]/g, ''), codigo)
  return svg
}

export function Mermaid({ codigo, onSvg, className = '' }: { codigo: string; onSvg?: (svg: string) => void; className?: string }) {
  const id = useId()
  const [svg, setSvg] = useState('')
  const [error, setError] = useState('')
  const cb = useRef(onSvg); cb.current = onSvg
  useEffect(() => {
    let vivo = true; setError('')
    renderMermaid(id + Math.random().toString(36).slice(2), codigo).then(s => { if (vivo) { setSvg(s); cb.current?.(s) } }).catch(e => { if (vivo) setError(String(e?.message ?? e)) })
    return () => { vivo = false }
  }, [codigo, id])
  if (error) return <div className="p-4 text-sm text-maxi-700 bg-maxi-50 rounded-lg">No se pudo dibujar el diagrama: {error}</div>
  if (!svg) return <div className="p-10 text-center text-sm text-ink-500 animate-pulse">Dibujando diagrama…</div>
  return <div className={`mermaid-host ${className}`} role="img" dangerouslySetInnerHTML={{ __html: svg }} />
}
