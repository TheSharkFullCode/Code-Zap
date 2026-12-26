// Toca la canción del mundo por pasos. La tensión (0 a 2) va añadiendo instrumentos.
import type { Cancion } from '../../data/musica/tipos'
import { abrirAudio, silenciar, type Salida } from './contexto'
import { PASOS, sonarPaso } from './instrumentos'

const ADELANTO = 0.14
const REVISION_MS = 30
/** Lo que tarda en callarse al parar, pausar o cambiar. */
const APAGADO = 0.05

let reloj: ReturnType<typeof setInterval> | null = null
let tension = 0
let enPausa = false
/** El volumen propio de la canción que suena. Sin él, sus notas largas se oirían encima de la siguiente. */
let pista: { ctx: AudioContext; nodos: GainNode[] } | null = null

function abrirPista(salida: Salida): Salida {
  const [seco, eco] = [salida.ctx.createGain(), salida.ctx.createGain()]
  seco.connect(salida.musica)
  eco.connect(salida.ecos.musica)
  pista = { ctx: salida.ctx, nodos: [seco, eco] }
  return { ...salida, musica: seco, ecos: { ...salida.ecos, musica: eco } }
}

function bajarPista(volumen: 0 | 1): void {
  if (pista) for (const { gain } of pista.nodos) gain.setTargetAtTime(volumen, pista.ctx.currentTime, APAGADO)
}

export function empezarMusica(cancion: Cancion): void {
  pararMusica()
  const salida = abrirAudio()
  if (!salida) return
  const s = abrirPista(salida)
  tension = 0
  enPausa = false
  let paso = 0
  let cuando = salida.ctx.currentTime + 0.05
  reloj = setInterval(() => {
    if (enPausa) return
    // Si la pestaña ha estado dormida, no se recuperan de golpe las notas atrasadas.
    if (cuando < salida.ctx.currentTime - 0.3) cuando = salida.ctx.currentTime
    while (cuando < salida.ctx.currentTime + ADELANTO) {
      sonarPaso({ s, t: cuando, cancion, paso: paso % PASOS, compas: Math.floor(paso / PASOS), tension: Math.max(tension, cancion.minimo) })
      cuando += 60 / cancion.bpm / 4
      paso++
    }
  }, REVISION_MS)
}

export function pararMusica(): void {
  if (reloj !== null) clearInterval(reloj)
  reloj = null
  bajarPista(0)
  const nodos = pista?.nodos ?? []
  pista = null
  setTimeout(() => nodos.forEach((nodo) => nodo.disconnect()), APAGADO * 8000)
}

/** Congela la canción y la sigue por donde iba. */
export const pausarMusica = (pausa: boolean): void => {
  enPausa = pausa
  bajarPista(pausa ? 0 : 1)
}
export const cambiarTension = (nueva: number): void => { tension = nueva }
export const silenciarMusica = (mudo: boolean): void => silenciar('musica', mudo)
