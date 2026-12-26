// Lo que la escena le pide a cualquier piloto, vaya por piezas o por posturas.
import type { Batalla } from '../../../lib/motor/tipos'
import type { Punto } from './particulas'

export interface Piloto {
  /** Apunta, dispara y devuelve de dónde sale el rayo. */
  disparar(pie: Punto, hacia: Punto): Punto
  celebrar(): void
  asustar(): void
  /** Grita al subir el combo; con combo alto, se enfurece. */
  enfurecer(multiplicador: number): void
  cargar(): void
  /** Suelta el superdisparo hacia un lado y devuelve de dónde sale. */
  soltar(pie: Punto, hacia: Punto): Punto
  avanzar(dt: number, b: Batalla): void
  /** Punta del arma si acaba de dejar de disparar y todavía echa humo. */
  humo(pie: Punto): Punto | null
  /** Centro del cuerpo, donde se dibuja la energía. */
  centro(pie: Punto): Punto
  pintar(ctx: CanvasRenderingContext2D, pie: Punto, tiempo: number, b: Batalla): void
}
