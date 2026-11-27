import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { supabase } from '../lib/supabase'
import { usePagina } from '../lib/usePagina'
import { CATEGORIAS, HORARIOS } from '../lib/formato'
import { useAuth } from '../context/AuthContext'
import Mensaje from '../components/Mensaje'

const VACIO = {
  titulo: '', sueldo: '', ubicacion: '', horario: '', categoria: '',
  descripcion: '', requisitos: '', prestaciones: '', porTelefono: 'no', telefono: '',
}
const TEXTOS = ['titulo', 'ubicacion', 'descripcion', 'requisitos', 'prestaciones']

// RF-019: todos los campos obligatorios validados; teléfono solo si elige postulaciones por teléfono
export default function PublicarVacante() {
  usePagina('Publicar vacante', 'pagina-registro-empresa')

  const { perfil } = useAuth()
  const navigate = useNavigate()
  const [datos, setDatos] = useState(VACIO)
  const [mensaje, setMensaje] = useState('')
  const [enviando, setEnviando] = useState(false)

  const cambiar = (e) => setDatos({ ...datos, [e.target.name]: e.target.value })
  const conTelefono = datos.porTelefono === 'si'

  async function publicar(e) {
    e.preventDefault()
    // "required" no detecta campos llenos solo con espacios
    if (TEXTOS.some((campo) => !datos[campo].trim())) {
      setMensaje('Completa todos los campos obligatorios.')
      return
    }
    if (Number(datos.sueldo) <= 0) {
      setMensaje('El sueldo debe ser mayor a 0.')
      return
    }

    setEnviando(true)
    setMensaje('')
    const { error } = await supabase.from('vacantes').insert({
      empresa_id: perfil.id,
      titulo: datos.titulo.trim(),
      sueldo: Number(datos.sueldo),
      ubicacion: datos.ubicacion.trim(),
      horario: datos.horario,
      categoria: datos.categoria,
      descripcion: datos.descripcion.trim(),
      requisitos: datos.requisitos.trim(),
      prestaciones: datos.prestaciones.trim(),
      telefono_contacto: conTelefono ? datos.telefono.trim() : null, // null = solo por la plataforma
    })
    setEnviando(false)

    if (error) {
      setMensaje('No se pudo publicar la vacante. Revisa los datos e intenta de nuevo.')
      return
    }
    navigate('/empresa/vacantes', { state: { mensaje: `La vacante "${datos.titulo.trim()}" fue publicada.` } })
  }

  return (
    <>
      <Link to="/empresa/vacantes" className="regresar">
        <img src="/imagenes/flecha.svg" alt="" />
        Regresar
      </Link>

      <h1>Publicar vacante</h1>

      <form onSubmit={publicar} className="formulario-empresa">
        <section className="seccion-empresa">
          <h2>Datos del puesto</h2>
          <div className="campos-empresa">
            <div className="campo-empresa campo-completo">
              <label htmlFor="titulo">Nombre del puesto</label>
              <input type="text" id="titulo" name="titulo" value={datos.titulo} onChange={cambiar} placeholder="Ej. Cajero" required />
            </div>
            <div className="campo-empresa">
              <label htmlFor="sueldo">Sueldo mensual (MXN)</label>
              <input type="number" id="sueldo" name="sueldo" value={datos.sueldo} onChange={cambiar} min="1" step="0.01" placeholder="Ej. 7500" required />
            </div>
            <div className="campo-empresa">
              <label htmlFor="ubicacion">Ubicación</label>
              <input type="text" id="ubicacion" name="ubicacion" value={datos.ubicacion} onChange={cambiar} placeholder="Ej. Monterrey, Nuevo León" required />
            </div>
            <div className="campo-empresa">
              <label htmlFor="horario">Horario</label>
              <select id="horario" name="horario" value={datos.horario} onChange={cambiar} required>
                <option value="">Seleccionar</option>
                {HORARIOS.map((h) => <option key={h} value={h}>{h}</option>)}
              </select>
            </div>
            <div className="campo-empresa">
              <label htmlFor="categoria">Categoría</label>
              <select id="categoria" name="categoria" value={datos.categoria} onChange={cambiar} required>
                <option value="">Seleccionar</option>
                {CATEGORIAS.map((c) => <option key={c} value={c}>{c}</option>)}
              </select>
            </div>
          </div>
        </section>

        <section className="seccion-empresa">
          <h2>Descripción</h2>
          <div className="campos-empresa">
            <AreaTexto id="descripcion" etiqueta="Descripción del puesto" valor={datos.descripcion} alCambiar={cambiar}
              ayuda="¿Qué hará la persona en este trabajo?" />
            <AreaTexto id="requisitos" etiqueta="Requisitos" valor={datos.requisitos} alCambiar={cambiar}
              ayuda="Escribe un requisito por línea." />
            <AreaTexto id="prestaciones" etiqueta="Prestaciones" valor={datos.prestaciones} alCambiar={cambiar}
              ayuda="Escribe una prestación por línea." />
          </div>
        </section>

        <section className="seccion-empresa">
          <h2>Postulaciones</h2>
          <fieldset className="campo-empresa grupo-opciones">
            <legend>¿Cómo quieres recibir postulaciones?</legend>
            <label>
              <input type="radio" name="porTelefono" value="no" checked={!conTelefono} onChange={cambiar} />
              Solo por la plataforma
            </label>
            <label>
              <input type="radio" name="porTelefono" value="si" checked={conTelefono} onChange={cambiar} />
              Por la plataforma y por teléfono
            </label>
          </fieldset>
          {conTelefono && (
            <div className="campo-empresa">
              <label htmlFor="telefono">Teléfono de contacto</label>
              <input type="tel" id="telefono" name="telefono" value={datos.telefono} onChange={cambiar}
                placeholder="10 dígitos" pattern="[0-9 ()+-]{10,}" title="Escribe al menos 10 dígitos" required />
            </div>
          )}
        </section>

        <Mensaje tipo="error">{mensaje}</Mensaje>

        <button type="submit" className="boton-registrar-empresa" disabled={enviando}>
          {enviando ? 'Publicando…' : 'Publicar vacante'}
        </button>
      </form>
    </>
  )
}

function AreaTexto({ id, etiqueta, valor, alCambiar, ayuda }) {
  return (
    <div className="campo-empresa campo-completo">
      <label htmlFor={id}>{etiqueta}</label>
      <p className="ayuda-campo" id={`${id}-ayuda`}>{ayuda}</p>
      <textarea id={id} name={id} rows="4" value={valor} onChange={alCambiar} aria-describedby={`${id}-ayuda`} required />
    </div>
  )
}
