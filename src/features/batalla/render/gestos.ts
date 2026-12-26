// Los gestos de cuerpo entero de Titán: qué pose toca, cuánto dura, cómo se mueve y cómo se pinta.
import { POSES_FURIA, type HojaPose, type Pose } from '../../../data/poses'
import { pintarFuego } from './fuego'
import type { Punto } from './particulas'
import type { Recursos } from './recursos'

/** Altura de cada hoja que equivale a Titán de pie, para que todas las poses tengan su tamaño. */
const DE_PIE: Record<HojaPose, number> = { combate: 467, emociones: 440, armadura: 520 }
const TRAS_EL_DISPARO = 0.17
const ALTO_ENTERO = 236
type Hojas = NonNullable<Recursos['titan']>

export class Gestos {
  private actual: { pose: Pose; queda: number; dura: number } | null = null
  private pendiente: { pose: Pose; dura: number; en: number } | null = null
  private ultima: Pose | null = null
  private readonly hojas: Hojas

  constructor(hojas: Hojas) {
    this.hojas = hojas
  }

  get pose(): Pose | null {
    return this.actual?.pose ?? null
  }

  /** Deja ver el disparo que remata y después hace el gesto. */
  posarLuego(pose: Pose, dura: number): void {
    this.pendiente = { pose, dura, en: TRAS_EL_DISPARO }
  }

  parar(): void {
    this.actual = null
  }

  posar(pose: Pose, dura: number): void {
    this.pendiente = null
    this.actual = { pose, queda: dura, dura }
    this.ultima = pose
  }

  /** Una al azar que no sea la que acaba de hacer. */
  elegir(poses: readonly Pose[]): Pose {
    const otras = poses.filter((pose) => pose !== this.ultima)
    return otras[Math.floor(Math.random() * otras.length)]
  }

  private dibujo(pose: Pose): HTMLCanvasElement {
    return this.hojas[pose.hoja][pose.dibujo]
  }

  private medidas(pose: Pose): { ancho: number; alto: number } {
    const escala = ALTO_ENTERO / DE_PIE[pose.hoja]
    return { ancho: this.dibujo(pose).width * escala, alto: this.dibujo(pose).height * escala }
  }

  /** De dónde sale el rayo mientras posa, medido desde los pies. */
  boca(pose: Pose, mira: number): Punto {
    const { ancho, alto } = this.medidas(pose)
    return { x: (pose.boca.x - 0.5) * ancho * mira * this.vuelta(pose), y: -this.bote - alto * (1 - pose.boca.y) }
  }

  /** Del principio al final de la pose, de 0 a 1. */
  private get avance(): number {
    return this.actual && Number.isFinite(this.actual.dura) ? 1 - this.actual.queda / this.actual.dura : 0
  }

  get bote(): number {
    const gesto = this.actual?.pose.gesto
    return gesto === 'salto' || gesto === 'giro' ? Math.sin(this.avance * Math.PI) * 46 : 0
  }

  /** Giro en el aire: 1 de frente, -1 de espaldas. */
  private vuelta(pose: Pose): number {
    return pose.gesto === 'giro' ? Math.cos(Math.min(1, this.avance * 2) * Math.PI * 2) : 1
  }

  avanzar(dt: number): void {
    if (this.pendiente && (this.pendiente.en -= dt) <= 0) this.posar(this.pendiente.pose, this.pendiente.dura)
    if (!this.actual) return
    this.actual.queda -= dt
    if (this.actual.queda <= 0) this.actual = null
  }

  pintar(ctx: CanvasRenderingContext2D, pose: Pose, tiempo: number, brillo: HTMLCanvasElement, fuego: number, volando: boolean): void {
    const { ancho, alto } = this.medidas(pose)
    const { avance } = this
    // Entra con un golpe de tamaño y se asienta: así cada gesto se nota.
    const golpe = avance < 0.25 ? Math.sin((avance / 0.25) * Math.PI) * 0.09 : 0
    if (pose.gesto === 'giro') ctx.scale(this.vuelta(pose) || 0.01, 1)
    ctx.scale(1 + golpe, 1 + golpe)
    if (volando || this.bote > 4) for (const x of [-0.4, -0.27]) pintarFuego(ctx, brillo, { x: ancho * x, y: -alto * 0.42 }, Math.max(1.2, fuego), tiempo + x)
    if (POSES_FURIA.includes(pose)) this.pintarAura(ctx, alto, tiempo)
    const tiembla = pose.gesto === 'tiembla' ? Math.sin(tiempo * 80) * 2.4 : 0
    ctx.drawImage(this.dibujo(pose), -ancho / 2 + tiembla, -alto, ancho, alto)
  }

  /** Resplandor rojo de rabia por detrás. */
  private pintarAura(ctx: CanvasRenderingContext2D, alto: number, tiempo: number): void {
    const r = alto * (0.72 + Math.sin(tiempo * 15) * 0.05)
    const aura = ctx.createRadialGradient(0, -alto / 2, r * 0.2, 0, -alto / 2, r)
    aura.addColorStop(0, 'rgb(255 70 30 / 46%)')
    aura.addColorStop(1, 'rgb(255 30 10 / 0%)')
    ctx.fillStyle = aura
    ctx.fillRect(-r, -alto / 2 - r, r * 2, r * 2)
  }
}
