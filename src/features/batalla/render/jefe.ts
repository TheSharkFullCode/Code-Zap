// El villano de lava, por piezas: respira, lanza meteoritos con los brazos, ruge al perder vida e invoca los asteroides gigantes.
import { FURIAS } from '../../../data/ajustes'
import type { Colores } from './colores'
import type { Punto } from './particulas'
import type { DibujosJefe } from './recursos'

/** Baja hacia la ciudad según pierde vida: cuanto más cerca de ganar, más cerca lo tienes. */
export const JEFE = { y: 158, baja: 34, tamano: 330, boca: 34 } as const
/** Codos dentro del dibujo, en píxeles. */
const CODO = { x: 172, y: 392 } as const
/** Ángulos de los brazos, en radianes: 0 colgando, 2.6 por encima de la cabeza. */
const BRAZOS = { lanzar: 1.25, arriba: 2.55, tenso: 0.75 } as const
const DURA = { lanzar: 0.55, rugir: 1.7 } as const
/** Hasta qué altura del vuelo mantiene al gigante entre las manos. */
const SUELTA = 0.14
const BARRA = { ancho: 340, alto: 16, y: 10 } as const

export class Jefe {
  private readonly dibujos: DibujosJefe
  private readonly brillo: HTMLCanvasElement
  private readonly colores: Colores
  /** En supervivencia solo asoma para lanzar un gigante. */
  private readonly fijo: boolean
  private presencia = 0
  private brazos = 0
  private golpe = 0
  private lanzando = 0
  private rugiendo = 0
  private vida = 1

  constructor(dibujos: DibujosJefe, brillo: HTMLCanvasElement, colores: Colores, fijo: boolean) {
    this.dibujos = dibujos
    this.brillo = brillo
    this.colores = colores
    this.fijo = fijo
  }

  golpear(): void {
    this.golpe = 1
  }

  lanzar(): void {
    this.lanzando = DURA.lanzar
  }

  rugir(): void {
    this.rugiendo = DURA.rugir
  }

  /** gigante: altura del asteroide si hay uno en el aire. Devuelve true cuando acaba de enfurecerse. */
  avanzar(dt: number, vida: number, gigante: number | null): boolean {
    const furioso = this.fijo && vida > 0 && FURIAS.some((limite) => vida <= limite && this.vida > limite)
    if (furioso) this.rugir()
    this.vida = vida
    this.golpe = Math.max(0, this.golpe - dt * 4)
    this.lanzando = Math.max(0, this.lanzando - dt)
    this.rugiendo = Math.max(0, this.rugiendo - dt)
    const visible = this.fijo || gigante !== null || this.rugiendo > 0
    this.presencia += ((visible ? 1 : 0) - this.presencia) * Math.min(1, dt * 3)
    const invoca = gigante !== null && gigante < SUELTA
    const destino = invoca || this.rugiendo > 0 ? BRAZOS.arriba : this.lanzando > 0 ? BRAZOS.lanzar : gigante !== null ? BRAZOS.tenso : 0
    // Sube con esfuerzo y baja de golpe, como quien tira algo.
    this.brazos += (destino - this.brazos) * Math.min(1, dt * (destino > this.brazos ? 6 : 11))
    return furioso
  }

  private centro(medio: number, tiempo: number): Punto {
    const nervio = 1 + (1 - this.vida) * 1.2
    const tiembla = this.golpe * 14 + (this.rugiendo > 0 ? 9 : 0)
    return {
      x: medio + Math.sin(tiempo * 0.7 * nervio) * 30 + (Math.random() - 0.5) * tiembla,
      y: JEFE.y + (1 - this.vida) * JEFE.baja + Math.sin(tiempo * 1.1 * nervio) * 9 - (1 - this.presencia) * 420 + (Math.random() - 0.5) * tiembla * 0.5,
    }
  }

