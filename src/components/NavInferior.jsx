import { NavLink, useLocation, useNavigate } from 'react-router-dom'
import { supabase } from '../lib/supabase'
import { useAuth } from '../context/AuthContext'

// Barra inferior para teléfono (layout.css la oculta en computadora)
const SIN_BARRA = ['/login', '/empresa/login', '/registro', '/empresa/registro']

export default function NavInferior() {
  const { sesion, perfil } = useAuth()
  const { pathname } = useLocation()
  const navigate = useNavigate()

  if (SIN_BARRA.includes(pathname)) return null

  async function cerrarSesion() {
    await supabase.auth.signOut()
    navigate('/')
  }

  const salirOEntrar = sesion ? (
    <button type="button" onClick={cerrarSesion}>
      <img src="/imagenes/salir-oscuro.svg" alt="" />
      Salir
    </button>
  ) : (
    <NavLink to="/login">
      <img src="/imagenes/perfil.svg" alt="" />
      Entrar
    </NavLink>
  )

  if (perfil?.rol === 'empresa') {
    return (
      <nav className="nav-inferior" aria-label="Navegación de empresa">
        <NavLink to="/empresa/vacantes" end>
          <img src="/imagenes/mis-vacantes.svg" alt="" />
          Mis vacantes
        </NavLink>
        <NavLink to="/empresa/vacantes/nueva">
          <img src="/imagenes/mis-empleos.svg" alt="" />
          Publicar
        </NavLink>
        {salirOEntrar}
      </nav>
    )
  }

  return (
    <nav className="nav-inferior" aria-label="Navegación móvil">
      <NavLink to="/" end>
        <img src="/imagenes/buscar.svg" alt="" />
        Buscar
      </NavLink>
      <NavLink to="/mis-solicitudes">
        <img src="/imagenes/mis-empleos.svg" alt="" />
        Mis empleos
      </NavLink>
      {salirOEntrar}
      <a href="#ayuda">
        <img src="/imagenes/ayuda.svg" alt="" />
        Ayuda
      </a>
    </nav>
  )
}
