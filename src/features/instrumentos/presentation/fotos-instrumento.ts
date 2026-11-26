import type { ImageMetadata } from 'astro'

/** Fotos de `src/assets/fotos/`, por nombre de fichero (lo que lleva el frontmatter `foto`). */
const FICHEROS = import.meta.glob<{ default: ImageMetadata }>('/src/assets/fotos/*.jpg', { eager: true })

const ALT: Record<string, string> = {
  'gas-trazador.jpg': 'Técnico agachado sobre un suelo de baldosa hidráulica con el detector de gas trazador junto a la botella de gas',
  'sonda-geofono-camino.jpg': 'Técnico recorriendo un camino con la sonda del geófono apoyada en el suelo',
  'pantalla-termografica.jpg': 'Pantalla de cámara termográfica mostrando una imagen térmica de una pared',
  'maletin-camara-inspeccion.jpg': 'Maletín rojo abierto con cámara de inspección de tuberías y su cable enrollado',
  'medidor-de-humedad.jpg': 'Medidor de humedad apoyado en una pared con una mancha de humedad y salitre',
}

/** Encuadre de cada foto cuando se recorta en una celda. */
const ENCUADRE: Record<string, string> = {
  'sonda-geofono-camino.jpg': 'object-[50%_40%]',
}

export type FotoInstrumento = { src: ImageMetadata; alt: string; encuadre?: string }

export const fotoInstrumento = (fichero?: string): FotoInstrumento | undefined => {
  if (!fichero) return undefined
  const modulo = FICHEROS[`/src/assets/fotos/${fichero}`]
  if (!modulo) throw new Error(`Foto de instrumento inexistente: ${fichero}`)
  const alt = ALT[fichero]
  if (!alt) throw new Error(`Foto de instrumento sin texto alternativo: ${fichero}`)
  return { src: modulo.default, alt, encuadre: ENCUADRE[fichero] }
}
