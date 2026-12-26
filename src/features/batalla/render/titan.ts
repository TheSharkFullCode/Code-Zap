// Titán, por piezas: el fusil gira hacia cada cometa, la cabeza lo sigue y la mochila echa fuego.
import type { Esqueleto } from '../../../data/heroes'
import { POSE_CARGA, POSE_GOLPE, POSE_HERIDO, POSE_SUPER, POSE_VICTORIA, POSES_ESPERA, POSES_EXITO, POSES_FURIA, type Pose } from '../../../data/poses'
import type { Batalla } from '../../../lib/motor/tipos'
import { pintarFuego } from './fuego'
import { Gestos } from './gestos'
import type { Punto } from './particulas'
import type { Piloto } from './piloto'
import type { Recursos } from './recursos'

const ALTO_CUERPO = 196
const GIRO = { minimo: -0.12, maximo: 1.75, reposo: 0.42, cabeza: 0.3 } as const
const DURA = { golpe: 0.6, exito: 0.75, furia: 1.1, super: 0.9, espera: 1.5, humo: 1.1 } as const
/** Segundos sin disparar tras los que se le nota malherido o cambia de postura. */
const DESCANSO = 1.3
const ENTRE_ESPERAS = 2.6
const VUELO = 120
/** Con este combo el visor se le pone rojo. */
const COMBO_FURIA = 24
/** Centro del visor dentro de la pieza de la cabeza. */
const VISOR = { x: 118, y: 47 } as const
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
  private readonly gestos: Gestos
  private esperaEn = ENTRE_ESPERAS

  constructor(hojas: Hojas, huesos: Esqueleto, brillo: HTMLCanvasElement) {
    this.hojas = hojas
    this.gestos = new Gestos(hojas)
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
    this.sinDisparar = 0
    // En plena celebración no se corta el gesto: el rayo sale del arma de esa pose.
    const { pose } = this.gestos
    if (pose && !POSES_ESPERA.includes(pose)) return this.boca(pie, pose)
    const { hombro, brazo, punta } = this.huesos
    const desde = this.enPantalla(pie, hombro)
    // El cañón queda un poco por debajo del hombro: se corrige para que apunte de verdad.
    const [alto, ancho] = [desde.y - hacia.y, (hacia.x - desde.x) * this.mira]
    const desvio = Math.asin(Math.min(1, ((punta.y - brazo.y) * this.escala) / Math.max(1, Math.hypot(alto, ancho))))
    const angulo = Math.atan2(alto, ancho) + desvio
    this.angulo = this.destino = Math.min(GIRO.maximo, Math.max(GIRO.minimo, angulo))
    this.retroceso = 1
    this.gestos.parar()
    return this.punta(pie)
  }

  private boca(pie: Punto, pose: Pose): Punto {
    const { x, y } = this.gestos.boca(pose, this.mira)
    return { x: pie.x + x, y: pie.y - this.altura + y }
  }

  celebrar(): void {
    this.fuego = 1.3
    this.gestos.posarLuego(this.gestos.elegir(POSES_EXITO), DURA.exito)
  }

  asustar(): void {
    this.gestos.posar(POSE_GOLPE, DURA.golpe)
  }

  enfurecer(): void {
    this.fuego = 1.8
    this.gestos.posarLuego(this.gestos.elegir(POSES_FURIA), DURA.furia)
  }

  cargar(): void {
    this.cargando = true
    this.gestos.posar(POSE_CARGA, Infinity)
  }

  soltar(pie: Punto, hacia: Punto): Punto {
    this.mira = hacia.x < pie.x ? -1 : 1
    this.cargando = false
    this.gestos.posar(POSE_SUPER, DURA.super)
    this.sinDisparar = 0
    return this.boca(pie, POSE_SUPER)
  }

  avanzar(dt: number, b: Batalla): void {
    this.sinDisparar += dt
    this.retroceso = Math.max(0, this.retroceso - dt * 8)
    if (this.sinDisparar > DESCANSO) this.destino = GIRO.reposo
    this.angulo += (this.destino - this.angulo) * Math.min(1, dt * 7)
    this.gestos.avanzar(dt)
    this.esperar(dt, b)
    this.furia += ((b.combo >= COMBO_FURIA ? 1 : 0) - this.furia) * Math.min(1, dt * 6)
    const volando = this.cargando || this.gestos.pose === POSE_SUPER
    this.altura += ((volando ? VUELO : 0) - this.altura) * Math.min(1, dt * (volando ? 4.5 : 5))
    const fuerza = volando ? 2.1 : 0.42 + Math.min(1, b.combo / 45) * 0.75
    this.fuego += (fuerza - this.fuego) * Math.min(1, dt * 5)
  }

  /** Si no escribes, no se queda quieto: va cambiando de postura. */
  private esperar(dt: number, b: Batalla): void {
    if (this.sinDisparar < DESCANSO || this.gestos.pose || b.fase !== 'jugando') return
    this.esperaEn -= dt
    if (this.esperaEn > 0) return
    this.esperaEn = ENTRE_ESPERAS
    this.gestos.posar(this.gestos.elegir(POSES_ESPERA), DURA.espera)
  }

  humo(pie: Punto): Punto | null {
    return !this.gestos.pose && this.sinDisparar > 0.14 && this.sinDisparar < DURA.humo ? this.punta(pie) : null
  }

  centro(pie: Punto): Punto {
    return { x: pie.x, y: pie.y - this.altura - ALTO_CUERPO * 0.55 }
  }

  pintar(ctx: CanvasRenderingContext2D, pie: Punto, tiempo: number, b: Batalla): void {
    this.pintarSombra(ctx, pie)
    const pose = this.elegirPose(b)
    ctx.save()
    ctx.translate(pie.x, pie.y - this.altura - this.gestos.bote + Math.sin(tiempo * 9) * Math.min(3, this.altura / 20))
    ctx.scale(this.mira, 1)
    if (pose) this.gestos.pintar(ctx, pose, tiempo, this.brillo, this.fuego, this.altura > 6)
    else this.pintarPiezas(ctx, tiempo)
    ctx.restore()
  }

  private elegirPose(b: Batalla): Pose | null {
    if (b.fase === 'victoria' && this.altura < 12) return POSE_VICTORIA
    if (b.fase === 'derrota') return POSE_HERIDO
    const alLimite = b.ciudades.filter((ciudad) => ciudad.viva).length <= 1
    if (alLimite && this.sinDisparar > DESCANSO && !this.cargando) return POSE_HERIDO
    return this.gestos.pose
  }

  private pintarSombra(ctx: CanvasRenderingContext2D, pie: Punto): void {
    const lejos = Math.max(0.35, 1 - (this.altura + this.gestos.bote) / 260)
    ctx.fillStyle = `rgb(0 0 0 / ${lejos * 48}%)`
    ctx.beginPath()
    ctx.ellipse(pie.x, pie.y - 2, 66 * lejos, 11 * lejos, 0, 0, Math.PI * 2)
    ctx.fill()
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
