// Catálogo de imágenes de public/imagenes. Si falta una, el juego dibuja su propia versión.
import type { Tema } from '../types/juego'

const ruta = (archivo: string) => `/imagenes/${archivo}`

export const IMAGENES = {
  piloto: ruta('piloto.png'),
  cometas: ruta('cometas.png'),
  ciudad: ruta('ciudad.png'),
  jefe: ruta('jefe.png'),
  portada: ruta('portada.png'),
  mapa: ruta('mapa-mundos.png'),
} as const

export const FONDOS: Record<Tema, string> = {
  hielo: ruta('fondo-espacio.png'),
  selva: ruta('fondo-espacio.png'),
  dorado: ruta('fondo-espacio.png'),
  tecno: ruta('fondo-espacio.png'),
  volcan: ruta('fondo-volcan.png'),
}
