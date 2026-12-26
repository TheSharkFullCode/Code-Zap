// Las baterías: cada una es un estilo distinto de golpes.
import type { Bateria } from '../../data/musica/tipos'
import type { Momento } from './instrumentos'
import { golpear, tocar } from './notas'

type Toque = Pick<Momento, 's' | 't'>
const bombo = ({ s, t }: Toque, volumen = 0.85) => tocar(s, 'musica', t, { frecuencia: 140, hasta: 40, onda: 'sine', volumen, dura: 0.2 })
const caja = ({ s, t }: Toque, volumen = 0.42) => golpear(s, 'musica', t, { volumen, dura: 0.2, filtro: 1700, tipo: 'bandpass', eco: 0.3 })
const plato = ({ s, t }: Toque, volumen = 0.12) => golpear(s, 'musica', t, { volumen, dura: 0.035, filtro: 8000, tipo: 'highpass' })
const metal = ({ s, t }: Toque) => golpear(s, 'musica', t, { volumen: 0.4, dura: 0.14, filtro: 3400, hasta: 900, tipo: 'bandpass', eco: 0.5 })
/** Tambor de guerra. grave: 0 es el más hondo. */
const tambor = ({ s, t }: Toque, grave: number, volumen = 0.75) =>
  tocar(s, 'musica', t, { frecuencia: 88 + grave * 22, hasta: 42 + grave * 9, onda: 'triangle', volumen, dura: 0.34, eco: 0.5 })

/** Pasos del compás en los que suena cada golpe. */
const TAMBORES = { hondo: [0, 3, 8, 11], medio: [6, 14], agudo: [12, 13, 15] } as const
const ROTA = { bombo: [0, 3, 10], caja: [4, 12, 15] } as const
const suena = (pasos: readonly number[], paso: number) => pasos.includes(paso)

export const BATERIAS: Record<Bateria, (m: Momento) => void> = {
  marcha: (m) => {
    if (m.paso % 4 === 0) bombo(m)
    if (m.paso % 8 === 4) caja(m)
    if (m.paso % 2 === 1) plato(m)
    const redoble = m.tension >= 2 ? m.paso >= 10 : m.compas % 4 === 3 && m.paso >= 12
    if (redoble) tambor(m, 1.5 - (m.paso % 4) * 0.4, 0.55)
  },
  tambores: (m) => {
    if (suena(TAMBORES.hondo, m.paso)) tambor(m, 0, 0.9)
    if (suena(TAMBORES.medio, m.paso)) tambor(m, 1.4)
    if (m.compas % 2 === 1 && suena(TAMBORES.agudo, m.paso)) tambor(m, 2.6, 0.6)
    if (m.tension >= 2 && m.paso % 2 === 1) plato(m)
  },
  ritual: (m) => {
    if (m.paso === 0) tambor(m, 0, 1)
    if (m.paso === 10 && m.compas % 2 === 1) tambor(m, 0.6, 0.7)
    if (m.paso % 4 === 2) plato(m, 0.05)
    if (m.tension >= 2 && m.paso % 4 === 0) bombo(m, 0.6)
  },
  galope: (m) => {
    if (m.paso % 4 !== 1) bombo(m, m.paso % 4 === 0 ? 0.85 : 0.45)
    if (m.paso % 8 === 4) caja(m, 0.5)
    plato(m, m.paso % 4 === 2 ? 0.14 : 0.06)
  },
  industrial: (m) => {
    if (m.paso % 4 === 0) bombo(m, 1)
    if (m.paso === 4 || m.paso === 12) metal(m)
    if (m.paso % 4 === 2) plato(m, 0.18)
    if (m.tension >= 2 && m.paso >= 13) metal(m)
  },
  rota: (m) => {
    if (suena(ROTA.bombo, m.paso)) bombo(m)
    if (suena(ROTA.caja, m.paso)) caja(m, m.paso === 15 ? 0.2 : 0.5)
    if (m.paso % 2 === 0) plato(m)
  },
}
