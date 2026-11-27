import { useEffect } from 'react'

// Pone el <title> de la pestaña y las clases de <body> que usaban las páginas HTML
// de la Entrega 2 (por ejemplo "pagina-login"). Las hojas de estilo de cada página
// solo aplican cuando <body> tiene su clase, así no se mezclan entre pantallas.
export function usePagina(titulo, ...clasesBody) {
  const clases = clasesBody.join(' ')

  useEffect(() => {
    document.title = `${titulo} | AMAC`
  }, [titulo])

  useEffect(() => {
    const lista = clases.split(' ').filter(Boolean)
    document.body.classList.add(...lista)
    return () => document.body.classList.remove(...lista)
  }, [clases])
}
