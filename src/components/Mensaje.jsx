// Aviso para el usuario. role="alert" para errores, role="status" para lo demás,
// así los lectores de pantalla lo anuncian sin mover el foco.
export default function Mensaje({ tipo = 'info', children }) {
  if (!children) return null
  return (
    <p className={`mensaje mensaje--${tipo}`} role={tipo === 'error' ? 'alert' : 'status'}>
      {children}
    </p>
  )
}
