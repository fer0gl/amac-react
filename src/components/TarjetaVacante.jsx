import { Link } from 'react-router-dom'
import { sueldo } from '../lib/formato'

// Lo que en la Entrega 2 era <article class="tarjeta-vacante"> repetido 6 veces
export default function TarjetaVacante({ vacante }) {
  const ruta = `/vacantes/${vacante.id}`

  return (
    <article className="tarjeta-vacante">
      <div className="encabezado-vacante">
        <h3>{vacante.titulo}</h3>
        <div className="acciones-vacante">
          <Link to={ruta} className="boton-detalles" aria-label={`Ver detalles de ${vacante.titulo}`}>
            Ver detalles →
          </Link>
          <Link to={`${ruta}#postular`} className="boton-postular" aria-label={`Postularse a ${vacante.titulo}`}>
            Postularse
          </Link>
        </div>
      </div>
      <p className="empresa">
        <img src="/imagenes/empresa.svg" alt="" />
        {vacante.empresa?.nombre}
      </p>
      <p className="salario">
        <img src="/imagenes/salario.svg" alt="" />
        {sueldo(vacante.sueldo)}
      </p>
      <p className="ubicacion">
        <img src="/imagenes/ubicacion.svg" alt="" />
        {vacante.ubicacion}
      </p>
      <p className="horario">
        <img src="/imagenes/mis-empleos.svg" alt="" />
        {vacante.horario} · {vacante.categoria}
      </p>
    </article>
  )
}
