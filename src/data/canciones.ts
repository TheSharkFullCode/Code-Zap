// Música propia: una canción oscura por mundo, más la del jefe, la de supervivencia y la del menú.
// Los números son semitonos sobre la nota base. El 1 y el 6 son los que dan mal rollo.
import type { Tema } from '../types/juego'

export interface Cancion {
  bpm: number
  base: number
  /** Un acorde por compás. */
  acordes: readonly (readonly [number, number, number])[]
  /** 16 pasos: qué nota del acorde repite el bajo (null = silencio). */
  bajo: readonly (number | null)[]
  /** 16 pasos de la caja de música que se oye de fondo. */
  campana: readonly (number | null)[]
  melodia: readonly (number | null)[]
  /** Tensión mínima: 0 solo ambiente, 1 con batería. */
  minimo: 0 | 1
}

const _ = null
const GALOPE = [0, _, 0, 0, 0, _, 0, 0, 0, _, 0, 0, 0, _, 2, 1] as const
const MARCHA = [0, _, _, 0, _, _, 0, _, 0, _, _, 0, _, 1, _, _] as const

export const CANCIONES: Record<Tema | 'jefe' | 'supervivencia' | 'menu', Cancion> = {
  menu: {
    bpm: 84, base: 73, acordes: [[0, 3, 7], [-4, 0, 3], [1, 5, 8], [-1, 2, 6]], bajo: [0, _, _, _, _, _, _, _, 0, _, _, _, _, _, _, _],
    campana: [12, _, _, 15, _, _, 19, _, _, _, 18, _, _, _, 15, _], melodia: [_, _, _, _, _, _, _, _, _, _, _, _, _, _, _, _], minimo: 0,
  },
  hielo: {
    bpm: 118, base: 73, acordes: [[0, 3, 7], [0, 3, 8], [1, 5, 8], [0, 3, 6]], bajo: MARCHA,
    campana: [24, _, 19, _, 15, _, 19, _, 24, _, 20, _, 15, _, 13, _], melodia: [12, _, _, _, 15, _, 13, _, 12, _, _, _, 7, _, 8, _], minimo: 0,
  },
  selva: {
    bpm: 124, base: 69, acordes: [[0, 3, 7], [0, 3, 6], [-2, 1, 5], [1, 4, 8]], bajo: [0, _, 0, _, _, 0, _, 0, 0, _, 0, _, 2, _, 1, _],
    campana: [_, 19, _, 15, _, 18, _, 12, _, 19, _, 15, _, 13, _, 12], melodia: [7, _, 6, _, 7, _, _, _, 12, _, 10, _, 6, _, _, _], minimo: 0,
  },
  dorado: {
    bpm: 128, base: 77, acordes: [[0, 4, 7], [1, 5, 8], [0, 4, 7], [-2, 1, 4]], bajo: [0, _, 0, 0, _, 0, 0, _, 0, _, 0, 0, _, 1, 2, _],
    campana: [12, 13, 16, _, 13, 12, _, _, 19, 20, 19, _, 16, 13, _, _], melodia: [12, _, 13, _, 16, _, 13, 12, _, _, 11, _, 12, _, _, _], minimo: 0,
  },
  tecno: {
    bpm: 134, base: 73, acordes: [[0, 3, 7], [0, 3, 6], [-4, 0, 3], [-5, -1, 2]], bajo: GALOPE,
    campana: [24, _, _, 23, _, _, 24, _, _, 18, _, _, 19, _, _, _], melodia: [_, _, 12, _, _, 13, _, 12, _, _, 18, _, 15, _, 13, _], minimo: 0,
  },
  volcan: {
    bpm: 140, base: 65, acordes: [[0, 3, 7], [1, 5, 8], [0, 3, 6], [-1, 2, 5]], bajo: GALOPE,
    campana: [12, _, 13, _, 12, _, 18, _, 12, _, 13, _, 11, _, _, _], melodia: [12, _, 12, 13, _, 12, _, 8, _, 7, _, 8, 6, _, 3, _], minimo: 1,
  },
  supervivencia: {
    bpm: 146, base: 69, acordes: [[0, 3, 7], [0, 3, 6], [1, 4, 8], [-1, 2, 6]], bajo: GALOPE,
    campana: [24, 23, _, 18, _, 24, 23, _, 19, _, 18, _, 13, _, 12, _], melodia: [12, _, 15, _, 18, _, 17, _, 13, _, 12, _, 11, _, 12, _], minimo: 1,
  },
  jefe: {
    bpm: 154, base: 61, acordes: [[0, 3, 7], [1, 4, 8], [-2, 1, 5], [-1, 2, 6]], bajo: [0, 0, 0, _, 0, 0, 1, _, 0, 0, 0, _, 2, 1, 0, 1],
    campana: [_, _, 25, _, 24, _, _, _, _, _, 25, _, 24, _, 18, _], melodia: [12, 12, _, 13, _, 12, 18, _, 17, _, 13, _, 12, 11, _, 12], minimo: 1,
  },
}
