import { useEffect } from 'react'
import { Routes, Route, Link, useLocation } from 'react-router-dom'
import Encabezado from './components/Encabezado'
import NavInferior from './components/NavInferior'
import Pie from './components/Pie'
import RutaProtegida from './components/RutaProtegida'
import ListadoVacantes from './pages/ListadoVacantes'
import DetalleVacante from './pages/DetalleVacante'
import Login from './pages/Login'
import RegistroCandidato from './pages/RegistroCandidato'
import RegistroEmpresa from './pages/RegistroEmpresa'
import MisSolicitudes from './pages/MisSolicitudes'
import EmpresaVacantes from './pages/EmpresaVacantes'
import PublicarVacante from './pages/PublicarVacante'
import SolicitudesRecibidas from './pages/SolicitudesRecibidas'
import { usePagina } from './lib/usePagina'

export default function App() {
  return (
    <>
      <IrArriba />
      <a href="#principal" className="saltar-contenido">Saltar al contenido</a>
      <Encabezado />
      <main id="principal">
        <Routes>
          {/* Candidato y visitantes */}
          <Route path="/" element={<ListadoVacantes />} />
          <Route path="/vacantes/:id" element={<DetalleVacante />} />
          <Route path="/login" element={<Login tipo="candidato" />} />
          <Route path="/registro" element={<RegistroCandidato />} />
          <Route path="/mis-solicitudes"
            element={<RutaProtegida rol="candidato"><MisSolicitudes /></RutaProtegida>} />

          {/* Empresa */}
          <Route path="/empresa/login" element={<Login tipo="empresa" />} />
          <Route path="/empresa/registro" element={<RegistroEmpresa />} />
          <Route path="/empresa/vacantes"
            element={<RutaProtegida rol="empresa"><EmpresaVacantes /></RutaProtegida>} />
          <Route path="/empresa/vacantes/nueva"
            element={<RutaProtegida rol="empresa"><PublicarVacante /></RutaProtegida>} />
          <Route path="/empresa/vacantes/:id/solicitudes"
            element={<RutaProtegida rol="empresa"><SolicitudesRecibidas /></RutaProtegida>} />

          <Route path="*" element={<NoEncontrada />} />
        </Routes>
      </main>
      <Pie />
      <NavInferior />
    </>
  )
}

// Al cambiar de pantalla, empezar desde arriba (salvo que la dirección tenga un #ancla, p. ej. #postular)
function IrArriba() {
  const { pathname, hash } = useLocation()
  useEffect(() => {
    if (!hash) window.scrollTo(0, 0)
  }, [pathname, hash])
  return null
}

function NoEncontrada() {
  usePagina('Página no encontrada')
  return (
    <>
      <h1>Página no encontrada</h1>
      <p>La dirección que buscas no existe. <Link to="/">Ver vacantes disponibles</Link></p>
    </>
  )
}
