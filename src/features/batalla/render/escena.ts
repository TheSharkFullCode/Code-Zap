// Junta todo lo que se ve en la batalla: recibe los sucesos del motor y pinta cada fotograma.
import { PELIGRO } from '../../../data/ajustes'
import type { FichaHeroe } from '../../../data/heroes'
import type { Batalla, Ciudad, Cometa, Suceso } from '../../../lib/motor/tipos'
import type { Tema } from '../../../types/juego'
import { CIUDAD } from './ciudades'
import type { Colores } from './colores'
import { JEFE, pintarCiudad, pintarCometa, pintarJefe, pintarParpadeo } from './cuerpos'
import { pintarEtiquetas } from './etiquetas'
import { crearFondo } from './fondo'
import { Heroe } from './heroe'
import { Particulas, type Punto } from './particulas'
import type { Recursos } from './recursos'

/** Alto lógico de la escena. El ancho depende de la pantalla. */
export const ALTO = 720
const SUELO = 26
const SITIO_CIUDADES = [0.1, 0.285, 0.715, 0.9] as const

export class Escena {
  private ancho = 1280
  private tiempo = 0
  private temblor = 0
  private golpeJefe = 0
  private fondo: HTMLCanvasElement
  private readonly particulas = new Particulas()
  private readonly heroe: Heroe
  private readonly recursos: Recursos
  private readonly tema: Tema
  private readonly colores: Colores
  private readonly quieta = matchMedia('(prefers-reduced-motion: reduce)').matches

  constructor(recursos: Recursos, tema: Tema, colores: Colores, ficha: FichaHeroe) {
    this.recursos = recursos
    this.tema = tema
    this.colores = colores
    this.heroe = new Heroe(recursos.piloto, ficha)
    this.fondo = crearFondo(tema, this.ancho, ALTO, recursos.fondo)
  }

  medir(ancho: number): void {
    if (Math.abs(ancho - this.ancho) < 1) return
    this.ancho = ancho
    this.fondo = crearFondo(this.tema, ancho, ALTO, this.recursos.fondo)
  }

  private get pie(): Punto {
    return { x: this.ancho / 2, y: ALTO - SUELO }
  }

  private ciudad(i: number): Punto {
    return { x: this.ancho * SITIO_CIUDADES[i], y: ALTO - SUELO }
  }

  private origen(cometa: Cometa): Punto {
    if (this.recursos.jefe) return { x: this.ancho / 2, y: JEFE.y + 30 }
    const reparto = ((cometa.pieza.id * 0.618) % 1) * 0.6 + 0.2
    return { x: this.ancho * reparto, y: -40 }
  }

  private sitio = (cometa: Cometa): Punto => {
    const [desde, hasta] = [this.origen(cometa), this.ciudad(cometa.ciudad)]
    return { x: desde.x + (hasta.x - desde.x) * cometa.y, y: desde.y + (hasta.y - CIUDAD.alto * 0.6 - desde.y) * cometa.y }
  }

  manejar(sucesos: readonly Suceso[]): void {
    for (const suceso of sucesos) this.reaccionar(suceso)
  }

  private reaccionar(suceso: Suceso): void {
    const { particulas, colores } = this
    if (suceso.tipo === 'acierto') {
      const punto = this.sitio(suceso.cometa)
      particulas.rayo(this.heroe.disparar(this.pie, punto), punto, colores.acento, suceso.cometa.escrito === suceso.cometa.pieza.texto.length)
      particulas.impacto(punto, colores.acento)
    } else if (suceso.tipo === 'destruido') {
      const punto = this.sitio(suceso.cometa)
      particulas.explosion(punto, colores.tipos[suceso.cometa.pieza.tipo])
      particulas.cartel(punto, suceso.apurado ? `¡Por los pelos! +${suceso.puntos}` : `+${suceso.puntos}`, suceso.apurado ? colores.acento : colores.aviso, suceso.apurado ? 32 : 22)
      this.heroe.celebrar()
      this.temblar(5)
      this.golpeJefe = 1
    } else if (suceso.tipo === 'fallo') {
      this.temblar(3)
    } else if (suceso.tipo === 'escudo' || suceso.tipo === 'ciudad') {
      this.impactar(suceso.cometa, suceso.tipo === 'ciudad')
    } else if (suceso.tipo === 'reparado') {
      const { x, y } = this.ciudad(suceso.ciudad)
      particulas.onda({ x, y: y - 40 }, 190, 0.8, colores.aviso)
      particulas.cartel({ x, y: y - 90 }, '¡Escudo reparado!', colores.aviso, 28)
    } else if (suceso.tipo === 'ruina') {
      particulas.explosion(this.sitio({ ...suceso.cometa, y: 1 }), colores.mal)
      this.temblar(8)
    } else if (suceso.tipo === 'combo') {
      particulas.cartel({ x: this.pie.x, y: ALTO * 0.6 }, `¡COMBO x${suceso.por}!`, colores.acento, 46)
    } else if (suceso.tipo === 'onda') {
      for (const hasta of [500, 800, 1150]) particulas.onda({ x: this.pie.x, y: this.pie.y - 90 }, hasta, 0.9, colores.acento)
      this.temblar(14)
    } else if (suceso.tipo === 'victoria' && this.recursos.jefe) {
      for (const [dx, dy] of [[0, 0], [-70, 30], [75, -20]]) particulas.explosion({ x: this.ancho / 2 + dx, y: JEFE.y + dy }, colores.mal, 2)
      this.temblar(26)
    }
  }

