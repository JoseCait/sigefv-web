import { useState } from 'react'
import { Pencil, Plus, RotateCcw } from 'lucide-react'
import { useStore } from '../../lib/store'
import { useAuth } from '../../lib/auth'
import { useNombreUsuario } from '../../lib/datos'
import { NOMBRE_ROL } from '../../lib/permisos'
import { fmtFecha, fmtFechaHora } from '../../lib/fechas'
import { SUCURSALES } from '../../data/productos'
import { Confirmar, Etiqueta, Modal, Vacio, useToast } from '../../components/ui'
import type { Rol, Usuario } from '../../lib/tipos'

type FU = Omit<Usuario, 'id'> & { id?: string }
export function Usuarios() {
  const { estado, guardarUsuario } = useStore(); const { user } = useAuth(); const { resultado } = useToast(); const [f, setF] = useState<FU | null>(null)
  return (
    <div className="space-y-4">
      <div className="card flex items-center gap-3 p-4"><p className="text-sm text-ink-700">Usuarios simulados de la demostración. Las contraseñas se guardan en texto en el navegador solo con fines académicos.</p><button className="btn btn-primary ml-auto" onClick={() => setF({ usuario: '', clave: '', nombre: '', rol: 'encargado', activo: true, sucursalId: 's1' })}><Plus size={16} />Nuevo usuario</button></div>
      <div className="card overflow-x-auto"><table className="w-full"><thead><tr><th className="th">Usuario</th><th className="th">Nombre</th><th className="th">Rol</th><th className="th">Sucursal</th><th className="th">Estado</th><th className="th">Editar</th></tr></thead>
        <tbody>{estado.usuarios.map(u => <tr key={u.id}><td className="td font-mono text-xs">{u.usuario}</td><td className="td font-semibold">{u.nombre}</td><td className="td">{NOMBRE_ROL[u.rol]}</td><td className="td">{SUCURSALES.find(s => s.id === u.sucursalId)?.nombre}</td><td className="td"><Etiqueta tono={u.activo ? 'verde' : 'gris'}>{u.activo ? 'Activo' : 'Inactivo'}</Etiqueta></td><td className="td"><button className="rounded-lg p-2 hover:bg-ink-100" aria-label={`Editar ${u.usuario}`} onClick={() => setF({ ...u })}><Pencil size={16} /></button></td></tr>)}</tbody></table></div>
      <Modal abierto={!!f} onCerrar={() => setF(null)} titulo={f?.id ? 'Modificar usuario' : 'Nuevo usuario'}>
        {f && <form onSubmit={e => { e.preventDefault(); if (resultado(guardarUsuario(f, user!.id), 'Usuario guardado.')) setF(null) }} className="space-y-3" noValidate>
          <div className="grid grid-cols-2 gap-3"><div><label className="label" htmlFor="uu">Usuario</label><input id="uu" className="input" value={f.usuario} onChange={e => setF({ ...f, usuario: e.target.value })} /></div><div><label className="label" htmlFor="uc">Contraseña</label><input id="uc" className="input" value={f.clave} onChange={e => setF({ ...f, clave: e.target.value })} /></div></div>
          <div><label className="label" htmlFor="un">Nombre completo</label><input id="un" className="input" value={f.nombre} onChange={e => setF({ ...f, nombre: e.target.value })} /></div>
          <div className="grid grid-cols-2 gap-3"><div><label className="label" htmlFor="ur">Rol</label><select id="ur" className="input" value={f.rol} onChange={e => setF({ ...f, rol: e.target.value as Rol })}>{(Object.keys(NOMBRE_ROL) as Rol[]).map(r => <option key={r} value={r}>{NOMBRE_ROL[r]}</option>)}</select></div><div><label className="label" htmlFor="us">Sucursal</label><select id="us" className="input" value={f.sucursalId} onChange={e => setF({ ...f, sucursalId: e.target.value })}>{SUCURSALES.map(s => <option key={s.id} value={s.id}>{s.nombre}</option>)}</select></div></div>
          <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={f.activo} onChange={e => setF({ ...f, activo: e.target.checked })} />Cuenta activa</label>
          <div className="flex justify-end gap-2"><button type="button" className="btn btn-ghost" onClick={() => setF(null)}>Cancelar</button><button className="btn btn-primary">Guardar</button></div></form>}
      </Modal>
    </div>
  )
}

