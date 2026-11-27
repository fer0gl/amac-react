import { useEffect, useState } from 'react'
import { Link, useLocation, useParams } from 'react-router-dom'
import { supabase } from '../lib/supabase'
import { usePagina } from '../lib/usePagina'
import { lineas, sueldo, telefonoParaEnlace } from '../lib/formato'
import { useAuth } from '../context/AuthContext'
import Mensaje from '../components/Mensaje'
import EtiquetaEstatus from '../components/EtiquetaEstatus'

export default function DetalleVacante() {
  const { id } = useParams()
  const { sesion, perfil, recargarPerfil } = useAuth()
  const [vacante, setVacante] = useState(null)
  const [cargando, setCargando] = useState(true)
  const [solicitud, setSolicitud] = useState(null) // la mía, si ya me postulé
  const [mensaje, setMensaje] = useState({ tipo: 'info', texto: '' })
  const [enviando, setEnviando] = useState(false)

  usePagina(vacante ? vacante.titulo : 'Detalle de vacante', 'pagina-vacante')

  // RF-003: todos los datos de la vacante
  useEffect(() => {
    supabase
      .from('vacantes')
      .select('*, empresa:perfiles(nombre)')
      .eq('id', id)
      .maybeSingle()
      .then(({ data }) => {
        setVacante(data)
        setCargando(false)
      })
  }, [id])

  // Volver a leer el perfil: si AMAC acaba de aprobar al candidato en Supabase,
  // el botón "Postularse" aparece sin tener que cerrar sesión ni recargar.
  useEffect(() => {
    recargarPerfil()
  }, [recargarPerfil])

  // ¿Ya me postulé a esta vacante?
  const candidatoId = perfil?.rol === 'candidato' ? perfil.id : null
  useEffect(() => {
    if (!candidatoId) return
    supabase
      .from('solicitudes')
      .select('id, estatus')
      .eq('vacante_id', id)
      .eq('candidato_id', candidatoId)
      .maybeSingle()
      .then(({ data }) => setSolicitud(data))
  }, [id, candidatoId])

  // RF-004: postularme
  async function postularme() {
    setEnviando(true)
    const { data, error } = await supabase
      .from('solicitudes')
      .insert({ vacante_id: vacante.id, candidato_id: sesion.user.id })
      .select('id, estatus')
      .single()
    setEnviando(false)

    if (error?.code === '23505') setMensaje({ tipo: 'error', texto: 'Ya te postulaste a esta vacante.' }) // unique
    else if (error) setMensaje({ tipo: 'error', texto: 'Tu registro aún no ha sido aprobado por AMAC. Por favor espera.' })
    else {
      setSolicitud(data)
      setMensaje({ tipo: 'exito', texto: '¡Listo! Tu solicitud fue enviada.' })
    }
  }

  if (cargando) return <p role="status">Cargando vacante…</p>

  if (!vacante) {
    return (
      <>
        <Link to="/" className="regresar">← Regresar</Link>
        <h1>Vacante no encontrada</h1>
        <p>Esta vacante no existe o ya no está disponible.</p>
      </>
    )
  }

  const descripcion = lineas(vacante.descripcion)
  const requisitos = lineas(vacante.requisitos)
  const prestaciones = lineas(vacante.prestaciones)

  return (
    <>
      <Link to="/" className="regresar">← Regresar</Link>
      <div className="contenedor-detalle">
        <section className="detalle-vacante">
          <div className="encabezado-detalle">
            <h1>{vacante.titulo}</h1>
            <p className="nombre-empresa">{vacante.empresa?.nombre}</p>
            <p className="ubicacion">{vacante.ubicacion}</p>
          </div>

          <div className="informacion-empleo">
            <div className="dato-empleo">
              <h2>Salario</h2>
              <p>{sueldo(vacante.sueldo)}</p>
            </div>
            <div className="dato-empleo">
              <h2>Horario</h2>
              <p>{vacante.horario}</p>
            </div>
            <div className="dato-empleo">
              <h2>Categoría</h2>
              <p>{vacante.categoria}</p>
            </div>
          </div>

          <section className="descripcion-vacante">
            <h2>Descripción del puesto</h2>
            {descripcion.map((parrafo, i) => <p key={i}>{parrafo}</p>)}
          </section>

          <section className="requisitos">
            <h2>Requisitos</h2>
            <ul>{requisitos.map((r, i) => <li key={i}>{r}</li>)}</ul>
          </section>

          <section className="prestaciones">
            <h2>Prestaciones</h2>
            <ul>{prestaciones.map((p, i) => <li key={i}>{p}</li>)}</ul>
          </section>
        </section>

        <aside className="tarjeta-postulacion" id="postular">
          <h2>¿Te interesa el puesto?</h2>
          <div className="acciones-detalle">
            <AccionPostular
              vacante={vacante}
              sesion={sesion}
              perfil={perfil}
              solicitud={solicitud}
              enviando={enviando}
              alPostular={postularme}
            />
          </div>
          <Mensaje tipo={mensaje.tipo}>{mensaje.texto}</Mensaje>
          {mensaje.tipo === 'exito' && <Link to="/mis-solicitudes">Ver mis solicitudes</Link>}

          {/* RF-051: botón "Llamar" solo si la vacante tiene teléfono */}
          <section className="contacto-vacante">
            <h2>Contacto</h2>
            {vacante.telefono_contacto ? (
              <>
                <p>¿Tienes dudas o prefieres aplicar por teléfono?</p>
                <p>Tel: {vacante.telefono_contacto}</p>
                <a href={`tel:${telefonoParaEnlace(vacante.telefono_contacto)}`} className="boton-llamar">
                  Llamar
                </a>
              </>
            ) : (
              <p>Esta vacante recibe postulaciones solo por la plataforma.</p>
            )}
          </section>
        </aside>
      </div>
    </>
  )
}

// Decide qué mostrar en lugar del botón según quién está viendo la vacante
function AccionPostular({ vacante, sesion, perfil, solicitud, enviando, alPostular }) {
  const location = useLocation()

  if (!sesion) {
    return (
      <Link to="/login" state={{ desde: location.pathname }} className="boton-postular">
        Inicia sesión para postularte
      </Link>
    )
  }
  if (perfil?.rol !== 'candidato') {
    return <p>Solo las cuentas de candidato pueden postularse.</p>
  }
  if (solicitud) {
    return (
      <p>
        {solicitud.estatus === 'Cancelada' ? 'Cancelaste tu postulación a esta vacante.' : 'Ya te postulaste a esta vacante.'}{' '}
        <EtiquetaEstatus estatus={solicitud.estatus} />
      </p>
    )
  }
  if (vacante.estado !== 'activa') {
    return <p>Esta vacante ya no recibe postulaciones.</p>
  }
  if (!perfil.aprobado) {
    return <p>Tu registro está en revisión por AMAC. Podrás postularte en cuanto sea aprobado.</p>
  }
  return (
    <button type="button" className="boton-postular" onClick={alPostular} disabled={enviando}>
      {enviando ? 'Enviando…' : 'Postularse ahora'}
    </button>
  )
}
