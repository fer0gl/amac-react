import { createClient } from '@supabase/supabase-js'

const url = import.meta.env.VITE_SUPABASE_URL
const llave = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY

// Si falta .env.local la app muestra un aviso en lugar de romperse (ver main.jsx)
export const configurado = Boolean(url && llave)

export const supabase = configurado ? createClient(url, llave) : null
