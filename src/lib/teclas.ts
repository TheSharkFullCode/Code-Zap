// Encuentra qué tecla y qué dedo tocan para escribir un carácter en el teclado español.
import { DEDOS, FILAS, type Tecla } from '../data/teclado'

export type Ayuda = 'mayus' | 'altgr' | null
export interface Pulsacion { tecla: Tecla; ayuda: Ayuda }

export function buscarTecla(caracter: string): Pulsacion | null {
  for (const tecla of FILAS.flat()) {
    if (tecla.base === caracter) return { tecla, ayuda: null }
    if (tecla.mayus === caracter || (/\p{Lu}/u.test(caracter) && tecla.base === caracter.toLowerCase())) return { tecla, ayuda: 'mayus' }
    if (tecla.altgr === caracter) return { tecla, ayuda: 'altgr' }
  }
  return null
}

const NOMBRE_AYUDA = { mayus: 'Mayús + ', altgr: 'AltGr + ' } as const

/** Texto para el jugador, p. ej. «AltGr + ´ · Meñique derecho». */
export function explicarTecla(caracter: string): string {
  const pulsacion = buscarTecla(caracter)
  if (!pulsacion) return caracter
  const { tecla, ayuda } = pulsacion
  const nombre = tecla.base === ' ' ? 'Espacio' : tecla.base
  return `${ayuda ? NOMBRE_AYUDA[ayuda] : ''}${nombre} · ${DEDOS[tecla.dedo]}`
}
