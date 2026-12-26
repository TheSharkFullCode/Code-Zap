// Junta todo lo que se ve en la batalla: recibe los sucesos del motor y pinta cada fotograma.
import { MEMORIA, MOTOR } from '../../../data/ajustes'
import type { FichaHeroe } from '../../../data/heroes'
import type { Batalla, Cometa, Suceso } from '../../../lib/motor/tipos'
import { CIUDAD } from './ciudades'
import type { Colores } from './colores'
import { pintarCiudad, pintarCometa, pintarParpadeo, pintarPeligro } from './cuerpos'
import { esMega, notaDe } from '../../../lib/megas'
import { vidaJefe } from '../../../lib/puntos'
import { Jefe, JEFE } from './jefe'
import { pintarLibreto, pintarNota } from './libreto'
import { pintarEtiquetas } from './etiquetas'
import { Destellos } from './destellos'
import { Heroe } from './heroe'
import { Particulas, type Punto } from './particulas'
import type { Piloto } from './piloto'
import type { Recursos } from './recursos'
import { ALTO, rumboCometa, sitioCiudad, sitioCometa, sitioHeroe } from './terreno'
import { Titan } from './titan'
import { Viaje } from './viaje'

/** Desde este combo, el relámpago cae con toda su fuerza. Antes también cae, más flojo. */
const COMBO_RELAMPAGO = 8
/** Chispas por segundo que suelta una ciudad en ruinas. */
const CHISPAS_RUINA = 7
/** Segundos que se lee la explicación de una línea y los que tarda en irse. */
const NOTA = { dura: 5, seVa: 0.5 } as const
/** Segundos entre los relámpagos de fondo, en los niveles de jefe y en supervivencia. */
const TORMENTA = { minimo: 5, extra: 8 } as const

/** viaja: el planeta va cambiando. destellos: con luz y temblor de pantalla. duelo: el villano está siempre delante. */
interface Modos { tormenta: boolean; viaja: boolean; destellos: boolean; duelo: boolean }

export class Escena {
  private ancho = 1280
  private tiempo = 0
  private temblor = 0
  private sacudida: Punto = { x: 0, y: 0 }
  private readonly jefe: Jefe | null
  private readonly duelo: boolean
  private readonly particulas = new Particulas()
  private readonly destellos: Destellos
  private readonly heroe: Piloto
  private readonly tormenta: boolean
  private truenoEn = 3
  /** Cuántas veces se ha destruido cada palabra en esta batalla. */
  private readonly veces = new Map<string, number>()
  /** La explicación de la última línea completada y dónde va. */
  private nota = { texto: '', queda: 0 }
  private sitioNota: Punto = { x: 0, y: 0 }
  private readonly recursos: Recursos
  private readonly viaje: Viaje
  private readonly colores: Colores
  private readonly quieta: boolean

  constructor(recursos: Recursos, colores: Colores, ficha: FichaHeroe, { tormenta, viaja, destellos, duelo }: Modos) {
    this.recursos = recursos
    this.quieta = !destellos
    this.viaje = new Viaje(recursos.vista, viaja, this.ancho)
    this.colores = colores
    this.tormenta = tormenta
    this.duelo = duelo
    this.jefe = recursos.jefe ? new Jefe(recursos.jefe, recursos.brillo, colores, duelo) : null
    this.destellos = new Destellos(recursos, colores.acento, this.quieta)
    this.heroe = recursos.titan && ficha.esqueleto ? new Titan(recursos.titan, ficha.esqueleto, recursos.brillo) : new Heroe(recursos.piloto, ficha, colores.acento)
  }

  medir(ancho: number): void {
    if (Math.abs(ancho - this.ancho) < 1) return
    this.ancho = ancho
    this.viaje.medir(ancho)
  }

  /** Menos pedazos, para ordenadores que van justos. */
  aligerar(): void {
    this.particulas.aligerar()
  }

  private get pie(): Punto {
    return sitioHeroe(this.ancho)
  }

  private ciudad(i: number): Punto {
    return sitioCiudad(i, this.ancho)
  }

  private sitio = (cometa: Cometa): Punto => sitioCometa(cometa, this.ancho, this.duelo)

