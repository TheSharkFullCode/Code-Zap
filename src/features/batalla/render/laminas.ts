// Láminas de efectos sobre fondo negro: se cortan en casillas y se tiñen del color del mundo.
import { crearLienzo } from './azar'

type Dibujo = HTMLCanvasElement | HTMLImageElement
const ancho = (d: Dibujo) => (d instanceof HTMLImageElement ? d.naturalWidth : d.width)
const alto = (d: Dibujo) => (d instanceof HTMLImageElement ? d.naturalHeight : d.height)

/** Casillas de izquierda a derecha y de arriba abajo. */
export function cortarRejilla(lamina: Dibujo, columnas: number, filas: number): HTMLCanvasElement[] {
  const [w, h] = [ancho(lamina) / columnas, alto(lamina) / filas]
  return Array.from({ length: columnas * filas }, (_, i) => {
    const [casilla, ctx] = crearLienzo(w, h)
    ctx.drawImage(lamina, (i % columnas) * w, Math.floor(i / columnas) * h, w, h, 0, 0, casilla.width, casilla.height)
    return casilla
  })
}

/** Multiplica por el color y devuelve algo de blanco, para que el centro siga quemando. */
export function tenir(lamina: Dibujo, color: string): HTMLCanvasElement {
  const [lienzo, ctx] = crearLienzo(ancho(lamina), alto(lamina))
  ctx.drawImage(lamina, 0, 0)
  ctx.globalCompositeOperation = 'multiply'
  ctx.fillStyle = color
  ctx.fillRect(0, 0, lienzo.width, lienzo.height)
  ctx.globalCompositeOperation = 'lighter'
  ctx.globalAlpha = 0.45
  ctx.drawImage(lamina, 0, 0)
  return lienzo
}
