// Catálogo de imágenes de public/imagenes. Si falta una, el juego dibuja su propia versión.
import type { Tema } from '../types/juego'

const ruta = (archivo: string) => `/imagenes/${archivo}.webp`

export const IMAGENES = {
  cometas: ruta('cometas'),
  jefe: ruta('jefe'),
  jefeCuerpo: ruta('jefe-cuerpo'),
  jefeBrazos: ruta('jefe-brazos'),
  fondoJefe: ruta('fondo-jefe'),
  pedazos: ruta('pedazos'),
  explosion: ruta('explosion'),
  rayos: ruta('rayos'),
  superrayo: ruta('superrayo'),
  portada: ruta('portada'),
  mapa: ruta('mapa-mundos'),
} as const

export const FONDOS: Record<Tema, string> = {
  hielo: ruta('fondo-hielo'), selva: ruta('fondo-selva'), dorado: ruta('fondo-dorado'), tecno: ruta('fondo-tecno'), volcan: ruta('fondo-volcan'),
}

export const CIUDADES: Record<Tema, string> = {
  hielo: ruta('ciudad-hielo'), selva: ruta('ciudad'), dorado: ruta('ciudad'), tecno: ruta('ciudad-hielo'), volcan: ruta('ciudad'),
}

/** Centro de cada planeta dentro del mapa, en tanto por ciento. */
export const PLANETAS: Record<Tema, { x: number; y: number }> = {
  hielo: { x: 13, y: 63.5 }, selva: { x: 30.4, y: 48.5 }, dorado: { x: 50, y: 40 }, tecno: { x: 69.6, y: 47.5 }, volcan: { x: 87, y: 62.5 },
}