  manejar(sucesos: readonly Suceso[], combo: number): void {
    for (const suceso of sucesos) this.reaccionar(suceso, combo)
  }

  /** Revienta un cometa con los pedazos de su propia roca. */
  private reventar(cometa: Cometa, fuerza = 1): Punto {
    const punto = this.sitio(cometa)
    const { cometas, pedazos } = this.recursos
    this.destellos.explosion(punto, 235 * fuerza)
    this.particulas.explosion(punto, this.colores.tipos[cometa.pieza.tipo], pedazos[cometa.pieza.id % cometas.length], fuerza)
    return punto
  }

  private lanzarSuper(cometas: readonly Cometa[], puntos: number, gigante?: Cometa): void {
    const sitios = (gigante ? [...cometas, gigante] : cometas).map(this.sitio)
    const medio = sitios.reduce((suma, { x }) => suma + x, 0) / Math.max(1, sitios.length)
    const desde = this.heroe.soltar(this.pie, { x: medio, y: 0 })
    this.destellos.super(desde, sitios)
    for (const cometa of cometas) {
      const punto = this.reventar(cometa, esMega(cometa.pieza) ? 2.4 : 1.35)
      if (esMega(cometa.pieza)) this.caerGigante(punto)
      this.explicar(cometa)
    }
    for (const hasta of [420, 760, 1200]) this.particulas.onda(desde, hasta, 0.95, this.colores.acento)
    for (const x of [0.16, 0.84]) this.destellos.relampago(this.ancho * x, ALTO * 0.82)
    this.particulas.cartel({ x: this.pie.x, y: ALTO * 0.34 }, gigante ? '¡LÍNEA COMPLETADA!' : `¡SUPERDISPARO! +${puntos}`, this.colores.aviso, 52)
    this.jefe?.golpear()
    this.temblar(34)
  }

  private reaccionar(suceso: Suceso, combo: number): void {
    const { particulas, destellos, colores } = this
    if (suceso.tipo === 'acierto') {
      const punto = this.sitio(suceso.cometa)
      destellos.disparo(this.heroe.disparar(this.pie, punto), punto, combo, suceso.cometa.escrito === suceso.cometa.pieza.texto.length)
      particulas.impacto(punto, colores.acento)
    } else if (suceso.tipo === 'destruido') {
      const gigante = esMega(suceso.cometa.pieza)
      const punto = this.reventar(suceso.cometa, gigante ? 2.4 : 1)
      if (gigante) this.caerGigante(punto)
      this.explicar(suceso.cometa)
      particulas.cartel(punto, suceso.apurado ? `¡Por los pelos! +${suceso.puntos}` : `+${suceso.puntos}`, suceso.apurado ? colores.acento : colores.aviso, suceso.apurado ? 32 : 22)
      destellos.relampago(punto.x, punto.y + 60, combo >= COMBO_RELAMPAGO ? 1 : 0.6)
      this.festejar(suceso.cometa.pieza.texto, punto)
      this.temblar(5)
      this.jefe?.golpear()
    } else if (suceso.tipo === 'aparece') {
      this.jefe?.lanzar()
    } else if (suceso.tipo === 'mega') {
      particulas.cartel({ x: this.pie.x, y: ALTO * 0.6 }, suceso.cometa.pieza.gigante?.huecos ? '🧠 ¡COMPLETA LOS HUECOS!' : suceso.cometa.pieza.gigante?.titulo ? '☄️ ¡CONSTRUYE EL CÓDIGO!' : '☄️ ¡ASTEROIDE GIGANTE!', colores.mal, 50)
      this.temblar(20)
    } else if (suceso.tipo === 'grieta') {
      this.explicar(suceso.cometa)
      const punto = this.sitio(suceso.cometa)
      destellos.explosion(punto, 330)
      particulas.explosion(punto, colores.aviso, this.recursos.pedazos[suceso.cometa.pieza.id % this.recursos.cometas.length], 0.9)
      this.jefe?.golpear()
      this.temblar(12)
    } else if (suceso.tipo === 'fallo') {
      this.temblar(3)
    } else if (suceso.tipo === 'escudo' || suceso.tipo === 'ciudad') {
      this.impactar(suceso.cometa, suceso.tipo === 'ciudad')
    } else if (suceso.tipo === 'reparado') {
      const { x, y } = this.ciudad(suceso.ciudad)
      particulas.onda({ x, y: y - 40 }, 190, 0.8, colores.aviso)
      particulas.cartel({ x, y: y - 90 }, '¡Escudo reparado!', colores.aviso, 28)
    } else if (suceso.tipo === 'ruina') {
      this.reventar({ ...suceso.cometa, y: 1 })
      this.temblar(8)
    } else if (suceso.tipo === 'combo') {
      particulas.cartel({ x: this.pie.x, y: ALTO * 0.55 }, `¡COMBO x${suceso.por}!`, colores.acento, 46)
      this.heroe.enfurecer()
      for (const lado of [-1, 1]) destellos.relampago(this.pie.x + lado * 150, ALTO * 0.9)
      this.temblar(9)
    } else if (suceso.tipo === 'cadena') {
      const punto = this.reventar(suceso.hasta, 1.15)
      destellos.cadena(this.sitio(suceso.desde), punto)
      particulas.cartel(punto, `¡RAYO EN CADENA! +${suceso.puntos}`, colores.acento, 32)
      this.jefe?.golpear()
      this.temblar(14)
    } else if (suceso.tipo === 'carga') {
      this.heroe.cargar()
    } else if (suceso.tipo === 'super') {
      this.lanzarSuper(suceso.cometas, suceso.puntos, suceso.gigante)
    } else if (suceso.tipo === 'victoria' && this.duelo) {
      for (const [dx, dy] of [[0, 0], [-70, 30], [75, -20]]) {
        const punto = { x: this.ancho / 2 + dx, y: JEFE.y + JEFE.baja + dy }
        destellos.explosion(punto, 520)
        particulas.explosion(punto, colores.mal, this.recursos.pedazos[0], 1.8)
      }
      this.temblar(26)
    }
  }

