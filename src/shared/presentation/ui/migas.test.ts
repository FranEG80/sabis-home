import { experimental_AstroContainer as AstroContainer } from 'astro/container'
import { Window } from 'happy-dom'
import { describe, expect, it } from 'vitest'
import Migas from '@/shared/presentation/ui/migas.astro'

describe('Migas', () => {
  it('renderiza una lista ordenada con la última miga como página actual sin enlace', async () => {
    const container = await AstroContainer.create()
    const html = await container.renderToString(Migas, {
      props: {
        migas: [
          { nombre: 'Inicio', href: '/' },
          { nombre: 'Zonas', href: '/zonas/' },
          { nombre: 'Fontanero en Salobreña', href: '/fontanero-salobrena/' },
        ],
      },
    })
    const doc = new new Window().DOMParser().parseFromString(html, 'text/html')
    const nav = doc.querySelector('nav[aria-label="Miga de pan"]')
    expect(nav).not.toBeNull()
    const items = nav?.querySelectorAll('ol > li') ?? []
    expect(items).toHaveLength(3)
    expect(items[0].querySelector('a')?.getAttribute('href')).toBe('/')
    const ultimo = items[2]
    expect(ultimo.querySelector('a')).toBeNull()
    expect(ultimo.querySelector('[aria-current="page"]')?.textContent?.trim()).toBe('Fontanero en Salobreña')
  })
})
