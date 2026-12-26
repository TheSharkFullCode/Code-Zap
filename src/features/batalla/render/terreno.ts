// Dónde está cada cosa en la escena: piloto, ciudades y recorrido de los cometas.
import type { Cometa } from '../../../lib/motor/tipos'
import { CIUDAD } from './ciudades'
import { JEFE } from './cuerpos'
import type { Punto } from './particulas'

/** Alto lógico de la escena. El ancho depende de la pantalla. */
export const ALTO = 720
const SUELO = 26
const SITIO_CIUDADES = [0.1, 0.285, 0.715, 0.9] as const

export const sitioHeroe = (ancho: number): Punto => ({ x: ancho / 2, y: ALTO - SUELO })
export const sitioCiudad = (i: number, ancho: number): Punto => ({ x: ancho * SITIO_CIUDADES[i], y: ALTO - SUELO })

/** Con jefe, los cometas salen de su boca; sin él, de distintos puntos del cielo. */
function origen(cometa: Cometa, ancho: number, conJefe: boolean): Punto {
  if (conJefe) return { x: ancho / 2, y: JEFE.y + 30 }
  return { x: ancho * (((cometa.pieza.id * 0.618) % 1) * 0.6 + 0.2), y: -40 }
}

export function sitioCometa(cometa: Cometa, ancho: number, conJefe: boolean): Punto {
  const [desde, hasta] = [origen(cometa, ancho, conJefe), sitioCiudad(cometa.ciudad, ancho)]
  return { x: desde.x + (hasta.x - desde.x) * cometa.y, y: desde.y + (hasta.y - CIUDAD.alto * 0.6 - desde.y) * cometa.y }
}

export function rumboCometa(cometa: Cometa, ancho: number, conJefe: boolean): number {
  const [desde, hasta] = [origen(cometa, ancho, conJefe), sitioCiudad(cometa.ciudad, ancho)]
  return Math.atan2(hasta.y - desde.y, hasta.x - desde.x)
}
