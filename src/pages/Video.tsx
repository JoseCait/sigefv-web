import { useState } from 'react'
import { Film, Upload } from 'lucide-react'
import { Reveal } from '../components/ui'

/** Para usar un video propio: coloque el archivo en public/video/presentacion.mp4 o pegue un enlace de YouTube en ID_YOUTUBE. */
const RUTA_MP4 = './video/presentacion.mp4'
const ID_YOUTUBE = '' // ejemplo: 'dQw4w9WgXcQ'

export default function Video() {
  const [local, setLocal] = useState<string>()
  const [mp4ok, setMp4ok] = useState(true)
  const fuente = local ?? (mp4ok ? RUTA_MP4 : undefined)
  return (
    <div className="mx-auto max-w-4xl px-4 py-12">
      <Reveal><h1 className="font-display text-4xl font-extrabold">Video del proyecto</h1><p className="mt-2 text-ink-700">Espacio para la presentación en video del sistema.</p></Reveal>
      <div className="mt-8 card overflow-hidden">
        {ID_YOUTUBE ? <div className="aspect-video"><iframe className="h-full w-full" src={`https://www.youtube-nocookie.com/embed/${ID_YOUTUBE}`} title="Video del proyecto" allowFullScreen /></div>
          : fuente ? <video key={fuente} className="aspect-video w-full bg-black" controls src={fuente} onError={() => { if (!local) setMp4ok(false) }} />
          : <div className="grid aspect-video place-items-center bg-gradient-to-br from-maxi-50 to-sun-300/30 text-center p-6"><div><Film className="mx-auto text-maxi-600" size={48} /><p className="mt-3 font-display text-xl font-bold">El video aún no está disponible</p><p className="mt-1 text-sm text-ink-700">Este reproductor está listo para recibir un archivo MP4 o un enlace de YouTube.</p></div></div>}
      </div>
      <div className="mt-6 card p-5 text-sm text-ink-700">
        <h2 className="font-display font-bold text-ink-900">Cómo agregar el video</h2>
        <ol className="mt-2 list-decimal space-y-1 pl-5"><li>Copie su archivo a <code className="rounded bg-ink-100 px-1">public/video/presentacion.mp4</code>, o</li><li>escriba el identificador de YouTube en <code className="rounded bg-ink-100 px-1">src/pages/Video.tsx</code> (constante <code className="rounded bg-ink-100 px-1">ID_YOUTUBE</code>).</li></ol>
        <label className="btn btn-ghost mt-4 cursor-pointer border border-ink-200"><Upload size={16} />Probar con un MP4 de mi equipo<input type="file" accept="video/mp4,video/*" className="sr-only" onChange={e => { const f = e.target.files?.[0]; if (f) setLocal(URL.createObjectURL(f)) }} /></label>
        <p className="mt-2 text-xs text-ink-500">La vista previa local no se guarda ni se sube a ningún servidor.</p>
      </div>
    </div>
  )
}
