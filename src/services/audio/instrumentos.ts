// Los instrumentos de la música. Cada uno decide si suena según la tensión (0 a 2).
import type { Cancion } from '../../data/musica/tipos'
import type { abrirAudio } from './contexto'
import { BATERIAS } from './baterias'
import { golpear, tocar } from './notas'
import { VOCES } from './voces'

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

function bateria(m: Momento): void {
  if (m.tension >= 1) BATERIAS[m.cancion.bateria](m)
}

/** Canta dos compases de cada cuatro. La melodía puede durar uno o dos compases. */
function melodia({ s, t, cancion, paso, compas, tension }: Momento): void {
  if (compas % 4 < 2) return
  const nota = cancion.melodia[(compas % 2) * PASOS + paso] ?? (cancion.melodia.length > PASOS ? null : cancion.melodia[paso])
  if (nota === null) return
  for (const octava of tension >= 2 ? [0, 12] : [0]) VOCES[cancion.voz](s, t, tono(cancion, nota + 12 + octava), duraPaso(cancion))
}

/** Lo que pone los pelos de punta: viento, susurros o una campana a lo lejos. */
function misterio({ s, t, cancion, paso, compas }: Momento): void {
  if (cancion.aire === 'viento' && paso === 0 && compas % 2 === 0) {
    golpear(s, 'musica', t, { volumen: 0.16, dura: duraPaso(cancion) * PASOS * 1.8, filtro: 260, hasta: 1300, tipo: 'bandpass', eco: 0.6 })
  } else if (cancion.aire === 'susurros' && paso % 4 === 2 && Math.random() < 0.4) {
    golpear(s, 'musica', t, { volumen: 0.15, dura: 0.09 + Math.random() * 0.16, filtro: 3200 + Math.random() * 3000, tipo: 'bandpass', eco: 0.9 })
  } else if (cancion.aire === 'campanada' && paso === 0 && compas % 2 === 0) {
    for (const [parcial, volumen] of [[1, 0.24], [2.4, 0.12], [2.98, 0.08], [5.4, 0.04]]) {
      tocar(s, 'musica', t, { frecuencia: tono(cancion, 12) * parcial, onda: 'sine', volumen, dura: 3.2 / Math.sqrt(parcial), eco: 0.5 })
    }
  }
}

/** Violines chirriando medio tono por encima: solo cuando estás a punto de perder. */
function terror({ s, t, cancion, paso, tension }: Momento): void {
  if (tension < 2 || paso % 2 !== 0) return
  tocar(s, 'musica', t, { frecuencia: tono(cancion, paso % 4 === 0 ? 36 : 37), onda: 'sawtooth', volumen: 0.055, dura: 0.1, filtro: 5200, eco: 0.5 })
}

export function sonarPaso(momento: Momento): void {
  for (const instrumento of [ambiente, corazon, campanas, bajo, bateria, melodia, misterio, terror]) instrumento(momento)
}
