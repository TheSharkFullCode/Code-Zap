// El piloto: cambia de postura al disparar, al destruir y al ganar.
import type { Fase } from '../../../lib/motor/tipos'
import type { Punto } from './particulas'

const ALTO = 188
const POSTURA = { quieto: 0, doble: 1, disparo: 2, orgullo: 3 } as const
/** Punta de la pistola dentro del dibujo de disparo, de 0 a 1. */
const PUNTA = { x: 0.93, y: 0.2 } as const
const DURA = { disparo: 0.3, doble: 0.34, susto: 0.6 } as const

export class Heroe {
  private postura: number = POSTURA.quieto
  private queda = 0
  private susto = 0
  private mira = 1
  private retroceso = 0
  private readonly dibujos: HTMLCanvasElement[]

  constructor(dibujos: HTMLCanvasElement[]) {
    this.dibujos = dibujos
  }

  private medidas(postura: number): { ancho: number; alto: number } {
    const dibujo = this.dibujos[postura]
    // Todas las posturas usan la misma escala: la del dibujo quieto.
    const escala = ALTO / (this.dibujos[POSTURA.quieto]?.height ?? ALTO)
    return dibujo ? { ancho: dibujo.width * escala, alto: dibujo.height * escala } : { ancho: 90, alto: 70 }
  }

  /** Dispara hacia un punto y devuelve de dónde sale el rayo. */
  disparar(pie: Punto, hacia: Punto): Punto {
    this.mira = hacia.x < pie.x ? -1 : 1
    this.retroceso = 1
    if (this.postura !== POSTURA.doble || this.queda <= 0) {
      this.postura = POSTURA.disparo
      this.queda = DURA.disparo
    }
    if (this.dibujos.length === 0) return { x: pie.x, y: pie.y - 74 }
    const { ancho, alto } = this.medidas(POSTURA.disparo)
    return { x: pie.x + (PUNTA.x - 0.5) * ancho * this.mira, y: pie.y - alto * (1 - PUNTA.y) }
  }

  celebrar(): void {
    this.postura = POSTURA.doble
    this.queda = DURA.doble
  }

  asustar(): void {
    this.susto = DURA.susto
  }

  avanzar(dt: number): void {
    this.queda = Math.max(0, this.queda - dt)
    this.susto = Math.max(0, this.susto - dt)
    this.retroceso = Math.max(0, this.retroceso - dt * 9)
    if (this.queda === 0) this.postura = POSTURA.quieto
  }

  pintar(ctx: CanvasRenderingContext2D, pie: Punto, tiempo: number, fase: Fase, acento: string): void {
    const postura = fase === 'victoria' ? POSTURA.orgullo : this.postura
    const { ancho, alto } = this.medidas(postura)
    const tiembla = this.susto > 0 ? Math.sin(tiempo * 70) * 5 : 0
    const respira = Math.sin(tiempo * 2.6) * 0.008
    ctx.save()
    ctx.translate(pie.x + tiembla, pie.y + this.retroceso * 4)
    ctx.fillStyle = 'rgb(0 0 0 / 45%)'
    ctx.beginPath()
    ctx.ellipse(0, -2, 62, 10, 0, 0, Math.PI * 2)
    ctx.fill()
    ctx.scale(this.mira * (1 - respira), 1 + respira)
    const dibujo = this.dibujos[postura]
    if (dibujo) ctx.drawImage(dibujo, -ancho / 2, -alto, ancho, alto)
    else this.pintarTorreta(ctx, acento)
    ctx.restore()
  }

  /** Lo que se ve si falta piloto.png. */
  private pintarTorreta(ctx: CanvasRenderingContext2D, acento: string): void {
    ctx.fillStyle = '#5d6b8f'
    ctx.fillRect(-7, -74, 14, 40)
    ctx.beginPath()
    ctx.arc(0, -8, 40, Math.PI, 0)
    ctx.fill()
    ctx.fillStyle = acento
    ctx.fillRect(-7, -74, 14, 5)
    ctx.fillRect(-30, -12, 60, 4)
  }
}
