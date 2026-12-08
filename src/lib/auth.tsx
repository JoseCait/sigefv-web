import { createContext, useContext, useState, type ReactNode } from 'react'
import type { Rol, Usuario } from './tipos'
import { useStore } from './store'
import { puede, type Permiso } from './permisos'

const CLAVE = 'sigefv-sesion-v1'
interface AuthApi { user?: Usuario; rol?: Rol; iniciar: (u: string, c: string) => Promise<{ ok: boolean; error?: string }>; cerrar: () => void; can: (p: Permiso) => boolean }
const Ctx = createContext<AuthApi | null>(null)

/** Autenticación SIMULADA en el navegador, solo para demostración académica. No protege información real. */
export function AuthProvider({ children }: { children: ReactNode }) {
  const { estado } = useStore()
  const [id, setId] = useState<string | undefined>(() => { try { return localStorage.getItem(CLAVE) ?? undefined } catch { return undefined } })
  const user = estado.usuarios.find(u => u.id === id && u.activo)
  const api: AuthApi = {
    user, rol: user?.rol,
    iniciar: async (usuario, clave) => {
      await new Promise(r => setTimeout(r, 900))
      const u = estado.usuarios.find(x => x.usuario === usuario.trim().toLowerCase() && x.clave === clave)
      if (!u) return { ok: false, error: 'Usuario o contraseña incorrectos.' }
      if (!u.activo) return { ok: false, error: 'La cuenta está desactivada.' }
      setId(u.id); try { localStorage.setItem(CLAVE, u.id) } catch { /* ignorar */ }
      return { ok: true }
    },
    cerrar: () => { setId(undefined); try { localStorage.removeItem(CLAVE) } catch { /* ignorar */ } },
    can: p => puede(user?.rol, p),
  }
  return <Ctx.Provider value={api}>{children}</Ctx.Provider>
}
export const useAuth = () => { const c = useContext(Ctx); if (!c) throw new Error('AuthProvider ausente'); return c }
