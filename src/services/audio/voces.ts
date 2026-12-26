// Las voces que cantan la melodía. Cada una le da un carácter distinto a la canción.
import type { Voz } from '../../data/musica/tipos'
import type { Momento } from './instrumentos'
import { tocar } from './notas'

type Cantar = (s: Momento['s'], t: number, frecuencia: number, paso: number) => void

export const VOCES: Record<Voz, Cantar> = {
  sierra: (s, t, frecuencia, paso) => tocar(s, 'musica', t, { frecuencia, onda: 'sawtooth', volumen: 0.1, dura: paso * 2.6, filtro: 2300, eco: 0.35 }),
  /** Silbido que tiembla, como en las películas antiguas de platillos volantes. */
  theremin: (s, t, frecuencia, paso) => tocar(s, 'musica', t, { frecuencia: frecuencia * 2, onda: 'sine', volumen: 0.13, dura: paso * 5, entrada: paso * 1.2, vibrato: 45, eco: 0.7 }),
  /** Órgano de catedral: la nota y sus armónicos. */
  organo: (s, t, frecuencia, paso) => {
    for (const [armonico, volumen] of [[0.5, 0.09], [1, 0.1], [2, 0.06], [3, 0.03], [4, 0.025]]) {
      tocar(s, 'musica', t, { frecuencia: frecuencia * armonico, onda: 'triangle', volumen, dura: paso * 3.4, entrada: 0.02, eco: 0.5 })
    }
  },
  /** Caja de música. */
  cristal: (s, t, frecuencia) => {
    tocar(s, 'musica', t, { frecuencia: frecuencia * 2, onda: 'sine', volumen: 0.12, dura: 1.1, eco: 0.8 })
    tocar(s, 'musica', t, { frecuencia: frecuencia * 6.02, onda: 'sine', volumen: 0.03, dura: 0.3, eco: 0.5 })
  },
  /** Violines que atacan cortos y repetidos. */
  cuerdas: (s, t, frecuencia, paso) => {
    for (const golpe of [0, 1]) for (const desafina of [0.996, 1.004]) {
      tocar(s, 'musica', t + golpe * paso, { frecuencia: frecuencia * desafina, onda: 'sawtooth', volumen: 0.06, dura: paso * 0.9, filtro: 3400, eco: 0.3 })
    }
  },
  coro: (s, t, frecuencia, paso) => {
    for (const desafina of [0.994, 1, 1.006]) {
      tocar(s, 'musica', t, { frecuencia: frecuencia * desafina, onda: 'sawtooth', volumen: 0.055, dura: paso * 5, filtro: 950, entrada: paso, vibrato: 18, eco: 0.7 })
    }
  },
}
