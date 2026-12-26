// El planeta que se ve detrás y su ciudad. Si los mundos van al azar, viaja a otro cada cierto tiempo.
import { VIAJE } from '../../../data/ajustes'
import { otroPaisaje, type Paisaje } from '../../../data/paisajes'
import { crearFondo } from './fondo'
import { cargarVista, type Vista } from './recursos'
import { ALTO } from './terreno'

interface Planeta { vista: Vista; lienzo: HTMLCanvasElement }

export class Viaje {
  private actual: Planeta
  private siguiente: Planeta | null = null
  private falta: number = VIAJE.cada
  /** 0 = se ve el actual, 1 = ya se ha llegado al siguiente. */
  private mezcla = 0
  private cargando = false
  private ancho: number
  private readonly viaja: boolean

  constructor(vista: Vista, viaja: boolean, ancho: number) {
    this.ancho = ancho
    this.viaja = viaja
    this.actual = this.montar(vista)
  }

  private montar(vista: Vista): Planeta {
    return { vista, lienzo: crearFondo(vista.paisaje.tema, this.ancho, ALTO, vista.imagen, vista.paisaje) }
  }

  get ciudades(): HTMLCanvasElement[] {
    return (this.mezcla > 0.5 && this.siguiente ? this.siguiente : this.actual).vista.ciudades
  }

  medir(ancho: number): void {
    this.ancho = ancho
    this.actual = this.montar(this.actual.vista)
    if (this.siguiente) this.siguiente = this.montar(this.siguiente.vista)
  }

  /** Devuelve el planeta en el momento en que se empieza a ver. Un cambio empezado se termina aunque acabe la batalla. */
  avanzar(dt: number, jugando: boolean): Paisaje | null {
    if (!this.viaja) return null
    if (this.siguiente) {
      const antes = this.mezcla
      this.mezcla += dt / VIAJE.dura
      const llega = antes === 0 ? this.siguiente.vista.paisaje : null
      if (this.mezcla >= 1) {
        this.actual = this.siguiente
        this.siguiente = null
        this.mezcla = 0
        this.falta = VIAJE.cada
      }
      return llega
    }
    if (!jugando) return null
    this.falta -= dt
    if (this.falta <= 0 && !this.cargando) {
      this.cargando = true
      void cargarVista(otroPaisaje(this.actual.vista.paisaje.id)).then((vista) => {
        this.siguiente = this.montar(vista)
        this.cargando = false
      })
    }
    return null
  }

  pintar(ctx: CanvasRenderingContext2D): void {
    ctx.drawImage(this.actual.lienzo, 0, 0, this.ancho, ALTO)
    if (!this.siguiente) return
    ctx.save()
    ctx.globalAlpha = Math.min(1, this.mezcla)
    ctx.drawImage(this.siguiente.lienzo, 0, 0, this.ancho, ALTO)
    ctx.restore()
  }
}
