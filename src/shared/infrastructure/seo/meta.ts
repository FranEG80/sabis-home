const MARCA = 'Sabis Home'

export const pageTitle = (base: string): string =>
  base.includes(MARCA) ? base : `${base} | ${MARCA}`