export function Config() {
  const { estado, hoy, guardarUmbrales, fijarOffset, restaurar } = useStore(); const { user } = useAuth(); const { resultado, notificar } = useToast()
  const [p, setP] = useState(estado.config.proximo); const [pr, setPr] = useState(estado.config.prioritario); const [off, setOff] = useState(estado.config.offsetDias); const [conf, setConf] = useState(false)
  return (
    <div className="grid gap-4 lg:grid-cols-2">
      <form className="card space-y-3 p-5" onSubmit={e => { e.preventDefault(); resultado(guardarUmbrales(p, pr, user!.id), 'Umbrales guardados.') }}>
        <h2 className="font-display font-bold">Umbrales de alerta</h2><p className="text-xs text-ink-500">Días antes del vencimiento. “Próximo” debe ser mayor que “prioritario”.</p>
        <div><label className="label" htmlFor="cp">Próximo a vencer (días)</label><input id="cp" type="number" className="input" value={p} onChange={e => setP(Number(e.target.value))} /></div>
        <div><label className="label" htmlFor="cr">Inspección prioritaria (días)</label><input id="cr" type="number" className="input" value={pr} onChange={e => setPr(Number(e.target.value))} /></div>
        <button className="btn btn-primary">Guardar umbrales</button></form>
      <form className="card space-y-3 p-5" onSubmit={e => { e.preventDefault(); resultado(fijarOffset(off, user!.id), 'Fecha de demostración actualizada.') }}>
        <h2 className="font-display font-bold">Fecha de demostración</h2><p className="text-xs text-ink-500">Permite avanzar o retroceder “hoy” para ver cómo cambian estados y alertas. Fecha actual del sistema: <b>{fmtFecha(hoy)}</b>.</p>
        <div><label className="label" htmlFor="co">Desplazamiento (días)</label><input id="co" type="number" className="input" value={off} onChange={e => setOff(Number(e.target.value))} /></div>
        <div className="flex gap-2"><button className="btn btn-primary">Aplicar</button><button type="button" className="btn btn-ghost border border-ink-200" onClick={() => { setOff(0); resultado(fijarOffset(0, user!.id), 'Se volvió a la fecha real.') }}>Fecha real</button></div></form>
      <div className="card space-y-3 p-5 lg:col-span-2"><h2 className="font-display font-bold">Datos de demostración</h2><p className="text-sm text-ink-700">Todo se guarda en este navegador. Puede volver a los datos iniciales cuando quiera.</p><button className="btn btn-danger" onClick={() => setConf(true)}><RotateCcw size={16} />Restaurar datos iniciales</button></div>
      <Confirmar abierto={conf} titulo="Restaurar datos" texto="Se perderán todos los cambios hechos en el prototipo y se cargarán los datos ficticios iniciales." textoSi="Restaurar" onNo={() => setConf(false)} onSi={() => { restaurar(); setConf(false); setOff(0); setP(30); setPr(7); notificar('ok', 'Datos restaurados.') }} />
    </div>
  )
}

export function Historial() {
  const { estado } = useStore(); const { user, can } = useAuth(); const nombre = useNombreUsuario(); const [q, setQ] = useState('')
  const lista = estado.historial.filter(h => (can('historial.todos') || h.usuarioId === user?.id) && `${h.detalle} ${h.accion} ${h.entidad}`.toLowerCase().includes(q.toLowerCase()))
  return (
    <div className="space-y-4">
      <div className="card p-4"><label className="label" htmlFor="hq">Buscar en el historial</label><input id="hq" className="input max-w-md" value={q} onChange={e => setQ(e.target.value)} /><p className="mt-2 text-xs text-ink-500">{can('historial.todos') ? 'Se muestra la actividad de todos los usuarios.' : 'Se muestra solo su actividad.'}</p></div>
      <div className="card overflow-x-auto"><table className="w-full"><thead><tr><th className="th">Fecha y hora</th><th className="th">Usuario</th><th className="th">Entidad</th><th className="th">Acción</th><th className="th">Detalle</th></tr></thead><tbody>{lista.slice(0, 200).map(h => <tr key={h.id}><td className="td whitespace-nowrap">{fmtFechaHora(h.ts)}</td><td className="td">{nombre(h.usuarioId)}</td><td className="td">{h.entidad} {h.entidadId}</td><td className="td font-mono text-xs">{h.accion}</td><td className="td">{h.detalle}</td></tr>)}</tbody></table>{!lista.length && <Vacio texto="Sin registros." />}</div>
    </div>
  )
}
