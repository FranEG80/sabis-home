import { describe, expect, it } from 'vitest'
import { pageTitle } from '@/shared/infrastructure/seo/meta'

describe('pageTitle', () => {
  it('añade el sufijo de marca', () => {
    expect(pageTitle('Fontanero en Salobreña · Localización de fugas')).toBe(
      'Fontanero en Salobreña · Localización de fugas | Sabis Home',
    )
  })
  it('no duplica el sufijo', () => {
    expect(pageTitle('Fontanería | Sabis Home')).toBe('Fontanería | Sabis Home')
  })
})
