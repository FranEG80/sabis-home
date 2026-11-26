import { experimental_AstroContainer as AstroContainer } from 'astro/container'
import { Window } from 'happy-dom'
import { describe, expect, it } from 'vitest'
import SiteHeader from '@/shared/presentation/site/site-header.astro'
import { NAV } from '@/shared/presentation/site/nav'

describe('SiteHeader', () => {
  it('cada ítem con hijos es un botón que controla un id existente (aria-expanded lo pone initMenu)', async () => {
    const container = await AstroContainer.create()
    const html = await container.renderToString(SiteHeader)
    const doc = new new Window().DOMParser().parseFromString(html, 'text/html')

    const conHijos = NAV.filter((item) => item.hijos?.length)
    expect(conHijos.length).toBeGreaterThan(0)

    const botones = [...doc.querySelectorAll('button[aria-controls]')].filter(
      (b) => b.getAttribute('aria-controls') !== 'menu-principal',
    )
    expect(botones).toHaveLength(conHijos.length)
    for (const [i, item] of conHijos.entries()) {
      const boton = botones[i]
      expect(boton.textContent).toContain(item.label)
      expect(boton.hasAttribute('aria-expanded')).toBe(false)
      const id = boton.getAttribute('aria-controls')
      expect(id).toBeTruthy()
      expect(doc.getElementById(id as string)).not.toBeNull()
    }
  })

  it('enlaza a WhatsApp y no ofrece llamar', async () => {
    const container = await AstroContainer.create()
    const html = await container.renderToString(SiteHeader)
    expect(html).toContain('https://wa.me/34744475415')
    expect(html).not.toMatch(/llamar/i)
  })
})
