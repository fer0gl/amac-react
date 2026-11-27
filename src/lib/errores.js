// Mensajes en español para los errores más comunes de supabase.auth.signUp
export function traducirErrorRegistro(error) {
  const texto = (error?.message ?? '').toLowerCase()
  if (texto.includes('already registered') || texto.includes('already been registered')) {
    return 'Ya existe una cuenta con ese correo. Inicia sesión o usa otro correo.'
  }
  if (texto.includes('password')) {
    return 'La contraseña debe tener al menos 6 caracteres.'
  }
  if (texto.includes('email')) {
    return 'Revisa que el correo electrónico esté bien escrito.'
  }
  if (texto.includes('rate limit')) {
    return 'Se hicieron demasiados intentos. Espera unos minutos e intenta de nuevo.'
  }
  return 'No pudimos crear tu cuenta. Revisa los datos e intenta de nuevo.'
}
