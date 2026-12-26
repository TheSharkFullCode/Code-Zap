// Salida de sonido común: un canal para la música y otro para los efectos.
interface Salida { ctx: AudioContext; musica: GainNode; efectos: GainNode; ruido: AudioBuffer }

const VOLUMEN = { musica: 0.32, efectos: 0.55 } as const
let salida: Salida | null = null

function crearRuido(ctx: AudioContext): AudioBuffer {
  const buffer = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate)
  const datos = buffer.getChannelData(0)
  for (let i = 0; i < datos.length; i++) datos[i] = Math.random() * 2 - 1
  return buffer
}

/** El navegador solo deja sonar tras una pulsación del jugador, por eso se crea al pedirlo. */
export function abrirAudio(): Salida | null {
  if (typeof AudioContext === 'undefined') return null
  if (!salida) {
    const ctx = new AudioContext()
    const limitador = ctx.createDynamicsCompressor()
    limitador.connect(ctx.destination)
    const canal = (volumen: number) => {
      const nodo = ctx.createGain()
      nodo.gain.value = volumen
      nodo.connect(limitador)
      return nodo
    }
    salida = { ctx, musica: canal(VOLUMEN.musica), efectos: canal(VOLUMEN.efectos), ruido: crearRuido(ctx) }
  }
  if (salida.ctx.state === 'suspended') void salida.ctx.resume().catch(() => undefined)
  return salida
}

export function silenciar(canal: 'musica' | 'efectos', mudo: boolean): void {
  if (salida) salida[canal].gain.setTargetAtTime(mudo ? 0 : VOLUMEN[canal], salida.ctx.currentTime, 0.03)
}
