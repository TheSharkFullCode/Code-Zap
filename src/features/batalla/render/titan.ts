// Titán, por piezas: el fusil gira hacia cada cometa, la cabeza lo sigue y la mochila echa fuego.
import type { Esqueleto } from '../../../data/heroes'
import type { Batalla } from '../../../lib/motor/tipos'
import { pintarFuego } from './fuego'
import type { Punto } from './particulas'
import type { Piloto } from './piloto'
import type { Recursos } from './recursos'

const ALTO_CUERPO = 196
const GIRO = { minimo: -0.12, maximo: 1.75, reposo: 0.42, cabeza: 0.3 } as const
const DURA = { golpe: 0.6, grito: 0.55, furia: 0.8, super: 0.9, humo: 1.1 } as const
const COMBATE = { grito: 1, carga: 2, super: 3 } as const
const EMOCION = { golpe: 0, herido: 1, furia: 2, victoria: 3 } as const
/** Segundos sin disparar tras los que se le nota malherido. */
const DESCANSO = 1.3
const VUELO = 120
/** Con este combo el visor se le pone rojo. */
const COMBO_FURIA = 40
/** Centro del visor dentro de la pieza de la cabeza. */
const VISOR = { x: 118, y: 47 } as const
/** Lo que espera sin disparar antes de gritar: mientras escribes, manda el fusil. */
const RESPIRO = 0.3
/** Punta del fusil en la postura de superdisparo, de 0 a 1. */
const PUNTA_SUPER = { x: 0.97, y: 0.09 } as const
type Hojas = NonNullable<Recursos['titan']>

export class Titan implements Piloto {
  private readonly hojas: Hojas
  private readonly huesos: Esqueleto
  private readonly brillo: HTMLCanvasElement
  private readonly escala: number
  private angulo: number = GIRO.reposo
  private destino: number = GIRO.reposo
  private mira = 1
  private retroceso = 0
  private sinDisparar = 9
  private altura = 0
  private fuego = 0.4
  private cargando = false
  private furia = 0
  private grito: { dibujo: HTMLCanvasElement; queda: number } | null = null
  private postura: { dibujo: HTMLCanvasElement; queda: number } | null = null

  constructor(hojas: Hojas, huesos: Esqueleto, brillo: HTMLCanvasElement) {
    this.hojas = hojas
    this.huesos = huesos
    this.brillo = brillo
    this.escala = ALTO_CUERPO / hojas.piezas[0].height
  }

  /** De un punto del cuerpo a la pantalla. */
  private enPantalla(pie: Punto, punto: Punto): Punto {
    const { pies } = this.huesos
    return { x: pie.x + (punto.x - pies.x) * this.escala * this.mira, y: pie.y - this.altura + (punto.y - pies.y) * this.escala }
  }

  private punta(pie: Punto): Punto {
    const { hombro, brazo, punta } = this.huesos
    const [dx, dy] = [punta.x - brazo.x, punta.y - brazo.y]
    const [cos, sen] = [Math.cos(-this.angulo), Math.sin(-this.angulo)]
    return this.enPantalla(pie, { x: hombro.x + dx * cos - dy * sen, y: hombro.y + dx * sen + dy * cos })
  }

  disparar(pie: Punto, hacia: Punto): Punto {
    this.mira = hacia.x < pie.x ? -1 : 1
    const { hombro, brazo, punta } = this.huesos
    const desde = this.enPantalla(pie, hombro)
    // El cañón queda un poco por debajo del hombro: se corrige para que apunte de verdad.
    const [alto, ancho] = [desde.y - hacia.y, (hacia.x - desde.x) * this.mira]
    const desvio = Math.asin(Math.min(1, ((punta.y - brazo.y) * this.escala) / Math.max(1, Math.hypot(alto, ancho))))
    const angulo = Math.atan2(alto, ancho) + desvio
    this.angulo = this.destino = Math.min(GIRO.maximo, Math.max(GIRO.minimo, angulo))
    this.retroceso = 1
    this.sinDisparar = 0
    this.postura = null
    return this.punta(pie)
  }

