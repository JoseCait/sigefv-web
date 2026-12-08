import type { Rol } from './tipos'

export type Permiso =
  | 'prototipo' | 'dashboard.general' | 'tareas'
  | 'productos.ver' | 'productos.editar' | 'productos.eliminar'
  | 'lotes.ver' | 'lotes.editar' | 'lotes.bloquear'
  | 'vencimientos.ver' | 'alertas.ver' | 'alertas.gestionar'
  | 'inspecciones.ver' | 'inspecciones.crear'
  | 'acciones.ver' | 'acciones.proponer' | 'acciones.resolver'
  | 'retiros.ver' | 'retiros.crear'
  | 'reportes.ver' | 'reportes.completos'
  | 'usuarios.admin' | 'config.admin' | 'historial.ver' | 'historial.todos'

const TODOS: Permiso[] = ['prototipo', 'dashboard.general', 'tareas', 'productos.ver', 'productos.editar', 'productos.eliminar', 'lotes.ver', 'lotes.editar', 'lotes.bloquear', 'vencimientos.ver', 'alertas.ver', 'alertas.gestionar', 'inspecciones.ver', 'inspecciones.crear', 'acciones.ver', 'acciones.proponer', 'acciones.resolver', 'retiros.ver', 'retiros.crear', 'reportes.ver', 'reportes.completos', 'usuarios.admin', 'config.admin', 'historial.ver', 'historial.todos']

/** Matriz de permisos del prototipo. Se aplica solo en el navegador (demostración académica). */
export const PERMISOS: Record<Rol, Permiso[]> = {
  admin: TODOS,
  productos: ['prototipo', 'dashboard.general', 'productos.ver', 'productos.editar', 'lotes.ver', 'lotes.editar', 'vencimientos.ver', 'alertas.ver', 'reportes.ver'],
  encargado: ['prototipo', 'tareas', 'lotes.ver', 'vencimientos.ver', 'alertas.ver', 'inspecciones.ver', 'inspecciones.crear', 'acciones.ver', 'acciones.proponer', 'retiros.ver', 'retiros.crear', 'historial.ver'],
  comun: [],
}
export const puede = (rol: Rol | undefined, p: Permiso) => !!rol && PERMISOS[rol].includes(p)
export const NOMBRE_ROL: Record<Rol, string> = { admin: 'Admin', productos: 'Administrador de productos', encargado: 'Encargado', comun: 'Usuario común' }
