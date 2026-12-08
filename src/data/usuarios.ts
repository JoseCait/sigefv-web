import type { Usuario } from '../lib/tipos'

/** Cuentas ficticias de demostración. La autenticación es SIMULADA en el navegador. */
export const USUARIOS_INICIALES: Usuario[] = [
  { id: 'u1', usuario: 'admin', clave: 'admin123', nombre: 'Rodrigo Quispe', rol: 'admin', activo: true, sucursalId: 's1' },
  { id: 'u2', usuario: 'productos', clave: 'prod123', nombre: 'Lucía Flores', rol: 'productos', activo: true, sucursalId: 's1' },
  { id: 'u3', usuario: 'encargado', clave: 'enc123', nombre: 'Mario Condori', rol: 'encargado', activo: true, sucursalId: 's1' },
  { id: 'u4', usuario: 'visitante', clave: 'visita123', nombre: 'Visitante Demo', rol: 'comun', activo: true, sucursalId: 's1' },
  { id: 'u5', usuario: 'encargada2', clave: 'enc456', nombre: 'Elena Vargas', rol: 'encargado', activo: true, sucursalId: 's2' },
]

export const CREDENCIALES_DEMO = [
  { usuario: 'admin', clave: 'admin123', rol: 'Admin', detalle: 'Acceso completo al prototipo' },
  { usuario: 'productos', clave: 'prod123', rol: 'Administrador de productos', detalle: 'Productos, lotes, consultas y reportes de productos' },
  { usuario: 'encargado', clave: 'enc123', rol: 'Encargado', detalle: 'Inspecciones, retiros y tareas asignadas' },
  { usuario: 'visitante', clave: 'visita123', rol: 'Usuario común', detalle: 'Solo contenido público; el prototipo queda restringido' },
]