  private posar(dibujo: HTMLCanvasElement, queda: number): void {
    this.postura = { dibujo, queda }
  }

  celebrar(): void {
    this.fuego = 1.3
  }

  asustar(): void {
    this.posar(this.hojas.emociones[EMOCION.golpe], DURA.golpe)
  }

  enfurecer(multiplicador: number): void {
    this.grito = multiplicador > 2
      ? { dibujo: this.hojas.emociones[EMOCION.furia], queda: DURA.furia }
      : { dibujo: this.hojas.combate[COMBATE.grito], queda: DURA.grito }
  }

  cargar(): void {
    this.cargando = true
    this.posar(this.hojas.combate[COMBATE.carga], Infinity)
  }

  soltar(pie: Punto, hacia: Punto): Punto {
    this.mira = hacia.x < pie.x ? -1 : 1
    this.cargando = false
    this.posar(this.hojas.combate[COMBATE.super], DURA.super)
    this.sinDisparar = 0
    const dibujo = this.hojas.combate[COMBATE.super]
    const [ancho, alto] = [dibujo.width * this.escalaPostura, dibujo.height * this.escalaPostura]
    return { x: pie.x + (PUNTA_SUPER.x - 0.5) * ancho * this.mira, y: pie.y - this.altura - alto * (1 - PUNTA_SUPER.y) }
  }

  /** Las posturas enteras incluyen la cabeza; el cuerpo por piezas, no. */
  private get escalaPostura(): number {
    return (ALTO_CUERPO * 1.2) / this.hojas.combate[0].height
  }

  avanzar(dt: number, b: Batalla): void {
    this.sinDisparar += dt
    this.retroceso = Math.max(0, this.retroceso - dt * 8)
    if (this.sinDisparar > DESCANSO) this.destino = GIRO.reposo
    this.angulo += (this.destino - this.angulo) * Math.min(1, dt * 7)
    if (this.postura) {
      this.postura.queda -= dt
      if (this.postura.queda <= 0) this.postura = null
    }
    if (this.grito && !this.postura && this.sinDisparar > RESPIRO) {
      this.postura = this.grito
      this.grito = null
    }
    this.furia += ((b.combo >= COMBO_FURIA ? 1 : 0) - this.furia) * Math.min(1, dt * 6)
    const volando = this.cargando || this.postura?.dibujo === this.hojas.combate[COMBATE.super]
    this.altura += ((volando ? VUELO : 0) - this.altura) * Math.min(1, dt * (volando ? 4.5 : 5))
    const fuerza = volando ? 2.1 : 0.42 + Math.min(1, b.combo / 80) * 0.75
    this.fuego += (fuerza - this.fuego) * Math.min(1, dt * 5)
  }

  humo(pie: Punto): Punto | null {
    return !this.postura && this.sinDisparar > 0.14 && this.sinDisparar < DURA.humo ? this.punta(pie) : null
  }

  centro(pie: Punto): Punto {
    return { x: pie.x, y: pie.y - this.altura - ALTO_CUERPO * 0.55 }
  }

  pintar(ctx: CanvasRenderingContext2D, pie: Punto, tiempo: number, b: Batalla): void {
    this.pintarSombra(ctx, pie)
    const entero = this.elegirPostura(b)
    ctx.save()
    ctx.translate(pie.x, pie.y - this.altura + Math.sin(tiempo * 9) * Math.min(3, this.altura / 20))
    ctx.scale(this.mira, 1)
    if (entero) this.pintarEntero(ctx, entero, tiempo)
    else this.pintarPiezas(ctx, tiempo)
    ctx.restore()
  }

