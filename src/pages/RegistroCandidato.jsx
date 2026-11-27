import { useState } from 'react'
import { Link } from 'react-router-dom'
import { supabase } from '../lib/supabase'
import { usePagina } from '../lib/usePagina'
import Mensaje from '../components/Mensaje'
import { traducirErrorRegistro } from '../lib/errores'

const VACIO = { nombre: '', apellidos: '', edad: '', correo: '', contrasena: '', telefono: '', colonia: '', experiencia: '' }

// RF-011, RF-012, RF-013
export default function RegistroCandidato() {
  usePagina('Registro de candidato', 'pagina-registro')

  const [datos, setDatos] = useState(VACIO)
  const [mensaje, setMensaje] = useState({ tipo: 'info', texto: '' })
  const [enviando, setEnviando] = useState(false)
  const [listo, setListo] = useState(false)

  const cambiar = (e) => setDatos({ ...datos, [e.target.name]: e.target.value })

  async function registrarme(e) {
    e.preventDefault()
    setEnviando(true)
    setMensaje({ tipo: 'info', texto: '' })

    // Los datos extra viajan en options.data y el trigger crear_perfil() los guarda en perfiles
    const { data, error } = await supabase.auth.signUp({
      email: datos.correo.trim(),
      password: datos.contrasena,
      options: {
        data: {
          rol: 'candidato',
          nombre: `${datos.nombre.trim()} ${datos.apellidos.trim()}`.trim(),
          telefono: datos.telefono.trim(),
          edad: datos.edad,
          colonia: datos.colonia.trim(),
          experiencia: datos.experiencia.trim(),
        },
      },
    })
    setEnviando(false)

    if (error) {
      setMensaje({ tipo: 'error', texto: traducirErrorRegistro(error) })
      return
    }
    setListo(true)
    setMensaje({
      tipo: 'exito',
      texto: data.session
        ? 'Tu cuenta fue creada. AMAC revisará tu registro; cuando sea aprobado podrás postularte a vacantes.'
        : 'Tu cuenta fue creada. Revisa tu correo para confirmarla y después inicia sesión.',
    })
  }

  if (listo) {
    return (
      <section className="contenedor-registro">
        <div className="encabezado-registro">
          <h1>¡Registro completo!</h1>
        </div>
        <Mensaje tipo="exito">{mensaje.texto}</Mensaje>
        <p className="enlace-iniciar"><Link to="/">Ver vacantes disponibles</Link></p>
      </section>
    )
  }

  return (
    <>
      <Link to="/login" className="regresar">
        <img src="/imagenes/flecha.svg" alt="" />
        Regresar
      </Link>

      <section className="contenedor-registro">
        <div className="encabezado-registro">
          <h1>Registro de Candidato</h1>
          <p>Completa el formulario para unirte</p>
        </div>

        <form onSubmit={registrarme} className="formulario-registro">
          <section className="seccion-registro">
            <h2>Datos Personales</h2>
            <div className="campos-registro">
              <Campo id="nombre" etiqueta="Nombre" valor={datos.nombre} alCambiar={cambiar} placeholder="Tu nombre" autoComplete="given-name" />
              <Campo id="apellidos" etiqueta="Apellidos" valor={datos.apellidos} alCambiar={cambiar} placeholder="Tus apellidos" autoComplete="family-name" />
              <Campo id="edad" etiqueta="Edad" tipo="number" valor={datos.edad} alCambiar={cambiar} placeholder="Tu edad" min="18" max="120" />
              <Campo id="colonia" etiqueta="Colonia" valor={datos.colonia} alCambiar={cambiar} placeholder="Colonia donde vives" />
            </div>
          </section>

          <section className="seccion-registro">
            <h2>Datos de Contacto</h2>
            <div className="campos-registro">
              <Campo id="correo" etiqueta="Correo electrónico" tipo="email" valor={datos.correo} alCambiar={cambiar} placeholder="nombre@ejemplo.com" autoComplete="email" />
              <Campo id="telefono" etiqueta="Teléfono" tipo="tel" valor={datos.telefono} alCambiar={cambiar} placeholder="10 dígitos" autoComplete="tel" pattern="[0-9 ()+-]{10,}" title="Escribe al menos 10 dígitos" />
              <Campo id="contrasena" etiqueta="Contraseña" tipo="password" valor={datos.contrasena} alCambiar={cambiar} placeholder="Mínimo 6 caracteres" autoComplete="new-password" minLength="6" campoCompleto />
            </div>
          </section>

          <section className="seccion-registro">
            <h2>Experiencia y Habilidades</h2>
            <div className="campo-registro">
              <label htmlFor="experiencia">Cuéntanos sobre tu experiencia y habilidades</label>
              <textarea
                id="experiencia" name="experiencia" rows="5" value={datos.experiencia} onChange={cambiar} required
                placeholder="Describe tu experiencia laboral previa y tus principales habilidades..."
              />
            </div>
          </section>

          {/* RF-013: casillas obligatorias */}
          <div className="aceptaciones-registro">
            <label><input type="checkbox" required /> Acepto los Términos y Condiciones</label>
            <label><input type="checkbox" required /> Acepto el Aviso de Privacidad</label>
          </div>

          <Mensaje tipo={mensaje.tipo}>{mensaje.texto}</Mensaje>

          <button type="submit" className="boton-registrarse" disabled={enviando}>
            {enviando ? 'Registrando…' : 'Registrarme'}
          </button>
          <p className="enlace-iniciar">
            ¿Ya tienes una cuenta? <Link to="/login">Inicia sesión aquí</Link>
          </p>
        </form>
      </section>
    </>
  )
}

function Campo({ id, etiqueta, tipo = 'text', valor, alCambiar, campoCompleto, ...resto }) {
  return (
    <div className={`campo-registro${campoCompleto ? ' campo-completo' : ''}`}>
      <label htmlFor={id}>{etiqueta}</label>
      <input type={tipo} id={id} name={id} value={valor} onChange={alCambiar} required {...resto} />
    </div>
  )
}
