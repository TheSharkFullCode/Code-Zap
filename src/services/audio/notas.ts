// Piezas básicas de sonido: una nota y un golpe de ruido.
import type { abrirAudio } from './contexto'

type Salida = NonNullable<ReturnType<typeof abrirAudio>>
type Canal = 'musica' | 'efectos'

export interface Nota { frecuencia: number; hasta?: number; onda: OscillatorType; volumen: number; dura: number; filtro?: number; eco?: number; entrada?: number; /** Cuánto tiembla la nota, en centésimas de semitono. */ vibrato?: number }
export interface Golpe { volumen: number; dura: number; filtro: number; hasta?: number; tipo?: BiquadFilterType; eco?: number }

function envolver(s: Salida, canal: Canal, cuando: number, volumen: number, dura: number, eco = 0, entrada = 0.006): GainNode {
  const nodo = s.ctx.createGain()
  nodo.gain.setValueAtTime(0.0001, cuando)
  nodo.gain.exponentialRampToValueAtTime(volumen, cuando + entrada)
  nodo.gain.exponentialRampToValueAtTime(0.0001, cuando + dura)
  nodo.connect(s[canal])
  if (eco > 0) {
    const envio = s.ctx.createGain()
    envio.gain.value = eco
    nodo.connect(envio).connect(s.ecos[canal])
  }
  return nodo
}

function filtrar(s: Salida, destino: AudioNode, tipo: BiquadFilterType, frecuencia: number): BiquadFilterNode {
  const filtro = s.ctx.createBiquadFilter()
  filtro.type = tipo
  filtro.frequency.value = frecuencia
  filtro.connect(destino)
  return filtro
}

const VIBRATO_HZ = 5.6

function temblar(s: Salida, oscilador: OscillatorNode, cuando: number, cuanto: number, dura: number): void {
  const onda = s.ctx.createOscillator()
  const fuerza = s.ctx.createGain()
  onda.frequency.value = VIBRATO_HZ
  fuerza.gain.value = cuanto
  onda.connect(fuerza).connect(oscilador.detune)
  onda.start(cuando)
  onda.stop(cuando + dura + 0.02)
}

export function tocar(s: Salida, canal: Canal, cuando: number, nota: Nota): void {
  const oscilador = s.ctx.createOscillator()
  oscilador.type = nota.onda
  oscilador.frequency.setValueAtTime(nota.frecuencia, cuando)
  if (nota.hasta) oscilador.frequency.exponentialRampToValueAtTime(nota.hasta, cuando + nota.dura)
  if (nota.vibrato) temblar(s, oscilador, cuando, nota.vibrato, nota.dura)
  const volumen = envolver(s, canal, cuando, nota.volumen, nota.dura, nota.eco, nota.entrada)
  oscilador.connect(nota.filtro ? filtrar(s, volumen, 'lowpass', nota.filtro) : volumen)
  oscilador.start(cuando)
  oscilador.stop(cuando + nota.dura + 0.02)
}

export function golpear(s: Salida, canal: Canal, cuando: number, golpe: Golpe): void {
  const fuente = s.ctx.createBufferSource()
  fuente.buffer = s.ruido
  const filtro = filtrar(s, envolver(s, canal, cuando, golpe.volumen, golpe.dura, golpe.eco), golpe.tipo ?? 'lowpass', golpe.filtro)
  filtro.frequency.setValueAtTime(golpe.filtro, cuando)
  if (golpe.hasta) filtro.frequency.exponentialRampToValueAtTime(golpe.hasta, cuando + golpe.dura)
  fuente.connect(filtro)
  fuente.start(cuando, Math.random() * 0.4)
  fuente.stop(cuando + golpe.dura + 0.02)
}
