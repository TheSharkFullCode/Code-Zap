// El piloto: cambia de postura al disparar, al destruir y al ganar.
import type { FichaHeroe } from '../../../data/heroes'
import type { Fase } from '../../../lib/motor/tipos'
import type { Punto } from './particulas'

const DURA = { disparo: 0.3, remate: 0.24, celebra: 0.36, susto: 0.7 } as const
type Postura = keyof FichaHeroe['posturas']

export class Heroe {
  private postura: Postura = 'quieto'
  private queda = 0
  private celebraLuego = false
  private susto = 0
  private mira = 1
  private retroceso = 0
  private readonly dibujos: HTMLCanvasElement[]
  private readonly ficha: FichaHeroe

  constructor(dibujos: HTMLCanvasElement[], ficha: FichaHeroe) {
    this.dibujos = dibujos
    this.ficha = ficha
  }

  private dibujo(postura: Postura): HTMLCanvasElement | undefined {
    return this.dibujos[this.ficha.posturas[postura]]
  }

  private medidas(postura: Postura): { ancho: number; alto: number } {
    const dibujo = this.dibujo(postura)
    // Todas las posturas usan la misma escala: la del dibujo quieto.
    const escala = this.ficha.alto / (this.dibujo('quieto')?.height ?? this.ficha.alto)
    return dibujo ? { ancho: dibujo.width * escala, alto: dibujo.height * escala } : { ancho: 90, alto: 70 }
  }

  /** Dispara hacia un punto y devuelve de dónde sale el rayo. */
  disparar(pie: Punto, hacia: Punto): Punto {
    this.mira = hacia.x < pie.x ? -1 : 1
    this.retroceso = 1
    this.postura = 'disparo'
    this.queda = DURA.disparo
    this.celebraLuego = false
    if (this.dibujos.length === 0) return { x: pie.x, y: pie.y - 74 }
    const { ancho, alto } = this.medidas('disparo')
    return { x: pie.x + (this.ficha.punta.x - 0.5) * ancho * this.mira * this.ficha.lado, y: pie.y - alto * (1 - this.ficha.punta.y) }
  }

  celebrar(): void {
    // Primero se ve el disparo que remata; la celebración va justo después.
    this.queda = DURA.remate
    this.celebraLuego = true
  }

  asustar(): void {
    this.susto = DURA.susto
    this.postura = 'susto'
    this.celebraLuego = false
    this.queda = DURA.susto
  }

  avanzar(dt: number): void {
    this.queda = Math.max(0, this.queda - dt)
    this.susto = Math.max(0, this.susto - dt)
    this.retroceso = Math.max(0, this.retroceso - dt * 9)
    if (this.queda > 0) return
    this.postura = this.celebraLuego ? 'celebra' : 'quieto'
    if (this.celebraLuego) this.queda = DURA.celebra
    this.celebraLuego = false
  }

  pintar(ctx: CanvasRenderingContext2D, pie: Punto, tiempo: number, fase: Fase, acento: string): void {
    const postura = fase === 'victoria' ? 'orgullo' : fase === 'derrota' ? 'susto' : this.postura
    const { ancho, alto } = this.medidas(postura)
    const tiembla = this.susto > 0 ? Math.sin(tiempo * 70) * 5 : 0
    const respira = Math.sin(tiempo * 2.6) * 0.008
    ctx.save()
    ctx.translate(pie.x + tiembla, pie.y + this.retroceso * 4)
    ctx.fillStyle = 'rgb(0 0 0 / 45%)'
    ctx.beginPath()
    ctx.ellipse(0, -2, 62, 10, 0, 0, Math.PI * 2)
    ctx.fill()
    const giro = this.mira * (postura === 'disparo' ? this.ficha.lado : 1)
    ctx.scale(giro * (1 - respira), 1 + respira)
    const dibujo = this.dibujo(postura)
    if (dibujo) ctx.drawImage(dibujo, -ancho / 2, -alto, ancho, alto)
    else this.pintarTorreta(ctx, acento)
    ctx.restore()
  }

  /** Lo que se ve si falta la hoja del héroe. */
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
