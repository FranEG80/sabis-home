/** `grupo`: subtítulo bajo el que se lista el enlace en el desplegable y en el pie («Otras zonas»). */
export type NavEnlace = { label: string; href: string; grupo?: string }

export type NavItem = NavEnlace & { hijos?: NavEnlace[] }

/** Tramo consecutivo de enlaces de un desplegable: con `grupo`, se lista bajo ese subtítulo. */
export type SegmentoNav = { grupo?: string; enlaces: NavEnlace[] }
