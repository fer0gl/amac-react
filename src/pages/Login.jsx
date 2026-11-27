import { useState } from 'react'
import { Link, Navigate, useLocation } from 'react-router-dom'
import { supabase } from '../lib/supabase'
import { usePagina } from '../lib/usePagina'
import { useAuth } from '../context/AuthContext'
import Mensaje from '../components/Mensaje'

// RF-008. Una sola página para las dos variantes: tipo="candidato" (/login) y tipo="empresa" (/empresa/login)
export default function Login({ tipo = 'candidato' }) {
  const esEmpresa = tipo === 'empresa'
  usePagina(esEmpresa ? 'Inicio de sesión de empresa' : 'Iniciar sesión', 'pagina-login')

  const { perfil } = useAuth()
  const location = useLocation()
  const [correo, setCorreo] = useState('')
  const [contrasena, setContrasena] = useState('')
  const [mensaje, setMensaje] = useState('')
  const [enviando, setEnviando] = useState(false)

  // Con la sesión iniciada (y el perfil cargado) mandamos a la persona a su pantalla
  if (perfil) {
    const inicio = perfil.rol === 'empresa' ? '/empresa/vacantes' : '/'
    return <Navigate to={location.state?.desde ?? inicio} replace />
  }

  async function iniciarSesion(e) {
    e.preventDefault()
    setEnviando(true)
    setMensaje('')
    const { error } = await supabase.auth.signInWithPassword({ email: correo, password: contrasena })
    if (error) {
      setMensaje('Correo o contraseña incorrectos.') // no decir cuál falló
      setEnviando(false)
    }
    // Si salió bien, AuthContext detecta la sesión, carga el perfil y el <Navigate> de arriba redirige
  }

  return (
    <section className="tarjeta-login">
      <div className="logo-login">
        <Link to="/">
          <img src="/imagenes/logo-amac-login.svg" alt="AMAC, ir al inicio" />
        </Link>
      </div>

      <h1>
        <span className="titulo-telefono">{esEmpresa ? 'Inicia sesión de empresa' : '¡Bienvenido!'}</span>
        <span className="titulo-computadora">{esEmpresa ? 'Inicia sesión como empresa' : 'Iniciar sesión'}</span>
      </h1>

      <form onSubmit={iniciarSesion}>
        <div className="campo-login">
          <label htmlFor="correo">Correo electrónico</label>
          <input
            type="email" id="correo" value={correo} onChange={(e) => setCorreo(e.target.value)}
            placeholder="Ej. nombre@correo.com" autoComplete="email" required
          />
        </div>
        <div className="campo-login">
          <label htmlFor="contrasena">Contraseña</label>
          <input
            type="password" id="contrasena" value={contrasena} onChange={(e) => setContrasena(e.target.value)}
            placeholder="Ingresa tu contraseña" autoComplete="current-password" required
          />
        </div>

        <Mensaje tipo="error">{mensaje}</Mensaje>

        <button type="submit" className="boton-iniciar" disabled={enviando}>
          {enviando ? 'Entrando…' : 'Iniciar sesión'}
        </button>
      </form>

      <div className="registro-login">
        <p>¿No tienes una cuenta?</p>
        <Link to={esEmpresa ? '/empresa/registro' : '/registro'}>Regístrate aquí</Link>
        <p>{esEmpresa ? '¿Buscas empleo?' : '¿Eres una empresa?'}</p>
        <Link to={esEmpresa ? '/login' : '/empresa/login'}>Inicia sesión aquí</Link>
      </div>
    </section>
  )
}
