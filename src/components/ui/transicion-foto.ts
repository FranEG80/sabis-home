/**
 * Atributos de una pieza que viaja entre páginas (View Transitions): la tarjeta y la portada de una misma ruta
 * comparten nombres de foto y de título. Dentro, `data-viaja="foto"` y `data-viaja="titulo"` señalan qué se mueve;
 * global.css solo da nombre a la pieza marcada con `data-en-transicion`.
 */
export const atributosTransicion = (ruta: string) => {
  const id = ruta.replace(/\W+/g, '-')
  return { 'data-transicion': ruta, style: `--foto:foto${id};--titulo:titulo${id}` }
}
