// Luz y energía: rayos del arma, explosiones animadas, relámpagos, aura de carga y destello de pantalla.
import type { Punto } from './particulas'
import type { Recursos } from './recursos'

interface Rayo { desde: Punto; hasta: Punto; vida: number; dura: number; nivel: number; grosor: number; espera: number }
interface Animacion extends Punto { fotogramas: readonly HTMLCanvasElement[]; ancho: number; alto: number; vida: number; dura: number; giro: number; alfa: number }

const DURA = { rayo: 0.18, remate: 0.32, explosion: 0.7, relampago: 0.62 } as const
/** Con cuánto combo cambia el rayo: fino, con electricidad y con espirales. */
const NIVELES = [{ desde: 18, nivel: 2 }, { desde: 8, nivel: 1 }] as const
const GROSOR = { base: 26, porCombo: 1.1, maximo: 86 } as const
const DESTELLO = { explosion: 0.16, relampago: 0.26, cadena: 0.32 } as const
const ENTRE_DESTELLOS = 0.5
const SUPER = { grosor: 58, dura: 0.75, destello: 0.6, destelloSuave: 0.2 } as const
const RAFAGA = { desdeCombo: 8, tiros: 3, pausa: 0.055 } as const

/** El rayo nace fino en el arma y se ensancha: sin esto se vería un corte recto. */
function abrirEnPunta(ctx: CanvasRenderingContext2D, largo: number, medio: number): void {
  const cono = Math.min(largo * 0.5, medio * 2.6)
  ctx.beginPath()
  ctx.moveTo(largo, -medio)
  ctx.lineTo(cono, -medio)
  ctx.quadraticCurveTo(0, -medio * 0.7, 0, 0)
  ctx.quadraticCurveTo(0, medio * 0.7, cono, medio)
  ctx.lineTo(largo, medio)
  ctx.clip()
}

export class Destellos {
  private rayos: Rayo[] = []
  private animaciones: Animacion[] = []
  private destello = 0
  private sinDestello = 9
  private sombra = 0
  private readonly recursos: Recursos
  private readonly acento: string
  private readonly suave: boolean

  /** suave: el jugador ha apagado los destellos. */
  constructor(recursos: Recursos, acento: string, suave: boolean) {
    this.recursos = recursos
    this.acento = acento
    this.suave = suave
  }

  /** El rayo engorda con el combo; al rematar con buen combo sale una ráfaga. */
  disparo(desde: Punto, hasta: Punto, combo: number, remate: boolean): void {
    const nivel = NIVELES.find((n) => combo >= n.desde)?.nivel ?? 0
    const grosor = Math.min(GROSOR.maximo, GROSOR.base + combo * GROSOR.porCombo) * (remate ? 1.5 : 1)
    const dura = remate ? DURA.remate : DURA.rayo
    const tiros = remate && combo >= RAFAGA.desdeCombo ? RAFAGA.tiros : 1
    for (let i = 0; i < tiros; i++) {
      const desvio = i === 0 ? 0 : (i % 2 ? 1 : -1) * 16
      this.rayos.push({ desde, hasta: { x: hasta.x + desvio, y: hasta.y - i * 5 }, vida: dura, dura, nivel, grosor, espera: i * RAFAGA.pausa })
    }
  }

  super(desde: Punto, hasta: readonly Punto[]): void {
    for (const punto of hasta) this.rayos.push({ desde, hasta: punto, vida: SUPER.dura, dura: SUPER.dura, nivel: 2, grosor: SUPER.grosor, espera: 0 })
    this.sinDestello = 0
    this.destello = this.suave ? SUPER.destelloSuave : SUPER.destello
  }

  explosion(p: Punto, tamano: number): void {
    this.animar(p, this.recursos.explosion, tamano * 1.186, tamano, DURA.explosion, Math.random() * Math.PI * 2, 1)
    this.destellar(DESTELLO.explosion)
  }

  /** Relámpago que cae del cielo. Los de fondo van más apagados. */
  relampago(x: number, alto: number, alfa = 1): void {
    this.animar({ x, y: alto / 2 }, this.recursos.rayos, alto * 0.3, alto, DURA.relampago, 0, alfa)
    this.destellar(alfa * DESTELLO.relampago)
  }

  /** Salta de un cometa a otro. */
  cadena(desde: Punto, hasta: Punto): void {
    this.rayos.push({ desde, hasta, vida: 0.4, dura: 0.4, nivel: 1, grosor: 60, espera: 0 })
    this.destellar(DESTELLO.cadena)
  }

  /** Como mucho dos por segundo: más seguidos marean y pueden ser peligrosos. */
  private destellar(fuerza: number): void {
    if (this.suave || this.sinDestello < ENTRE_DESTELLOS) return
    this.sinDestello = 0
    this.destello = Math.max(this.destello, fuerza)
  }

  private animar(p: Punto, fotogramas: readonly HTMLCanvasElement[], ancho: number, alto: number, dura: number, giro: number, alfa: number): void {
    if (fotogramas.length > 0) this.animaciones.push({ ...p, fotogramas, ancho, alto, vida: dura, dura, giro, alfa })
  }

