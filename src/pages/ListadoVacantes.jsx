import { useEffect, useState } from 'react'
import { supabase } from '../lib/supabase'
import { usePagina } from '../lib/usePagina'
import { CATEGORIAS, HORARIOS } from '../lib/formato'
import TarjetaVacante from '../components/TarjetaVacante'
import Mensaje from '../components/Mensaje'

// Quita caracteres que romperían el filtro .or() de Supabase (comas, paréntesis, comodines)
const limpiar = (texto) => texto.replace(/[,()%*\\]/g, ' ').trim()

export default function ListadoVacantes() {
  usePagina('Vacantes disponibles')

  const [vacantes, setVacantes] = useState([])
  const [texto, setTexto] = useState('')        // lo que se escribe en el buscador
  const [busqueda, setBusqueda] = useState('')  // lo que se busca (con pausa de 300 ms)
  const [horario, setHorario] = useState('')
  const [categoria, setCategoria] = useState('')
  const [cargando, setCargando] = useState(true)
  const [error, setError] = useState('')

  // Esperar a que la persona deje de escribir antes de consultar
  useEffect(() => {
    const espera = setTimeout(() => setBusqueda(limpiar(texto)), 300)
    return () => clearTimeout(espera)
  }, [texto])

  // RF-001, RF-002, RF-007: se vuelve a consultar cuando cambia la búsqueda o un filtro
  useEffect(() => {
    let vigente = true // ignora respuestas viejas si la persona cambió el filtro mientras tanto

    async function cargar() {
      setCargando(true)
      let consulta = supabase
        .from('vacantes')
        .select('id, titulo, sueldo, ubicacion, horario, categoria, empresa:perfiles(nombre)') // JOIN con la empresa
        .eq('estado', 'activa')
        .order('creada_en', { ascending: false })
      if (busqueda) consulta = consulta.or(`titulo.ilike.%${busqueda}%,ubicacion.ilike.%${busqueda}%`)
      if (horario) consulta = consulta.eq('horario', horario)
      if (categoria) consulta = consulta.eq('categoria', categoria)

      const { data, error } = await consulta
      if (!vigente) return
      setError(error ? 'No pudimos cargar las vacantes. Revisa tu conexión e intenta de nuevo.' : '')
      setVacantes(data ?? [])
      setCargando(false)
    }

    cargar()
    return () => { vigente = false }
  }, [busqueda, horario, categoria])

  return (
    <>
      <section className="introduccion">
        <h1>Tu próximo trabajo empieza aquí.</h1>
        <p>Explora las vacantes de AMAC y encuentra una oportunidad que se adapte a ti.</p>
      </section>

      <section className="buscador" aria-label="Buscar vacantes">
        <form role="search" onSubmit={(e) => { e.preventDefault(); setBusqueda(limpiar(texto)) }}>
          <label htmlFor="buscar-trabajo">Buscar trabajo</label>
          <input
            type="search"
            id="buscar-trabajo"
            value={texto}
            onChange={(e) => setTexto(e.target.value)}
            placeholder="Puesto o ubicación..."
          />
        </form>
      </section>

      <div className="contenido-vacantes">
        <section className="filtros" aria-label="Filtros de vacantes">
          <Filtro titulo="Horarios" nombre="horario" opciones={HORARIOS} valor={horario} alCambiar={setHorario} todos="Todos" />
          <Filtro titulo="Categorías" nombre="categoria" opciones={CATEGORIAS} valor={categoria} alCambiar={setCategoria} todos="Todas" />
        </section>

        <section className="vacantes" aria-busy={cargando}>
          <h2>Vacantes disponibles</h2>
          <Mensaje tipo="error">{error}</Mensaje>
          {cargando && <p role="status">Cargando vacantes…</p>}
          {!cargando && !error && vacantes.length === 0 && (
            <p role="status">No hay vacantes para mostrar.</p>
          )}
          {!cargando && vacantes.map((v) => <TarjetaVacante key={v.id} vacante={v} />)}
        </section>
      </div>
    </>
  )
}

// Menú desplegable con opciones de radio (mismo diseño de la Entrega 2)
function Filtro({ titulo, nombre, opciones, valor, alCambiar, todos }) {
  return (
    <details className="filtro">
      <summary>{valor ? `${titulo}: ${valor}` : titulo}</summary>
      <fieldset className="opciones-filtro">
        <legend className="solo-lectores">{titulo}</legend>
        {['', ...opciones].map((opcion) => (
          <label key={opcion || 'todos'}>
            <input
              type="radio"
              name={nombre}
              value={opcion}
              checked={valor === opcion}
              onChange={() => alCambiar(opcion)}
            />
            {opcion || todos}
          </label>
        ))}
      </fieldset>
    </details>
  )
}
