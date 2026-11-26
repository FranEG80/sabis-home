export function buildWhatsAppUrl(e164: string, mensaje?: string): string {
  const numero = e164.replace(/\D/g, '')
  const base = `https://wa.me/${numero}`
  return mensaje ? `${base}?text=${encodeURIComponent(mensaje)}` : base
}

export function mensajeWhatsApp(localidad?: string): string {
  return localidad
    ? `Hola, escribo desde ${localidad}. Os cuento qué noto: `
    : 'Hola, os cuento qué noto: '
}