  avanzar(dt: number, cargando: boolean): void {
    for (const r of this.rayos) {
      if (r.espera > 0) r.espera -= dt
      else r.vida -= dt
    }
    for (const a of this.animaciones) a.vida -= dt
    this.rayos = this.rayos.filter((r) => r.vida > 0)
    this.animaciones = this.animaciones.filter((a) => a.vida > 0)
    this.sinDestello += dt
    this.destello = Math.max(0, this.destello - dt * 2.4)
    this.sombra += ((cargando ? 0.55 : 0) - this.sombra) * Math.min(1, dt * 7)
  }

  /** Oscurece el cielo mientras se carga: así la luz destaca más. */
  pintarSombra(ctx: CanvasRenderingContext2D, ancho: number, alto: number): void {
    if (this.sombra < 0.01) return
    ctx.fillStyle = `rgb(2 4 14 / ${this.sombra * 100}%)`
    ctx.fillRect(0, 0, ancho, alto)
  }

  pintar(ctx: CanvasRenderingContext2D): void {
    ctx.save()
    ctx.globalCompositeOperation = 'lighter'
    for (const a of this.animaciones) {
      const paso = Math.min(a.fotogramas.length - 1, Math.floor((1 - a.vida / a.dura) * a.fotogramas.length))
      ctx.save()
      ctx.globalAlpha = a.alfa
      ctx.translate(a.x, a.y)
      ctx.rotate(a.giro)
      ctx.drawImage(a.fotogramas[paso], -a.ancho / 2, -a.alto / 2, a.ancho, a.alto)
      ctx.restore()
    }
    for (const r of this.rayos) if (r.espera <= 0) this.pintarRayo(ctx, r)
    ctx.restore()
  }

  private pintarRayo(ctx: CanvasRenderingContext2D, r: Rayo): void {
    const t = r.vida / r.dura
    const largo = Math.hypot(r.hasta.x - r.desde.x, r.hasta.y - r.desde.y)
    const lamina = this.recursos.superrayo[t < 0.22 && r.nivel === 2 ? 3 : r.nivel]
    const grosor = r.grosor * (0.45 + Math.min(1, t * 1.6) * 0.55)
    ctx.save()
    ctx.translate(r.desde.x, r.desde.y)
    ctx.rotate(Math.atan2(r.hasta.y - r.desde.y, r.hasta.x - r.desde.x))
    ctx.globalAlpha = Math.min(1, t * 2)
    if (lamina) {
      // Se coge solo el trozo que hace falta para no estirar el dibujo, y se mueve para que parezca vivo.
      const trozo = Math.min(lamina.width * 0.8, (largo * lamina.height) / (grosor * 2.2))
      const corre = Math.random() * (lamina.width - trozo)
      ctx.save()
      abrirEnPunta(ctx, largo, grosor * 1.1)
      ctx.drawImage(lamina, corre, 0, trozo, lamina.height, 0, -grosor * 1.1, largo, grosor * 2.2)
      ctx.restore()
    } else {
      ctx.fillStyle = this.acento
      ctx.fillRect(0, -grosor * 0.12, largo, grosor * 0.24)
    }
    ctx.fillStyle = '#ffffff'
    ctx.fillRect(0, -grosor * 0.05, largo, grosor * 0.1)
    for (const [x, lado] of [[0, Math.min(90, grosor * 2.1)], [largo, Math.min(130, grosor * 3)]] as const) ctx.drawImage(this.recursos.brillo, x - lado / 2, -lado / 2, lado, lado)
    ctx.restore()
  }

  /** Arcos eléctricos alrededor del piloto. fuerza va de 0 a 1. */
  pintarEnergia(ctx: CanvasRenderingContext2D, centro: Punto, fuerza: number, tiempo: number): void {
    if (fuerza <= 0) return
    const radio = 78 + fuerza * 62
    ctx.save()
    ctx.globalCompositeOperation = 'lighter'
    ctx.globalAlpha = 0.2 + fuerza * 0.5
    ctx.drawImage(this.recursos.brillo, centro.x - radio * 1.7, centro.y - radio * 1.7, radio * 3.4, radio * 3.4)
    ctx.lineJoin = 'round'
    const arcos = 2 + Math.round(fuerza * 6)
    for (let i = 0; i < arcos; i++) {
      const inicio = (i / arcos) * Math.PI * 2 + tiempo * (i % 2 ? 2.6 : -2.1)
      ctx.beginPath()
      for (let k = 0; k <= 11; k++) {
        const angulo = inicio + k * 0.13
        const r = radio * (0.9 + Math.random() * 0.2)
        ctx.lineTo(centro.x + Math.cos(angulo) * r, centro.y + Math.sin(angulo) * r)
      }
      for (const [ancho, color, alfa] of [[7, this.acento, 0.35], [2, '#ffffff', 0.95]] as const) {
        ctx.lineWidth = ancho
        ctx.strokeStyle = color
        ctx.globalAlpha = alfa * (0.5 + fuerza * 0.5)
        ctx.stroke()
      }
    }
    ctx.restore()
  }

  /** Un solo destello que se apaga, nunca un parpadeo. */
  pintarDestello(ctx: CanvasRenderingContext2D, ancho: number, alto: number): void {
    if (this.destello <= 0) return
    ctx.fillStyle = `rgb(235 248 255 / ${this.destello * 100}%)`
    ctx.fillRect(0, 0, ancho, alto)
  }
}