  pintar(ctx: CanvasRenderingContext2D, medio: number, tiempo: number): void {
    if (this.presencia < 0.02) return
    const { x, y } = this.centro(medio, tiempo)
    const { cuerpo, brazos } = this.dibujos
    const rabia = this.rugiendo > 0 ? 1 : 0
    const escala = (JEFE.tamano / cuerpo.width) * (1 + this.golpe * 0.05 + rabia * 0.08 + Math.sin(tiempo * 2.2) * 0.012)
    this.pintarAura(ctx, x, y, rabia)
    ctx.save()
    ctx.translate(x, y)
    ctx.scale(escala, escala)
    ctx.translate(-cuerpo.width / 2, -cuerpo.height / 2)
    if (brazos) for (const lado of [0, 1]) this.pintarBrazo(ctx, brazos, lado, tiempo)
    ctx.drawImage(cuerpo, 0, 0)
    ctx.restore()
    this.pintarFuego(ctx, x, y, tiempo, rabia)
    if (this.fijo) this.pintarVida(ctx, medio)
  }

  private pintarBrazo(ctx: CanvasRenderingContext2D, brazos: CanvasImageSource & { width: number; height: number }, lado: number, tiempo: number): void {
    const medio = brazos.width / 2
    const codo = { x: lado ? brazos.width - CODO.x : CODO.x, y: CODO.y }
    const vibra = this.brazos > 1.8 ? Math.sin(tiempo * 38 + lado) * 0.05 : 0
    const angulo = this.brazos + 0.06 + Math.sin(tiempo * 1.7 + lado * 0.9) * 0.06 + vibra
    ctx.save()
    ctx.translate(codo.x, codo.y)
    ctx.rotate(lado ? -angulo : angulo)
    ctx.drawImage(brazos, lado * medio, 0, medio, brazos.height, lado * medio - codo.x, -codo.y, medio, brazos.height)
    ctx.restore()
  }

  private pintarAura(ctx: CanvasRenderingContext2D, x: number, y: number, rabia: number): void {
    const lado = JEFE.tamano * (1.05 + rabia * 0.35)
    ctx.save()
    ctx.globalCompositeOperation = 'lighter'
    ctx.globalAlpha = (0.3 + (1 - this.vida) * 0.3 + rabia * 0.2) * this.presencia
    ctx.drawImage(this.brillo, x - lado, y - lado, lado * 2, lado * 2)
    ctx.restore()
  }

  /** La boca y los ojos se encienden cuando se enfada o lanza algo. */
  private pintarFuego(ctx: CanvasRenderingContext2D, x: number, y: number, tiempo: number, rabia: number): void {
    const fuerza = Math.min(1, rabia + this.brazos / BRAZOS.arriba)
    if (fuerza < 0.05) return
    const boca = ctx.createRadialGradient(x, y + JEFE.boca, 8, x, y + JEFE.boca, 95)
    boca.addColorStop(0, `rgb(255 190 60 / ${fuerza * (70 + Math.sin(tiempo * 26) * 20)}%)`)
    boca.addColorStop(1, 'rgb(255 60 10 / 0%)')
    ctx.save()
    ctx.globalCompositeOperation = 'lighter'
    ctx.fillStyle = boca
    ctx.fillRect(x - 100, y + JEFE.boca - 100, 200, 200)
    ctx.restore()
  }

  private pintarVida(ctx: CanvasRenderingContext2D, medio: number): void {
    const { ancho, alto, y } = BARRA
    ctx.fillStyle = 'rgb(5 9 24 / 80%)'
    ctx.beginPath()
    ctx.roundRect(medio - ancho / 2, y, ancho, alto, alto / 2)
    ctx.fill()
    ctx.fillStyle = this.colores.mal
    ctx.beginPath()
    ctx.roundRect(medio - ancho / 2 + 2, y + 2, Math.max(0, (ancho - 4) * this.vida), alto - 4, alto / 2 - 2)
    ctx.fill()
  }
}
