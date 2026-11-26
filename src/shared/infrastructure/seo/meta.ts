const MARCA = 'Sabis Home'

export const pageTitle = (base: string): string =>
  base.endsWith(MARCA) ? base : `${base} | ${MARCA}`
