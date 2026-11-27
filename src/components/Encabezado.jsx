import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom'
import { supabase } from '../lib/supabase'
import { useAuth } from '../context/AuthContext'

// Las pantallas de inicio de sesión no llevan encabezado (igual que en la Entrega 2)
const SIN_ENCABEZADO = ['/login', '/empresa/login']

export default function Encabezado() {
  const { sesion, perfil } = useAuth()
  const { pathname } = useLocation()
  const navigate = useNavigate()

  if (SIN_ENCABEZADO.includes(pathname)) return null

  const esEmpresa = perfil?.rol === 'empresa'

  async function cerrarSesion() {
    await supabase.auth.signOut() // RF-009
    navigate('/')
  }

  const botonSalir = sesion ? (
    <button type="button" className="salir" onClick={cerrarSesion} aria-label="Cerrar sesión">
      <img src="/imagenes/salir.svg" alt="" />
    </button>
  ) : null

  return (
    <>
      {/* encabezado de teléfono propio de "Mis solicitudes" (lo muestra mis_solicitudes.css) */}
      {pathname === '/mis-solicitudes' && (
        <div className="encabezado-solicitudes-movil">
          <Link to="/" className="flecha-regresar">
            <img src="/imagenes/flecha.svg" alt="Regresar" />
          </Link>
          {/* solo se ve en teléfono; en computadora se oculta y queda el h1 de la página */}
          <h1 className="titulo-solicitudes-movil">Mis solicitudes</h1>
        </div>
      )}

      <header className="encabezado">
        <nav className="navegacion" aria-label="Navegación principal">
          <Link to={esEmpresa ? '/empresa/vacantes' : '/'} className="logo">
            <img src="/imagenes/logo-amac.svg" alt="AMAC Bolsa de trabajo" />
            <span className="texto-logo">Bolsa de trabajo</span>
          </Link>

          <div className="enlaces-nav">
            {esEmpresa ? (
              <>
                <NavLink to="/empresa/vacantes" end>Mis vacantes</NavLink>
                <NavLink to="/empresa/vacantes/nueva">Publicar vacante</NavLink>
              </>
            ) : (
              <>
                <NavLink to="/" end>Buscar empleo</NavLink>
                {perfil?.rol === 'candidato' && <NavLink to="/mis-solicitudes">Mis postulaciones</NavLink>}
              </>
            )}
            {sesion ? (
              <button type="button" className="enlace-salir" onClick={cerrarSesion}>Cerrar sesión</button>
            ) : (
              <NavLink to="/login">Iniciar sesión</NavLink>
            )}
          </div>

          <div className="acciones-encabezado">
            <a href="#ayuda" className="boton-ayuda">Ayuda</a>
            {botonSalir}
          </div>
        </nav>
      </header>
    </>
  )
}
