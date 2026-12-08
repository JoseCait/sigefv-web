import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Lock } from 'lucide-react'
import { useAuth } from '../lib/auth'
import { Modal } from './ui'

/** Devuelve una función que abre el prototipo según el rol, y el modal de restricción. Control SIMULADO en el cliente. */
export function useAccesoPrototipo() {
  const { user, can } = useAuth(); const nav = useNavigate(); const [restringido, setR] = useState(false)
  const ir = () => {
    if (!user) { nav('/login', { state: { destino: '/prototipo' } }); return }
    if (!can('prototipo')) { setR(true); return }
    nav('/prototipo')
  }
  const modal = <ModalRestringido abierto={restringido} onCerrar={() => setR(false)} />
  return { ir, modal, restringido }
}
export function ModalRestringido({ abierto, onCerrar }: { abierto: boolean; onCerrar: () => void }) {
  const nav = useNavigate()
  return (
    <Modal abierto={abierto} onCerrar={onCerrar} ancho="max-w-md">
      <div className="text-center">
        <div className="mx-auto mb-4 grid h-14 w-14 place-items-center rounded-full bg-maxi-100 text-maxi-700"><Lock /></div>
        <p className="text-ink-900 font-semibold">Acceso restringido. Para utilizar el prototipo se requiere una cuenta con permisos autorizados.</p>
        <button className="btn btn-primary mt-6" onClick={() => { onCerrar(); nav('/') }}>Volver al inicio</button>
      </div>
    </Modal>
  )
}