  private explicar({ pieza, escrito }: Cometa): void {
    const texto = notaDe(pieza, escrito)
    if (texto) this.nota = { texto, queda: NOTA.dura }
  }

  private caerGigante({ x, y }: Punto): void {
    this.particulas.cartel({ x, y: y - 60 }, '¡ASTEROIDE DESTRUIDO!', this.colores.acento, 46)
    for (const hasta of [320, 620]) this.particulas.onda({ x, y }, hasta, 0.8, this.colores.aviso)
    this.jefe?.rugir()
    this.temblar(28)
  }

  /** Si la palabra ya la habías destruido antes, Titán lo celebra enfurecido. */
  private festejar(texto: string, punto: Punto): void {
    const veces = (this.veces.get(texto.toLowerCase()) ?? 0) + 1
    this.veces.set(texto.toLowerCase(), veces)
    if (veces === 1) return this.heroe.celebrar()
    this.heroe.enfurecer()
    this.particulas.cartel({ x: punto.x, y: punto.y - 44 }, `¡OTRA VEZ! x${veces}`, this.colores.mal, 34)
  }

  private impactar(cometa: Cometa, destruida: boolean): void {
    const punto = this.ciudad(cometa.ciudad)
    const centro = { x: punto.x, y: punto.y - CIUDAD.alto * 0.55 }
    this.destellos.explosion(centro, destruida ? 460 : 280)
    this.particulas.explosion(centro, this.colores.mal, this.recursos.pedazos[cometa.pieza.id % this.recursos.cometas.length], destruida ? 1.7 : 1.1)
    this.particulas.cartel(centro, destruida ? '¡Ciudad destruida!' : '¡Escudo roto!', this.colores.mal, 28)
    this.heroe.asustar()
    this.temblar(destruida ? 24 : 13)
  }

  private temblar(fuerza: number): void {
    if (!this.quieta) this.temblor = Math.max(this.temblor, fuerza)
  }

