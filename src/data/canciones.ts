// Música propia, una canción por mundo. Los números son semitonos sobre la nota base.
import type { Tema } from '../types/juego'

export interface Cancion {
  bpm: number
  base: number
  /** Un acorde por compás. */
  acordes: readonly (readonly [number, number, number])[]
  /** 16 pasos: qué nota del acorde suena (null = silencio). */
  arpegio: readonly (number | null)[]
  melodia: readonly (number | null)[]
}

const _ = null
export const CANCIONES: Record<Tema | 'jefe', Cancion> = {
  hielo: {
    bpm: 132, base: 110, acordes: [[0, 3, 7], [-4, 0, 3], [3, 7, 10], [-2, 2, 5]],
    arpegio: [0, 1, 2, 1, 3, 2, 1, 2, 0, 1, 2, 1, 3, 2, 1, 0], melodia: [12, _, _, 15, _, _, 14, _, 12, _, 10, _, 7, _, _, _],
  },
  selva: {
    bpm: 138, base: 98, acordes: [[0, 3, 7], [5, 8, 12], [-2, 2, 5], [0, 3, 7]],
    arpegio: [0, _, 2, 0, _, 1, 2, _, 3, _, 2, 1, _, 2, 1, _], melodia: [7, _, 10, _, 12, _, _, 10, _, 7, _, 5, 7, _, _, _],
  },
  dorado: {
    bpm: 142, base: 104, acordes: [[0, 4, 7], [1, 5, 8], [0, 4, 7], [-2, 1, 5]],
    arpegio: [0, 1, 2, 3, 2, 1, 0, 1, 2, 3, 2, 1, 0, 1, 2, 1], melodia: [12, 13, _, 16, _, 13, 12, _, 10, _, 8, 10, 12, _, _, _],
  },
  tecno: {
    bpm: 146, base: 110, acordes: [[0, 3, 7], [0, 3, 7], [-4, 0, 3], [-5, -1, 2]],
    arpegio: [0, 0, 3, 0, 2, 0, 3, 0, 1, 0, 3, 0, 2, 0, 3, 1], melodia: [_, _, 12, _, _, 12, _, 15, _, _, 19, _, 17, _, 15, _],
  },
  volcan: {
    bpm: 150, base: 92, acordes: [[0, 3, 7], [1, 5, 8], [0, 3, 7], [-1, 2, 5]],
    arpegio: [0, 2, 1, 2, 3, 2, 1, 2, 0, 2, 1, 2, 3, 1, 2, 1], melodia: [12, _, 12, 13, _, 12, _, 8, _, 7, _, 8, 7, _, 3, _],
  },
  jefe: {
    bpm: 164, base: 82, acordes: [[0, 3, 7], [1, 4, 8], [-2, 1, 5], [-1, 2, 6]],
    arpegio: [0, 3, 0, 2, 0, 3, 0, 1, 0, 3, 0, 2, 3, 2, 1, 0], melodia: [12, 12, _, 15, _, 12, 18, _, 17, _, 15, _, 13, 12, _, 11],
  },
}
