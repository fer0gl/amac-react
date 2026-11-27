// Etiqueta de color para el estatus de una solicitud.
// "base" es la clase de la página: estado-solicitud (candidato) o estado-candidato (empresa).
const CLASES = {
  Enviada: 'pendiente',
  'En revisión': 'revision',
  Aceptada: 'aceptado',
  Rechazada: 'rechazado',
  Cancelada: 'cancelada',
}

export default function EtiquetaEstatus({ estatus, base = 'estado-solicitud' }) {
  return <span className={`${base} ${CLASES[estatus] ?? ''}`}>{estatus}</span>
}
