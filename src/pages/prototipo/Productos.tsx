import { useState } from 'react'
import { Pencil, Plus, Search, Trash2 } from 'lucide-react'
import { useStore } from '../../lib/store'
import { useAuth } from '../../lib/auth'
import { CATEGORIAS, UNIDADES } from '../../data/productos'
import { Confirmar, Etiqueta, Modal, Vacio, useToast } from '../../components/ui'
import type { Producto } from '../../lib/tipos'

type Form = Omit<Producto, 'id'> & { id?: string }
const VACIO: Form = { codigo: '', nombre: '', categoria: CATEGORIAS[0], unidad: 'unidad', estado: 'activo' }

export default function Productos() {
  const { estado, guardarProducto, eliminarProducto } = useStore(); const { user, can } = useAuth(); const { resultado } = useToast()
  const [q, setQ] = useState(''); const [cat, setCat] = useState('')
  const [f, setF] = useState<Form | null>(null); const [del, setDel] = useState<Producto | null>(null)
  const lista = estado.productos.filter(p => (!cat || p.categoria === cat) && (`${p.nombre} ${p.codigo}`.toLowerCase().includes(q.toLowerCase())))
  const guardar = (e: React.FormEvent) => { e.preventDefault(); if (f && resultado(guardarProducto(f, user!.id), f.id ? 'Producto actualizado.' : 'Producto registrado.')) setF(null) }
  return (
    <div className="space-y-4">
      <div className="card flex flex-wrap items-end gap-3 p-4">
        <div className="relative min-w-[200px] flex-1"><label className="label" htmlFor="bp">Buscar</label><Search size={16} className="absolute left-3 top-[38px] text-ink-500" /><input id="bp" className="input pl-9" placeholder="Nombre o código" value={q} onChange={e => setQ(e.target.value)} /></div>
        <div><label className="label" htmlFor="cp">Categoría</label><select id="cp" className="input" value={cat} onChange={e => setCat(e.target.value)}><option value="">Todas</option>{CATEGORIAS.map(c => <option key={c}>{c}</option>)}</select></div>
        {can('productos.editar') && <button className="btn btn-primary" onClick={() => setF({ ...VACIO })}><Plus size={16} />Nuevo producto</button>}
      </div>
      <div className="card overflow-x-auto"><table className="w-full"><thead><tr><th className="th">Código</th><th className="th">Nombre</th><th className="th">Categoría</th><th className="th">Unidad</th><th className="th">Estado</th><th className="th">Acciones</th></tr></thead>
        <tbody>{lista.map(p => <tr key={p.id} className="hover:bg-maxi-50/40"><td className="td font-mono text-xs">{p.codigo}</td><td className="td font-semibold">{p.nombre}</td><td className="td">{p.categoria}</td><td className="td">{p.unidad}</td><td className="td"><Etiqueta tono={p.estado === 'activo' ? 'verde' : 'gris'}>{p.estado}</Etiqueta></td>
          <td className="td"><div className="flex gap-1">{can('productos.editar') && <button className="rounded-lg p-2 hover:bg-ink-100" aria-label={`Editar ${p.nombre}`} onClick={() => setF({ ...p })}><Pencil size={16} /></button>}{can('productos.eliminar') && <button className="rounded-lg p-2 text-maxi-700 hover:bg-maxi-50" aria-label={`Eliminar ${p.nombre}`} onClick={() => setDel(p)}><Trash2 size={16} /></button>}</div></td></tr>)}</tbody></table>
        {!lista.length && <Vacio texto="No se encontraron productos." />}</div>
      <Modal abierto={!!f} onCerrar={() => setF(null)} titulo={f?.id ? 'Modificar producto' : 'Nuevo producto'}>
        {f && <form onSubmit={guardar} className="space-y-3">
          <div><label className="label" htmlFor="pc">Código</label><input id="pc" className="input" value={f.codigo} onChange={e => setF({ ...f, codigo: e.target.value })} /></div>
          <div><label className="label" htmlFor="pn">Nombre</label><input id="pn" className="input" value={f.nombre} onChange={e => setF({ ...f, nombre: e.target.value })} /></div>
          <div className="grid grid-cols-2 gap-3"><div><label className="label" htmlFor="pk">Categoría</label><select id="pk" className="input" value={f.categoria} onChange={e => setF({ ...f, categoria: e.target.value })}>{CATEGORIAS.map(c => <option key={c}>{c}</option>)}</select></div>
            <div><label className="label" htmlFor="pu">Unidad</label><select id="pu" className="input" value={f.unidad} onChange={e => setF({ ...f, unidad: e.target.value })}>{UNIDADES.map(c => <option key={c}>{c}</option>)}</select></div></div>
          <div><label className="label" htmlFor="pe">Estado</label><select id="pe" className="input" value={f.estado} onChange={e => setF({ ...f, estado: e.target.value as Producto['estado'] })}><option value="activo">Activo</option><option value="inactivo">Inactivo</option></select></div>
          <div className="flex justify-end gap-2 pt-2"><button type="button" className="btn btn-ghost" onClick={() => setF(null)}>Cancelar</button><button className="btn btn-primary">Guardar</button></div></form>}
      </Modal>
      <Confirmar abierto={!!del} titulo="Eliminar producto" texto={`¿Eliminar “${del?.nombre}”? Si tiene lotes registrados no se podrá eliminar.`} onNo={() => setDel(null)} onSi={() => { if (del) resultado(eliminarProducto(del.id, user!.id), 'Producto eliminado.'); setDel(null) }} textoSi="Eliminar" />
    </div>
  )
}