  avanzar(dt: number, b: Batalla): void {
    this.tiempo += dt
    this.temblor = Math.max(0, this.temblor - dt * 42)
    this.sacudida = { x: (Math.random() - 0.5) * this.temblor, y: (Math.random() - 0.5) * this.temblor }
    b.ciudades.forEach((ciudad, i) => { if (!ciudad.viva && Math.random() < dt * CHISPAS_RUINA) this.chispear(i) })
    const gigante = b.cometas.find((cometa) => esMega(cometa.pieza))
    if (this.jefe?.avanzar(dt, vidaJefe(b), gigante?.y ?? null)) {
      this.particulas.cartel({ x: this.pie.x, y: ALTO * 0.56 }, '😡 ¡EL VILLANO SE ENFURECE!', this.colores.mal, 42)
      this.temblar(18)
    }
    this.nota.queda = Math.max(0, this.nota.queda - dt)
    this.particulas.avanzar(dt)
    this.destellos.avanzar(dt, b.carga > 0)
    this.heroe.avanzar(dt, b)
    const humo = this.heroe.humo(this.pie)
    if (humo && Math.random() < dt * 26) this.particulas.humo(humo)
    this.tronar(dt, b)
    const llega = this.viaje.avanzar(dt, b.fase === 'jugando')
    if (llega) this.particulas.cartel({ x: this.pie.x, y: ALTO * 0.3 }, `🪐 ${llega.nombre}`, this.colores.aviso, 44)
  }

  private tronar(dt: number, b: Batalla): void {
    if (!this.tormenta || b.fase !== 'jugando') return
    this.truenoEn -= dt
    if (this.truenoEn > 0) return
    this.truenoEn = TORMENTA.minimo + Math.random() * TORMENTA.extra
    this.destellos.relampago(this.ancho * (0.08 + Math.random() * 0.84), ALTO * 0.78, 0.5)
  }

  pintar(ctx: CanvasRenderingContext2D, b: Batalla): void {
    ctx.save()
    this.viaje.pintar(ctx)
    ctx.translate(this.sacudida.x, this.sacudida.y)
    const { recursos, tiempo, destellos } = this
    pintarParpadeo(ctx, recursos.brillo, tiempo, this.ancho, ALTO)
    destellos.pintarSombra(ctx, this.ancho, ALTO)
    if (b.fase !== 'victoria') this.jefe?.pintar(ctx, this.ancho / 2, tiempo)
    b.ciudades.forEach((ciudad, i) => pintarCiudad(ctx, this.viaje.ciudades, ciudad, this.ciudad(i), tiempo))
    for (const cometa of b.cometas) this.ponerCometa(ctx, cometa)
    const lista = b.energia >= MOTOR.energiaMax ? 0.18 : 0
    destellos.pintarEnergia(ctx, this.heroe.centro(this.pie), b.carga > 0 ? 1 - b.carga / MOTOR.cargaSuper : lista, tiempo)
    this.heroe.pintar(ctx, this.pie, tiempo, b)
    this.particulas.pintar(ctx)
    destellos.pintar(ctx)
    this.particulas.pintarCarteles(ctx)
    const gigante = b.cometas.find((cometa) => esMega(cometa.pieza))
    if (gigante) this.sitioNota = pintarLibreto(ctx, gigante, this.sitio(gigante), this.colores, { ancho: this.ancho, alto: ALTO }, { sinMayusculas: b.sinMayusculas, pista: b.olvidos >= MEMORIA.pistaTras })
    else pintarEtiquetas(ctx, b.cometas, (c) => ({ ...this.sitio(c), y: this.sitio(c).y + 58 }), b.objetivo, this.colores, this.ancho, b.sinMayusculas)
    if (this.nota.queda > 0) pintarNota(ctx, this.nota.texto, this.sitioNota, Math.min(1, this.nota.queda / NOTA.seVa), this.colores, this.ancho)
    ctx.restore()
    destellos.pintarDestello(ctx, this.ancho, ALTO)
    pintarPeligro(ctx, b, this.tiempo, this.ancho, ALTO)
  }

  private chispear(i: number): void {
    const { x, y } = this.ciudad(i)
    this.particulas.impacto({ x: x + (Math.random() - 0.5) * 90, y: y - 26 }, this.colores.aviso)
  }

  private ponerCometa(ctx: CanvasRenderingContext2D, cometa: Cometa): void {
    pintarCometa(ctx, this.recursos, cometa, {
      sitio: this.sitio(cometa), angulo: rumboCometa(cometa, this.ancho, this.duelo),
      color: this.colores.tipos[cometa.pieza.tipo], tiempo: this.tiempo,
    })
  }
}
