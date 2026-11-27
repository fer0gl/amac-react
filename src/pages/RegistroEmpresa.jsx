import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { supabase } from '../lib/supabase'
import { usePagina } from '../lib/usePagina'
import { GIROS } from '../lib/formato'
import { traducirErrorRegistro } from '../lib/errores'
import Mensaje from '../components/Mensaje'

const VACIO = { nombre: '', giro: '', telefono: '', correo: '', contrasena: '' }

// RF-015 (versión simplificada): nombre de la empresa, giro, teléfono, correo y contraseña
export default function RegistroEmpresa() {
  usePagina('Registro de empresa', 'pagina-registro-empresa')

  const navigate = useNavigate()
  const [datos, setDatos] = useState(VACIO)
  const [mensaje, setMensaje] = useState({ tipo: 'info', texto: '' })
  const [enviando, setEnviando] = useState(false)

  const cambiar = (e) => setDatos({ ...datos, [e.target.name]: e.target.value })

  async function registrar(e) {
    e.preventDefault()
    setEnviando(true)
    setMensaje({ tipo: 'info', texto: '' })

    const { data, error } = await supabase.auth.signUp({
      email: datos.correo.trim(),
      password: datos.contrasena,
      options: {
        data: { rol: 'empresa', nombre: datos.nombre.trim(), giro: datos.giro, telefono: datos.telefono.trim() },
      },
    })
    setEnviando(false)

    if (error) {
      setMensaje({ tipo: 'error', texto: traducirErrorRegistro(error) })
    } else if (data.session) {
      navigate('/empresa/vacantes', { state: { mensaje: '¡Bienvenida tu empresa a AMAC! Ya puedes publicar vacantes.' } })
    } else {
      setMensaje({ tipo: 'exito', texto: 'Cuenta creada. Revisa tu correo para confirmarla y después inicia sesión.' })
    }
  }

  return (
    <>
      <Link to="/empresa/login" className="regresar">
        <img src="/imagenes/flecha.svg" alt="" />
        Regresar
      </Link>

      <h1>Registro de Empresa</h1>

      <form onSubmit={registrar} className="formulario-empresa">
        <section className="seccion-empresa">
          <h2>Datos de la empresa</h2>
          <div className="campos-empresa">
            <div className="campo-empresa">
              <label htmlFor="nombre">Nombre de la empresa</label>
              <input type="text" id="nombre" name="nombre" value={datos.nombre} onChange={cambiar}
                placeholder="Nombre de la empresa" autoComplete="organization" required />
            </div>
            <div className="campo-empresa">
              <label htmlFor="giro">Industria/Giro</label>
              <select id="giro" name="giro" value={datos.giro} onChange={cambiar} required>
                <option value="">Seleccionar</option>
                {GIROS.map((g) => <option key={g} value={g}>{g}</option>)}
              </select>
            </div>
            <div className="campo-empresa">
              <label htmlFor="telefono">Teléfono</label>
              <input type="tel" id="telefono" name="telefono" value={datos.telefono} onChange={cambiar}
                placeholder="10 dígitos" autoComplete="tel" pattern="[0-9 ()+-]{10,}" title="Escribe al menos 10 dígitos" required />
            </div>
            <div className="campo-empresa">
              <label htmlFor="correo">Correo electrónico</label>
              <input type="email" id="correo" name="correo" value={datos.correo} onChange={cambiar}
                placeholder="Correo electrónico" autoComplete="email" required />
            </div>
            <div className="campo-empresa">
              <label htmlFor="contrasena">Contraseña</label>
              <input type="password" id="contrasena" name="contrasena" value={datos.contrasena} onChange={cambiar}
                placeholder="Mínimo 6 caracteres" autoComplete="new-password" minLength="6" required />
            </div>
          </div>
        </section>

        <div className="aceptaciones-empresa">
          <label><input type="checkbox" required /> Acepto los Términos y Condiciones</label>
          <label><input type="checkbox" required /> Acepto el Aviso de Privacidad</label>
        </div>

        <Mensaje tipo={mensaje.tipo}>{mensaje.texto}</Mensaje>

        <button type="submit" className="boton-registrar-empresa" disabled={enviando}>
          {enviando ? 'Registrando…' : 'Registrarme'}
        </button>
        <p className="enlace-login-empresa">
          ¿Ya tienes una cuenta? <Link to="/empresa/login">Inicia sesión aquí</Link>
        </p>
      </form>
    </>
  )
}
