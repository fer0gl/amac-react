// Funciones pequeñas para mostrar datos de la base de datos

// 7500 -> "$7,500 MXN/mensuales"
export function sueldo(valor) {
  return `$${Number(valor).toLocaleString('es-MX')} MXN/mensuales`
}

// "2026-10-24T..." -> "24 OCT 2026"
export function fecha(valor) {
  return new Date(valor)
    .toLocaleDateString('es-MX', { day: '2-digit', month: 'short', year: 'numeric' })
    .replace(/\./g, '')
    .toUpperCase()
}

// Texto de varias líneas -> lista sin viñetas escritas a mano ("- ", "• ")
export function lineas(texto) {
  return (texto ?? '')
    .split('\n')
    .map((linea) => linea.replace(/^\s*[-•*]\s*/, '').trim())
    .filter(Boolean)
}

// "01 (81) 8320-2020" -> "018183202020" para usar en href="tel:..."
export function telefonoParaEnlace(telefono) {
  return (telefono ?? '').replace(/[^\d+]/g, '')
}

export const HORARIOS = ['Matutino', 'Vespertino', 'Medio tiempo', 'Fines de semana']
export const CATEGORIAS = ['Operativo', 'Administrativo', 'Seguridad', 'Ventas', 'Atención al cliente']
export const GIROS = ['Comercio', 'Servicios', 'Industria', 'Tecnología', 'Otro']
