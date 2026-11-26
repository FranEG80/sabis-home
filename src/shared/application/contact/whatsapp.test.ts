import { describe, expect, it } from 'vitest'
import { buildWhatsAppUrl, mensajeWhatsApp } from '@/shared/application/contact/whatsapp'

describe('WhatsApp', () => {
  it('construye la URL sin mensaje', () => {
    expect(buildWhatsAppUrl('+34744475415')).toBe('https://wa.me/34744475415')
  })
  it('ignora espacios y signos del número', () => {
    expect(buildWhatsAppUrl('+34 744 475 415')).toBe('https://wa.me/34744475415')
  })
  it('codifica tildes y signos', () => {
    expect(buildWhatsAppUrl('+34744475415', '¿Hola? Almuñécar'))
      .toBe('https://wa.me/34744475415?text=%C2%BFHola%3F%20Almu%C3%B1%C3%A9car')
  })
  it('incluye la localidad en el mensaje', () => {
    expect(mensajeWhatsApp('Salobreña')).toBe('Hola, escribo desde Salobreña. Os cuento qué noto: ')
    expect(mensajeWhatsApp()).toBe('Hola, os cuento qué noto: ')
  })
})
