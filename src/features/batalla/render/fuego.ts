// Llama de la mochila propulsora. fuerza: 0,4 en reposo y 2 volando.
import type { Punto } from './particulas'

export function pintarFuego(ctx: CanvasRenderingContext2D, brillo: HTMLCanvasElement, { x, y }: Punto, fuerza: number, tiempo: number, aumento = 1): void {
  const largo = 30 * fuerza * aumento * (0.85 + Math.sin(tiempo * 41) * 0.12 + Math.random() * 0.12)
  const ancho = 9 * aumento * (0.8 + fuerza * 0.25)
  ctx.save()
  ctx.globalCompositeOperation = 'lighter'
  for (const [parte, color] of [[1, 'rgb(40 140 255 / 55%)'], [0.72, 'rgb(90 225 255 / 75%)'], [0.4, '#ffffff']] as const) {
    ctx.fillStyle = color
    ctx.beginPath()
    ctx.moveTo(x - ancho * parte, y)
    ctx.quadraticCurveTo(x - ancho * parte * 0.7, y + largo * parte * 0.6, x - 3 * aumento, y + largo * parte)
    ctx.quadraticCurveTo(x + ancho * parte * 0.7, y + largo * parte * 0.6, x + ancho * parte, y)
    ctx.fill()
  }
  const luz = ancho * 5
  ctx.globalAlpha = 0.25 * Math.min(1.6, fuerza)
  ctx.drawImage(brillo, x - luz / 2, y - luz / 4, luz, luz)
  ctx.restore()
}
