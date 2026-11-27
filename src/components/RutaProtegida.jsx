import { Navigate, useLocation } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'

// Solo ESCONDE pantallas. La seguridad real la hacen las políticas RLS de la base de datos.
export default function RutaProtegida({ rol, children }) {
  const { sesion, perfil, cargando } = useAuth()
  const location = useLocation()

  if (cargando) return <p role="status">Cargando…</p>

  if (!sesion) {
    const login = rol === 'empresa' ? '/empresa/login' : '/login'
    return <Navigate to={login} replace state={{ desde: location.pathname }} />
  }

  if (perfil.rol !== rol) {
    return <Navigate to={perfil.rol === 'empresa' ? '/empresa/vacantes' : '/'} replace />
  }

  return children
}