  private impactar(cometa: Cometa, destruida: boolean): void {
    const punto = this.ciudad(cometa.ciudad)
    const centro = { x: punto.x, y: punto.y - CIUDAD.alto * 0.55 }
    this.particulas.explosion(centro, this.colores.mal, destruida ? 2 : 1.1)
    this.particulas.cartel(centro, destruida ? '¡Ciudad destruida!' : '¡Escudo roto!', this.colores.mal, 28)
    this.heroe.asustar()
    this.temblar(destruida ? 24 : 13)
  }

  private temblar(fuerza: number): void {
    if (!this.quieta) this.temblor = Math.max(this.temblor, fuerza)
  }

  avanzar(dt: number): void {
    this.tiempo += dt
    this.temblor = Math.max(0, this.temblor - dt * 42)
    this.golpeJefe = Math.max(0, this.golpeJefe - dt * 4)
    this.particulas.avanzar(dt)
    this.heroe.avanzar(dt)
  }

  pintar(ctx: CanvasRenderingContext2D, b: Batalla): void {
    ctx.save()
    ctx.drawImage(this.fondo, 0, 0, this.ancho, ALTO)
    ctx.translate((Math.random() - 0.5) * this.temblor, (Math.random() - 0.5) * this.temblor)
    const { recursos, tiempo, colores } = this
    pintarParpadeo(ctx, recursos.brillo, tiempo, this.ancho, ALTO)
    if (recursos.jefe && b.fase !== 'victoria') {
      const vida = 1 - b.estados.filter((estado) => estado === 'hecha').length / b.piezas.length
      pintarJefe(ctx, recursos.jefe, recursos.brillo, { vida, golpe: this.golpeJefe, centro: this.ancho / 2, tiempo, color: colores.mal })
    }
    b.ciudades.forEach((ciudad, i) => this.ponerCiudad(ctx, ciudad, i))
    for (const cometa of b.cometas) this.ponerCometa(ctx, cometa)
    this.heroe.pintar(ctx, this.pie, this.tiempo, b.fase, this.colores.acento)
    this.particulas.pintar(ctx, this.recursos.brillo)
    pintarEtiquetas(ctx, b.cometas, (c) => ({ ...this.sitio(c), y: this.sitio(c).y + 58 }), b.objetivo, this.colores, this.ancho)
    ctx.restore()
    this.pintarPeligro(ctx, b)
  }

  private ponerCiudad(ctx: CanvasRenderingContext2D, ciudad: Ciudad, i: number): void {
    const punto = this.ciudad(i)
    pintarCiudad(ctx, this.recursos.ciudades, ciudad, punto, this.tiempo)
    if (!ciudad.viva && Math.random() < 0.12) {
      this.particulas.impacto({ x: punto.x + (Math.random() - 0.5) * 90, y: punto.y - 26 }, this.colores.aviso)
    }
  }

  private ponerCometa(ctx: CanvasRenderingContext2D, cometa: Cometa): void {
    const [desde, hasta] = [this.origen(cometa), this.ciudad(cometa.ciudad)]
    pintarCometa(ctx, this.recursos, cometa, {
      sitio: this.sitio(cometa), angulo: Math.atan2(hasta.y - desde.y, hasta.x - desde.x),
      color: this.colores.tipos[cometa.pieza.tipo], tiempo: this.tiempo,
    })
  }

  private pintarPeligro(ctx: CanvasRenderingContext2D, b: Batalla): void {
    const cerca = Math.max(0, ...b.cometas.map((cometa) => cometa.y))
    if (cerca < PELIGRO.alto) return
    const fuerza = ((cerca - PELIGRO.alto) / (1 - PELIGRO.alto)) * (0.7 + 0.3 * Math.sin(this.tiempo * 9))
    const rojo = ctx.createRadialGradient(this.ancho / 2, ALTO / 2, ALTO * 0.42, this.ancho / 2, ALTO / 2, this.ancho * 0.62)
    rojo.addColorStop(0, 'rgb(255 40 60 / 0%)')
    rojo.addColorStop(1, `rgb(255 40 60 / ${Math.max(0, fuerza) * 50}%)`)
    ctx.fillStyle = rojo
    ctx.fillRect(0, 0, this.ancho, ALTO)
  }
}
