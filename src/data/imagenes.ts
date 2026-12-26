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
  mapa: ruta('mapa-cielo'),
} as const

export const FONDOS: Record<Tema, string> = {
  hielo: ruta('fondo-hielo'), selva: ruta('fondo-selva'), dorado: ruta('fondo-dorado'), tecno: ruta('fondo-tecno'), volcan: ruta('fondo-volcan'),
}

export const CIUDADES: Record<Tema, string> = {
  hielo: ruta('ciudad-hielo'), selva: ruta('ciudad'), dorado: ruta('ciudad'), tecno: ruta('ciudad-hielo'), volcan: ruta('ciudad'),
}

/** Centro de cada planeta dentro del mapa y ancho de su dibujo, en tanto por ciento del mapa. */
export const PLANETAS: Record<Tema, { imagen: string; x: number; y: number; ancho: number }> = {
  hielo: { imagen: ruta('planeta-hielo'), x: 13.1, y: 63.5, ancho: 18.65 },
  selva: { imagen: ruta('planeta-selva'), x: 30.4, y: 48.5, ancho: 18.65 },
  dorado: { imagen: ruta('planeta-dorado'), x: 49.9, y: 40.5, ancho: 25.05 },
  tecno: { imagen: ruta('planeta-tecno'), x: 69.6, y: 47.2, ancho: 18.65 },
  volcan: { imagen: ruta('planeta-volcan'), x: 87, y: 62.3, ancho: 18.65 },
}
