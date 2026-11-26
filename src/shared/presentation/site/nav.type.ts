export type NavEnlace = { label: string; href: string }

export type NavItem = NavEnlace & { hijos?: NavEnlace[] }
