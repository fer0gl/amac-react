import { useEffect, useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { supabase } from '../lib/supabase'
import { usePagina } from '../lib/usePagina'
import { fecha } from '../lib/formato'
import { useAuth } from '../context/AuthContext'
import Mensaje from '../components/Mensaje'

// RF-020, RF-021: lista de mis vacantes con número de solicitudes; pausar / reactivar / cerrar
export default function EmpresaVacantes() {
  usePagina('Vacantes publicadas', 'pagina-empresa')

  const { perfil } = useAuth()
  const location = useLocation()
  const [vacantes, setVacantes] = useState([])
  const [cargando, setCargando] = useState(true)
  // Mensaje que llega desde otra pantalla (p. ej. "Vacante publicada")
  const [mensaje, setMensaje] = useState({ tipo: 'exito', texto: location.state?.mensaje ?? '' })

  useEffect(() => {
    supabase
      .from('vacantes')
      // trae el estatus de las solicitudes de cada vacante para contarlas (sin las canceladas)
      .select('id, titulo, estado, creada_en, solicitudes(estatus)')
      .eq('empresa_id', perfil.id)
      .order('creada_en', { ascending: false })
      .then(({ data, error }) => {
        if (error) setMensaje({ tipo: 'error', texto: 'No pudimos cargar tus vacantes. Intenta de nuevo.' })
        setVacantes(data ?? [])
        setCargando(false)
      })
  }, [perfil.id])

  async function cambiarEstado(vacante, estado) {
    if (estado === 'cerrada' && !window.confirm(`¿Cerrar la vacante "${vacante.titulo}"? Ya no recibirá postulaciones y no se podrá reactivar.`)) {
      return
    }
    const { error } = await supabase.from('vacantes').update({ estado }).eq('id', vacante.id)
    if (error) {
      setMensaje({ tipo: 'error', texto: 'No se pudo actualizar la vacante. Intenta de nuevo.' })
      return
    }
    setVacantes((lista) => lista.map((v) => (v.id === vacante.id ? { ...v, estado } : v)))
    const textos = { activa: 'reactivada', pausada: 'pausada', cerrada: 'cerrada' }
    setMensaje({ tipo: 'exito', texto: `La vacante "${vacante.titulo}" fue ${textos[estado]}.` })
  }

  return (
    <>
      <section className="encabezado-vacantes">
        <h1>Vacantes publicadas</h1>
        <Link to="/empresa/vacantes/nueva" className="boton-publicar">+ Publicar nueva vacante</Link>
      </section>

      <Mensaje tipo={mensaje.tipo}>{mensaje.texto}</Mensaje>
      {cargando && <p role="status">Cargando vacantes…</p>}
      {!cargando && vacantes.length === 0 && <p>Aún no has publicado vacantes.</p>}

      <section className="lista-vacantes-empresa">
        {vacantes.map((v) => {
          const total = (v.solicitudes ?? []).filter((s) => s.estatus !== 'Cancelada').length
          return (
            <article key={v.id} className="tarjeta-vacante-empresa">
              <div className="informacion-vacante-empresa">
                <div className="titulo-vacante-empresa">
                  <h2>{v.titulo}</h2>
                  <span className={`estado-vacante ${v.estado}`}>{v.estado.toUpperCase()}</span>
                </div>
                <p className="fecha-vacante">Publicada el {fecha(v.creada_en)}</p>
                <Link to={`/empresa/vacantes/${v.id}/solicitudes`} className="candidatos-vacante">
                  <img src="/imagenes/perfil.svg" alt="" />
                  {total} {total === 1 ? 'solicitud' : 'solicitudes'} →
                </Link>
              </div>

              {v.estado !== 'cerrada' && (
                <div className="acciones-vacante-empresa">
                  {v.estado === 'activa' ? (
                    <button type="button" className="boton-pausar" onClick={() => cambiarEstado(v, 'pausada')}>Pausar</button>
                  ) : (
                    <button type="button" className="boton-pausar" onClick={() => cambiarEstado(v, 'activa')}>Reactivar</button>
                  )}
                  <button type="button" className="boton-cerrar" onClick={() => cambiarEstado(v, 'cerrada')}>Cerrar vacante</button>
                </div>
              )}
            </article>
          )
        })}
      </section>
    </>
  )
}
