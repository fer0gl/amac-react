import { createContext, useCallback, useContext, useEffect, useState } from 'react'
import { supabase } from '../lib/supabase'

const AuthContext = createContext(null)

export function AuthProvider({ children }) {
  const [sesion, setSesion] = useState(undefined) // undefined = todavía no sabemos
  const [perfilCargado, setPerfilCargado] = useState(null)

  // 1) Escuchar la sesión: al abrir la página, al iniciar y al cerrar sesión
  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => setSesion(data.session))
    const { data: { subscription } } = supabase.auth.onAuthStateChange((_evento, nuevaSesion) => {
      setSesion(nuevaSesion)
    })
    return () => subscription.unsubscribe()
  }, [])

  // 2) Cada vez que cambia el usuario, cargar su perfil (rol, nombre, aprobado...)
  const usuarioId = sesion?.user.id

  const recargarPerfil = useCallback(async () => {
    if (!usuarioId) return
    const { data } = await supabase.from('perfiles').select('*').eq('id', usuarioId).maybeSingle()
    // Si no hay fila de perfil guardamos uno vacío para no quedarnos "cargando" para siempre
    setPerfilCargado(data ?? { id: usuarioId, rol: null })
  }, [usuarioId])

  useEffect(() => {
    recargarPerfil()
  }, [recargarPerfil])

  // El perfil solo cuenta si es del usuario conectado ahora mismo
  const perfil = usuarioId && perfilCargado?.id === usuarioId ? perfilCargado : null
  // Cargando mientras no sabemos si hay sesión, o hay sesión pero falta su perfil.
  // (Así RutaProtegida no manda a /login en el instante entre iniciar sesión y leer el perfil.)
  const cargando = sesion === undefined || (Boolean(usuarioId) && !perfil)

  return (
    <AuthContext.Provider value={{ sesion, perfil, cargando, recargarPerfil }}>
      {children}
    </AuthContext.Provider>
  )
}

export const useAuth = () => useContext(AuthContext)
