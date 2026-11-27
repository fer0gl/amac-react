import { useLocation } from 'react-router-dom'

const SIN_PIE = ['/login', '/empresa/login']

export default function Pie() {
  const { pathname } = useLocation()
  if (SIN_PIE.includes(pathname)) return null

  return (
    <footer className="pie-pagina" id="ayuda">
      <p>© 2026 AMAC. Todos los derechos reservados.</p>
      <div className="enlaces-footer">
        <span>Aviso de privacidad</span>
        <span>Términos de uso</span>
        <span>Soporte</span>
      </div>
    </footer>
  )
}
