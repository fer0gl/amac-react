import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom'
import { AuthProvider } from './context/AuthContext'
import { configurado } from './lib/supabase'
import App from './App'

// Estilos generales de la Entrega 2
import './styles/variables.css'
import './styles/base.css'
import './styles/layout.css'
import './styles/componentes.css'
// Estilos de cada página (solo aplican con la clase de <body> que pone usePagina)
import './styles/login.css'
import './styles/registro_candidato.css'
import './styles/registro_empresa.css'
import './styles/vacante.css'
import './styles/mis_solicitudes.css'
import './styles/empresa_vacantes.css'
import './styles/candidatos_empresa.css'
// Estilos nuevos de la versión React (mensajes, estados extra, etc.)
import './styles/extras.css'

createRoot(document.getElementById('root')).render(
  <StrictMode>
    {configurado ? (
      <BrowserRouter>
        <AuthProvider>
          <App />
        </AuthProvider>
      </BrowserRouter>
    ) : (
      <main id="principal">
        <h1>Falta configurar Supabase</h1>
        <p>
          Crea el archivo <code>.env.local</code> en la raíz del proyecto con
          VITE_SUPABASE_URL y VITE_SUPABASE_PUBLISHABLE_KEY (ver <code>.env.example</code>) y
          vuelve a correr <code>npm run dev</code>.
        </p>
      </main>
    )}
  </StrictMode>,
)
