import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { supabase } from '../lib/supabase'
import { usePagina } from '../lib/usePagina'
import { fecha, telefonoParaEnlace } from '../lib/formato'
import { useAuth } from '../context/AuthContext'
import EtiquetaEstatus from '../components/EtiquetaEstatus'
import Mensaje from '../components/Mensaje'

const ESTATUS_EMPRESA = ['En revisión', 'Aceptada', 'Rechazada']

// RF-022: solicitudes de una vacante (nombre, edad, colonia, experiencia). RF-024: cambio de estatus
export default function SolicitudesRecibidas() {
  usePagina('Candidatos', 'pagina-empresa', 'pagina-candidatos-empresa')

  const { id } = useParams()
  const { perfil } = useAuth()
  const [vacante, setVacante] = useState(null)
  const [solicitudes, setSolicitudes] = useState([])
  const [cargando, setCargando] = useState(true)
  const [mensaje, setMensaje] = useState({ tipo: 'info', texto: '' })

  useEffect(() => {
    async function cargar() {
      const [resVacante, resSolicitudes] = await Promise.all([
        supabase.from('vacantes').select('id, titulo').eq('id', id).eq('empresa_id', perfil.id).maybeSingle(),
        supabase
          .from('solicitudes')
          .select('id, estatus, creada_en, candidato:perfiles(nombre, edad, colonia, experiencia, telefono)')
          .eq('vacante_id', id)
          .neq('estatus', 'Cancelada')
          .order('creada_en', { ascending: true }),
      ])
      if (resSolicitudes.error) setMensaje({ tipo: 'error', texto: 'No pudimos cargar las solicitudes. Intenta de nuevo.' })
      setVacante(resVacante.data)
      setSolicitudes(resSolicitudes.data ?? [])
      setCargando(false)
    }
    cargar()
  }, [id, perfil.id])

  async function cambiarEstatus(solicitud, estatus) {
    const anterior = solicitud.estatus
    setSolicitudes((lista) => lista.map((s) => (s.id === solicitud.id ? { ...s, estatus } : s)))

    const { error } = await supabase.from('solicitudes').update({ estatus }).eq('id', solicitud.id)
    if (error) {
      // regresar al estatus anterior si la base de datos no lo aceptó
      setSolicitudes((lista) => lista.map((s) => (s.id === solicitud.id ? { ...s, estatus: anterior } : s)))
      setMensaje({ tipo: 'error', texto: 'No se pudo cambiar el estatus. Puede que el candidato haya cancelado su solicitud.' })
      return
    }
    setMensaje({ tipo: 'exito', texto: `Estatus de ${solicitud.candidato?.nombre} cambiado a "${estatus}".` })
  }

  if (cargando) return <p role="status">Cargando candidatos…</p>

  if (!vacante) {
    return (
      <>
        <Link to="/empresa/vacantes" className="regresar-candidatos">← Regresar</Link>
        <h1>Vacante no encontrada</h1>
        <p>Esta vacante no existe o no pertenece a tu empresa.</p>
      </>
    )
  }

  return (
    <>
      <Link to="/empresa/vacantes" className="regresar-candidatos">← Regresar</Link>

      <section className="encabezado-candidatos">
        <h1>Candidatos</h1>
        <p>{vacante.titulo}</p>
      </section>

      <Mensaje tipo={mensaje.tipo}>{mensaje.texto}</Mensaje>
      {solicitudes.length === 0 && <p>Esta vacante todavía no tiene solicitudes.</p>}

      <section className="lista-candidatos-empresa">
        {solicitudes.map((s) => {
          const c = s.candidato ?? {}
          const idSelect = `estatus-${s.id}`
          return (
            <article key={s.id} className="tarjeta-candidato-empresa">
              <div className="informacion-candidato">
                <div className="encabezado-tarjeta-candidato">
                  <div className="avatar-candidato">
                    <img src="/imagenes/perfil.svg" alt="" />
                  </div>
                  <div className="datos-candidato">
                    <h2>{c.nombre}</h2>
                    <p>{[c.edad && `${c.edad} años`, c.colonia].filter(Boolean).join(' • ')}</p>
                  </div>
                  <EtiquetaEstatus estatus={s.estatus} base="estado-candidato" />
                </div>
                <p className="experiencia-candidato">
                  <strong>Experiencia:</strong> {c.experiencia || 'Sin información.'}
                </p>
                <p className="fecha-postulacion">Se postuló el {fecha(s.creada_en)}</p>
                <div className="actualizar-estado-candidato">
                  <label htmlFor={idSelect}>Actualizar estado</label>
                  <select id={idSelect} value={s.estatus} onChange={(e) => cambiarEstatus(s, e.target.value)}>
                    {/* "Enviada" solo se muestra como estado inicial; la empresa no puede regresar a él */}
                    {s.estatus === 'Enviada' && <option value="Enviada" disabled>Enviada</option>}
                    {ESTATUS_EMPRESA.map((e) => <option key={e} value={e}>{e}</option>)}
                  </select>
                </div>
              </div>
              {c.telefono && (
                <a href={`tel:${telefonoParaEnlace(c.telefono)}`} className="boton-ver-perfil">
                  <img src="/imagenes/perfil_blanco.svg" alt="" />
                  Llamar a {c.nombre?.split(' ')[0]}
                </a>
              )}
            </article>
          )
        })}
      </section>
    </>
  )
}
