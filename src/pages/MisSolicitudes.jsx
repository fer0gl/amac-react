import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { supabase } from '../lib/supabase'
import { usePagina } from '../lib/usePagina'
import { fecha } from '../lib/formato'
import { useAuth } from '../context/AuthContext'
import EtiquetaEstatus from '../components/EtiquetaEstatus'
import Mensaje from '../components/Mensaje'

const SE_PUEDE_CANCELAR = ['Enviada', 'En revisión'] // RF-006: no cancelar "Aceptada"/"Rechazada"

// RF-005, RF-006
export default function MisSolicitudes() {
  usePagina('Mis solicitudes', 'pagina-solicitudes')

  const { sesion } = useAuth()
  const [solicitudes, setSolicitudes] = useState([])
  const [cargando, setCargando] = useState(true)
  const [mensaje, setMensaje] = useState({ tipo: 'info', texto: '' })

  useEffect(() => {
    supabase
      .from('solicitudes')
      .select('id, estatus, creada_en, vacante:vacantes(id, titulo, ubicacion, horario, empresa:perfiles(nombre))')
      .eq('candidato_id', sesion.user.id)
      .order('creada_en', { ascending: false })
      .then(({ data, error }) => {
        if (error) setMensaje({ tipo: 'error', texto: 'No pudimos cargar tus solicitudes. Intenta de nuevo.' })
        setSolicitudes(data ?? [])
        setCargando(false)
      })
  }, [sesion.user.id])

  async function cancelar(solicitud) {
    // pedir confirmación antes
    if (!window.confirm(`¿Seguro que quieres cancelar tu solicitud a "${solicitud.vacante?.titulo}"?`)) return

    const { error } = await supabase.from('solicitudes').update({ estatus: 'Cancelada' }).eq('id', solicitud.id)
    if (error) {
      setMensaje({ tipo: 'error', texto: 'No se pudo cancelar la solicitud. Puede que la empresa ya la haya resuelto.' })
      return
    }
    setSolicitudes((lista) => lista.map((s) => (s.id === solicitud.id ? { ...s, estatus: 'Cancelada' } : s)))
    setMensaje({ tipo: 'exito', texto: 'Tu solicitud fue cancelada.' })
  }

  const activas = solicitudes.filter((s) => SE_PUEDE_CANCELAR.includes(s.estatus)).length

  return (
    <>
      <section className="encabezado-solicitudes">
        <h1>Mis postulaciones</h1>
        {!cargando && <p>Tienes {activas} {activas === 1 ? 'postulación activa' : 'postulaciones activas'}</p>}
      </section>

      <Mensaje tipo={mensaje.tipo}>{mensaje.texto}</Mensaje>
      {cargando && <p role="status">Cargando solicitudes…</p>}
      {!cargando && solicitudes.length === 0 && (
        <p>
          Todavía no te has postulado a ninguna vacante. <Link to="/">Buscar vacantes</Link>
        </p>
      )}

      <section className="lista-solicitudes">
        {solicitudes.map((s) => (
          <article key={s.id} className="tarjeta-solicitud">
            <div className="informacion-solicitud">
              <p className="fecha-solicitud">{fecha(s.creada_en)}</p>
              <h2>
                {s.vacante ? <Link to={`/vacantes/${s.vacante.id}`}>{s.vacante.titulo}</Link> : 'Vacante no disponible'}
              </h2>
              <p className="empresa-solicitud">{s.vacante?.empresa?.nombre}</p>
              {s.vacante && (
                <p className="detalles-solicitud">{s.vacante.ubicacion} | {s.vacante.horario}</p>
              )}
            </div>
            <div className="acciones-solicitud">
              <EtiquetaEstatus estatus={s.estatus} />
              {SE_PUEDE_CANCELAR.includes(s.estatus) && (
                <button type="button" className="boton-solicitud" onClick={() => cancelar(s)}>
                  Cancelar postulación
                </button>
              )}
            </div>
          </article>
        ))}
      </section>
    </>
  )
}
