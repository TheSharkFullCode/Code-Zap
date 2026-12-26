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

/** Con jefe, uno de cada tantos sale de su boca. */
const DE_LA_BOCA = 3
/** Uno de cada tantos entra por un lado en vez de por arriba. */
const DE_LADO = 5
/** Cuánto se separan dos cometas que van a la misma ciudad. */
const DISPERSION = 70

/** Entre 0 y 1, y muy repartido: dos números seguidos caen siempre lejos. */
const reparto = (n: number) => (n * 0.618034) % 1

/** Llegan de todo el cielo: por arriba de punta a punta, por los lados y, con jefe, también de su boca. */
function origen({ pieza: { id } }: Cometa, ancho: number, conJefe: boolean): Punto {
  if (conJefe && id % DE_LA_BOCA === 0) return { x: ancho / 2, y: JEFE.y + 30 }
  if (id % DE_LADO === DE_LADO - 1) return { x: id % 2 ? -40 : ancho + 40, y: ALTO * (0.05 + reparto(id * 3) * 0.2) }
  return { x: ancho * (0.04 + reparto(id) * 0.92), y: -40 - reparto(id * 7) * 60 }
}

function destino({ pieza: { id }, ciudad }: Cometa, ancho: number): Punto {
  const { x, y } = sitioCiudad(ciudad, ancho)
  return { x: x + (reparto(id * 5) - 0.5) * DISPERSION, y }
}

export function sitioCometa(cometa: Cometa, ancho: number, conJefe: boolean): Punto {
  const [desde, hasta] = [origen(cometa, ancho, conJefe), destino(cometa, ancho)]
  return { x: desde.x + (hasta.x - desde.x) * cometa.y, y: desde.y + (hasta.y - CIUDAD.alto * 0.6 - desde.y) * cometa.y }
}

export function rumboCometa(cometa: Cometa, ancho: number, conJefe: boolean): number {
  const [desde, hasta] = [origen(cometa, ancho, conJefe), destino(cometa, ancho)]
  return Math.atan2(hasta.y - desde.y, hasta.x - desde.x)
}
