// Los instrumentos de la música. Cada uno decide si suena según la tensión (0 a 2).
import type { Cancion } from '../../data/canciones'
import type { abrirAudio } from './contexto'
import { golpear, tocar } from './notas'

type Salida = NonNullable<ReturnType<typeof abrirAudio>>
export interface Momento { s: Salida; t: number; cancion: Cancion; paso: number; compas: number; tension: number }

export const PASOS = 16
const tono = (cancion: Cancion, semitonos: number) => cancion.base * 2 ** (semitonos / 12)
const duraPaso = (cancion: Cancion) => 60 / cancion.bpm / 4

/** Zumbido grave y coro oscuro que nunca paran: la sensación de que algo viene. */
function ambiente({ s, t, cancion, paso, compas, tension }: Momento): void {
  if (paso !== 0) return
  const dura = duraPaso(cancion) * PASOS * 1.15
  const acorde = cancion.acordes[compas % cancion.acordes.length]
  tocar(s, 'musica', t, { frecuencia: tono(cancion, acorde[0] - 12), onda: 'sawtooth', volumen: 0.3, dura, filtro: 130, entrada: 0.4 })
  for (const nota of acorde) for (const desafina of [-0.07, 0.07]) {
    tocar(s, 'musica', t, { frecuencia: tono(cancion, nota + 12 + desafina), onda: 'sawtooth', volumen: 0.045, dura, filtro: 520 + tension * 420, entrada: dura * 0.35, eco: 0.5 })
  }
}

/** Dos latidos seguidos. Se aceleran con el peligro. */
function corazon({ s, t, paso, tension }: Momento): void {
  const cada = tension >= 2 ? 4 : 8
  const golpe = paso % cada
  if (golpe !== 0 && golpe !== (tension >= 2 ? 1 : 2)) return
  tocar(s, 'musica', t, { frecuencia: golpe === 0 ? 74 : 62, hasta: 34, onda: 'sine', volumen: golpe === 0 ? 0.9 : 0.6, dura: 0.24 })
}

function campanas({ s, t, cancion, paso, compas }: Momento): void {
  const nota = cancion.campana[paso]
  if (nota === null || compas % 4 === 3) return
  tocar(s, 'musica', t, { frecuencia: tono(cancion, nota + 12), onda: 'triangle', volumen: 0.075, dura: 0.55, eco: 0.8 })
}

function bajo({ s, t, cancion, paso, compas, tension }: Momento): void {
  const grado = cancion.bajo[paso]
  if (grado === null) return
  const acorde = cancion.acordes[compas % cancion.acordes.length]
  tocar(s, 'musica', t, { frecuencia: tono(cancion, acorde[grado]), onda: 'sawtooth', volumen: 0.3 + tension * 0.06, dura: duraPaso(cancion) * 1.4, filtro: 300 + tension * 520 })
}

function bateria({ s, t, paso, compas, tension }: Momento): void {
  if (tension < 1) return
  if (paso % 4 === 0) tocar(s, 'musica', t, { frecuencia: 140, hasta: 40, onda: 'sine', volumen: 0.85, dura: 0.2 })
  if (paso % 8 === 4) golpear(s, 'musica', t, { volumen: 0.42, dura: 0.2, filtro: 1700, tipo: 'bandpass', eco: 0.3 })
  if (paso % 2 === 1) golpear(s, 'musica', t, { volumen: 0.12, dura: 0.035, filtro: 8000, tipo: 'highpass' })
  const redoble = tension >= 2 ? paso >= 10 : compas % 4 === 3 && paso >= 12
  if (redoble) tocar(s, 'musica', t, { frecuencia: 105 - (paso % 4) * 9, hasta: 48, onda: 'triangle', volumen: 0.55, dura: 0.22, eco: 0.45 })
}

function melodia({ s, t, cancion, paso, compas, tension }: Momento): void {
  const nota = cancion.melodia[paso]
  if (tension < 1 || nota === null || compas % 4 < 2) return
  for (const octava of tension >= 2 ? [0, 12] : [0]) {
    tocar(s, 'musica', t, { frecuencia: tono(cancion, nota + 12 + octava), onda: 'sawtooth', volumen: 0.1, dura: duraPaso(cancion) * 2.6, filtro: 2300, eco: 0.35 })
  }
}

/** Violines chirriando medio tono por encima: solo cuando estás a punto de perder. */
function terror({ s, t, cancion, paso, tension }: Momento): void {
  if (tension < 2 || paso % 2 !== 0) return
  tocar(s, 'musica', t, { frecuencia: tono(cancion, paso % 4 === 0 ? 36 : 37), onda: 'sawtooth', volumen: 0.055, dura: 0.1, filtro: 5200, eco: 0.5 })
}

export function sonarPaso(momento: Momento): void {
  for (const instrumento of [ambiente, corazon, campanas, bajo, bateria, melodia, terror]) instrumento(momento)
}
