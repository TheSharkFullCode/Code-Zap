// Toca la canción del mundo por pasos. La tensión (0 a 2) va añadiendo instrumentos.
import type { Cancion } from '../../data/musica/tipos'
import { abrirAudio, silenciar } from './contexto'
import { PASOS, sonarPaso } from './instrumentos'

const ADELANTO = 0.14
const REVISION_MS = 30

let reloj: ReturnType<typeof setInterval> | null = null
let tension = 0
let enPausa = false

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
      sonarPaso({ s: salida, t: cuando, cancion, paso: paso % PASOS, compas: Math.floor(paso / PASOS), tension: Math.max(tension, cancion.minimo) })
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