  private elegirPostura(b: Batalla): HTMLCanvasElement | null {
    if (b.fase === 'victoria' && this.altura < 12) return this.hojas.emociones[EMOCION.victoria]
    if (b.fase === 'derrota') return this.hojas.emociones[EMOCION.herido]
    if (this.postura) return this.postura.dibujo
    const alLimite = b.ciudades.filter((ciudad) => ciudad.viva).length <= 1
    return alLimite && this.sinDisparar > DESCANSO ? this.hojas.emociones[EMOCION.herido] : null
  }

  private pintarSombra(ctx: CanvasRenderingContext2D, pie: Punto): void {
    const lejos = Math.max(0.35, 1 - this.altura / 260)
    ctx.fillStyle = `rgb(0 0 0 / ${lejos * 48}%)`
    ctx.beginPath()
    ctx.ellipse(pie.x, pie.y - 2, 66 * lejos, 11 * lejos, 0, 0, Math.PI * 2)
    ctx.fill()
  }

  private pintarEntero(ctx: CanvasRenderingContext2D, dibujo: HTMLCanvasElement, tiempo: number): void {
    const [ancho, alto] = [dibujo.width * this.escalaPostura, dibujo.height * this.escalaPostura]
    if (this.altura > 6) for (const x of [-0.4, -0.27]) pintarFuego(ctx, this.brillo, { x: ancho * x, y: -alto * 0.42 }, this.fuego, tiempo + x)
    const tiembla = this.cargando ? Math.sin(tiempo * 80) * 2 : 0
    ctx.drawImage(dibujo, -ancho / 2 + tiembla, -alto, ancho, alto)
  }

  private pintarPiezas(ctx: CanvasRenderingContext2D, tiempo: number): void {
    const [cuerpo, cabeza, brazos] = this.hojas.piezas
    const h = this.huesos
    const respira = Math.sin(tiempo * 2.8) * 2.4
    ctx.scale(this.escala, this.escala)
    ctx.translate(-h.pies.x - this.retroceso * 5, -h.pies.y)
    h.toberas.forEach((t, i) => pintarFuego(ctx, this.brillo, t, this.fuego, tiempo + i * 0.4, 1 / this.escala))
    ctx.drawImage(cuerpo, 0, 0)
    this.girar(ctx, brazos, h.brazo, { x: h.hombro.x, y: h.hombro.y + respira }, -this.angulo - this.retroceso * 0.05, this.retroceso * 16)
    this.girar(ctx, cabeza, h.cabeza, { x: h.cuello.x, y: h.cuello.y + respira }, -(this.angulo - GIRO.reposo) * GIRO.cabeza, 0)
    if (this.furia > 0.05) this.pintarFuria(ctx, h, respira, tiempo)
  }

  private pintarFuria(ctx: CanvasRenderingContext2D, h: Esqueleto, respira: number, tiempo: number): void {
    ctx.save()
    ctx.translate(h.cuello.x, h.cuello.y + respira)
    ctx.rotate(-(this.angulo - GIRO.reposo) * GIRO.cabeza)
    ctx.translate(VISOR.x - h.cabeza.x, VISOR.y - h.cabeza.y)
    ctx.globalCompositeOperation = 'lighter'
    ctx.scale(1, 0.42)
    const brasa = ctx.createRadialGradient(0, 0, 6, 0, 0, 50)
    brasa.addColorStop(0, `rgb(255 30 20 / ${this.furia * (75 + Math.sin(tiempo * 14) * 20)}%)`)
    brasa.addColorStop(1, 'rgb(255 30 20 / 0%)')
    ctx.fillStyle = brasa
    ctx.fillRect(-50, -50, 100, 100)
    ctx.restore()
  }

  private girar(ctx: CanvasRenderingContext2D, pieza: HTMLCanvasElement, eje: Punto, sitio: Punto, angulo: number, atras: number): void {
    ctx.save()
    ctx.translate(sitio.x, sitio.y)
    ctx.rotate(angulo)
    ctx.drawImage(pieza, -eje.x - atras, -eje.y)
    ctx.restore()
  }
}
