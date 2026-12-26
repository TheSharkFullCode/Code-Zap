// Toca la canción del mundo por pasos. La tensión (0 a 2) va añadiendo instrumentos.
import type { Cancion } from '../../data/canciones'
import { abrirAudio, silenciar } from './contexto'
import { golpear, tocar } from './notas'

type Salida = NonNullable<ReturnType<typeof abrirAudio>>

const ADELANTO = 0.14
const REVISION_MS = 30
const PASOS = 16

let reloj: ReturnType<typeof setInterval> | null = null
let tension = 0
let enPausa = false

const tono = (cancion: Cancion, semitonos: number) => cancion.base * 2 ** (semitonos / 12)

function bateria(s: Salida, t: number, paso: number): void {
  if (paso % 4 === 0) tocar(s, 'musica', t, { frecuencia: 150, hasta: 42, onda: 'sine', volumen: 0.85, dura: 0.2 })
  if (paso % 8 === 4) golpear(s, 'musica', t, { volumen: 0.4, dura: 0.15, filtro: 1900, tipo: 'bandpass' })
  if (tension >= 1 && paso % 2 === 1) golpear(s, 'musica', t, { volumen: 0.16, dura: 0.04, filtro: 7500, tipo: 'highpass' })
  if (tension >= 2 && paso >= 12) golpear(s, 'musica', t, { volumen: 0.28, dura: 0.08, filtro: 2300, tipo: 'bandpass' })
}

function instrumentos(s: Salida, t: number, cancion: Cancion, paso: number, compas: number): void {
  const acorde = cancion.acordes[compas % cancion.acordes.length]
  const dura = 60 / cancion.bpm / 4
  if (paso % 2 === 0) {
    const octava = paso % 8 === 6 ? 0 : -12
    tocar(s, 'musica', t, { frecuencia: tono(cancion, acorde[0] + octava), onda: 'sawtooth', volumen: 0.5, dura: dura * 1.7, filtro: 420 + tension * 380 })
  }
  const grado = cancion.arpegio[paso]
  if (grado !== null) {
    const nota = (grado === 3 ? acorde[0] + 12 : acorde[grado]) + 12
    tocar(s, 'musica', t, { frecuencia: tono(cancion, nota), onda: 'square', volumen: 0.09 + tension * 0.03, dura: dura * 1.2, filtro: 1300 + tension * 1100 })
  }
  const melodia = cancion.melodia[paso]
  if (tension >= 1 && compas % 4 >= 2 && melodia !== null) {
    tocar(s, 'musica', t, { frecuencia: tono(cancion, melodia + 12), onda: 'sawtooth', volumen: 0.13, dura: dura * 2.4, filtro: 2600 })
  }
  if (tension >= 2 && paso === 0) {
    tocar(s, 'musica', t, { frecuencia: tono(cancion, 24), hasta: tono(cancion, 25), onda: 'triangle', volumen: 0.16, dura: dura * PASOS })
  }
}

export function empezarMusica(cancion: Cancion): void {
  pararMusica()
  const salida = abrirAudio()
  if (!salida) return
  tension = 0
  enPausa = false
  let paso = 0
  let cuando = salida.ctx.currentTime + 0.05
  reloj = setInterval(() => {
    if (enPausa) return
    // Si la pestaña ha estado dormida, no se recuperan de golpe las notas atrasadas.
    if (cuando < salida.ctx.currentTime - 0.3) cuando = salida.ctx.currentTime
    while (cuando < salida.ctx.currentTime + ADELANTO) {
      bateria(salida, cuando, paso % PASOS)
      instrumentos(salida, cuando, cancion, paso % PASOS, Math.floor(paso / PASOS))
      cuando += 60 / cancion.bpm / 4
      paso++
    }
  }, REVISION_MS)
}

export function pararMusica(): void {
  if (reloj !== null) clearInterval(reloj)
  reloj = null
}

/** Congela la canción y la sigue por donde iba. */
export const pausarMusica = (pausa: boolean): void => { enPausa = pausa }
export const cambiarTension = (nueva: number): void => { tension = nueva }
export const silenciarMusica = (mudo: boolean): void => silenciar('musica', mudo)
