// Piloto por posturas enteras: Forajido y Hacker. También sirve a Titán si faltan sus piezas.
import type { FichaHeroe } from '../../../data/heroes'
import type { Batalla } from '../../../lib/motor/tipos'
import type { Punto } from './particulas'
import type { Piloto } from './piloto'

const DURA = { disparo: 0.75, remate: 0.24, celebra: 0.6, furia: 1, susto: 0.7, super: 0.8 } as const
const VUELO = 60
type Postura = keyof FichaHeroe['posturas']

export class Heroe implements Piloto {
  private postura: Postura = 'quieto'
  private queda = 0
  private celebraLuego = false
  private gesto: Postura = 'celebra'
  private susto = 0
  private mira = 1
  private retroceso = 0
  private sinDisparar = 9
  private altura = 0
  private cargando = false
  private readonly dibujos: HTMLCanvasElement[]
  private readonly ficha: FichaHeroe
  private readonly acento: string

  constructor(dibujos: HTMLCanvasElement[], ficha: FichaHeroe, acento: string) {
    this.dibujos = dibujos
    this.ficha = ficha
    this.acento = acento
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
    this.sinDisparar = 0
    this.postura = 'disparo'
    this.queda = DURA.disparo
    this.celebraLuego = false
    return this.punta(pie)
  }

  private punta(pie: Punto): Punto {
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

  enfurecer(): void {
    this.postura = 'orgullo'
    this.queda = DURA.furia
    this.celebraLuego = false
  }

  cargar(): void {
    this.cargando = true
    this.postura = 'orgullo'
    this.queda = Infinity
  }

  soltar(pie: Punto, hacia: Punto): Punto {
    this.mira = hacia.x < pie.x ? -1 : 1
    this.cargando = false
    this.postura = 'disparo'
    this.queda = DURA.super
    this.sinDisparar = 0
    return this.punta({ x: pie.x, y: pie.y - this.altura })
  }

  humo(pie: Punto): Punto | null {
    return this.postura === 'disparo' && !this.cargando && this.sinDisparar > 0.12 ? this.punta(pie) : null
  }

  centro(pie: Punto): Punto {
    return { x: pie.x, y: pie.y - this.altura - this.ficha.alto * 0.5 }
  }

  avanzar(dt: number): void {
    this.sinDisparar += dt
    this.altura += ((this.cargando ? VUELO : 0) - this.altura) * Math.min(1, dt * 4.5)
    this.queda = Math.max(0, this.queda - dt)
    this.susto = Math.max(0, this.susto - dt)
    this.retroceso = Math.max(0, this.retroceso - dt * 9)
    if (this.queda > 0) return
    if (this.celebraLuego) this.gesto = this.gesto === 'celebra' ? 'orgullo' : 'celebra'
    this.postura = this.celebraLuego ? this.gesto : 'quieto'
    if (this.celebraLuego) this.queda = DURA.celebra
    this.celebraLuego = false
  }

  pintar(ctx: CanvasRenderingContext2D, pie: Punto, tiempo: number, { fase }: Batalla): void {
    const postura = fase === 'victoria' ? 'orgullo' : fase === 'derrota' ? 'susto' : this.postura
    const { ancho, alto } = this.medidas(postura)
    const tiembla = this.susto > 0 ? Math.sin(tiempo * 70) * 5 : 0
    const respira = Math.sin(tiempo * 2.6) * 0.008
    ctx.fillStyle = 'rgb(0 0 0 / 45%)'
    ctx.beginPath()
    ctx.ellipse(pie.x, pie.y - 2, 62, 10, 0, 0, Math.PI * 2)
    ctx.fill()
    ctx.save()
    ctx.translate(pie.x + tiembla, pie.y + this.retroceso * 4 - this.altura)
    const giro = this.mira * (postura === 'disparo' ? this.ficha.lado : 1)
    ctx.scale(giro * (1 - respira), 1 + respira)
    const dibujo = this.dibujo(postura)
    if (dibujo) ctx.drawImage(dibujo, -ancho / 2, -alto, ancho, alto)
    else this.pintarTorreta(ctx, this.acento)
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
