// Dónde está cada cosa en la escena: piloto, ciudades y recorrido de los cometas.
import type { Cometa } from '../../../lib/motor/tipos'
import { esMega } from '../../../lib/megas'
import { CIUDAD } from './ciudades'
import { JEFE } from './jefe'
import type { Punto } from './particulas'

/** Alto lógico de la escena. El ancho depende de la pantalla. */
export const ALTO = 660
const SUELO = 26
const SITIO_CIUDADES = [0.1, 0.285, 0.715, 0.9] as const

export const sitioHeroe = (ancho: number): Punto => ({ x: ancho / 2, y: ALTO - SUELO })
export const sitioCiudad = (i: number, ancho: number): Punto => ({ x: ancho * SITIO_CIUDADES[i], y: ALTO - SUELO })

/** Cuánto cielo ocupa la zona de salida, alrededor del centro. Con jefe salen a su alrededor. */
const SALIDA = { ancho: 0.52, conJefe: 0.6, y: 46, alto: 90 } as const
/** Cuánto se separan dos cometas que van a la misma ciudad. */
const DISPERSION = 150
/** Menos de 1: se abren hacia los lados enseguida y luego caen casi rectos. */
const ABRIRSE = 0.8

/** Entre 0 y 1, y muy repartido: dos números seguidos caen siempre lejos. */
const reparto = (n: number) => (n * 0.618034) % 1

/** Nacen por el centro del cielo, cada uno en un punto distinto y siempre a la vista. */
function origen({ pieza }: Cometa, ancho: number, conJefe: boolean): Punto {
  if (esMega(pieza)) return { x: ancho / 2, y: JEFE.y + JEFE.boca }
  const zona = conJefe ? SALIDA.conJefe : SALIDA.ancho
  return { x: ancho * (0.5 + (reparto(pieza.id) - 0.5) * zona), y: SALIDA.y + reparto(pieza.id * 7) * SALIDA.alto }
}

function destino({ pieza: { id }, ciudad }: Cometa, ancho: number): Punto {
  const { x, y } = sitioCiudad(ciudad, ancho)
  return { x: x + (reparto(id * 5) - 0.5) * DISPERSION, y: y - CIUDAD.alto * 0.6 }
}

export function sitioCometa(cometa: Cometa, ancho: number, conJefe: boolean): Punto {
  const [desde, hasta] = [origen(cometa, ancho, conJefe), destino(cometa, ancho)]
  return { x: desde.x + (hasta.x - desde.x) * cometa.y ** ABRIRSE, y: desde.y + (hasta.y - desde.y) * cometa.y }
}

export function rumboCometa(cometa: Cometa, ancho: number, conJefe: boolean): number {
  const [desde, hasta] = [origen(cometa, ancho, conJefe), destino(cometa, ancho)]
  const abre = ABRIRSE * Math.max(0.02, cometa.y) ** (ABRIRSE - 1)
  return Math.atan2(hasta.y - desde.y, (hasta.x - desde.x) * abre)
}
