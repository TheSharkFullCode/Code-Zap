// Dibuja cada cosa de la batalla por separado: estrellas vivas, ciudades, cometas y jefe.
import type { Ciudad, Cometa } from '../../../lib/motor/tipos'
import { CIUDAD } from './ciudades'
import type { Punto } from './particulas'
import type { Recursos } from './recursos'

const RADIO_COMETA = 46
export const JEFE = { y: 118, tamano: 250 } as const

export function pintarParpadeo(ctx: CanvasRenderingContext2D, brillo: HTMLCanvasElement, tiempo: number, ancho: number, alto: number): void {
  ctx.save()
  ctx.globalCompositeOperation = 'lighter'
  for (let i = 0; i < 26; i++) {
    const luz = 0.5 + 0.5 * Math.sin(tiempo * (0.8 + (i % 5) * 0.4) + i * 2.1)
    ctx.globalAlpha = luz * 0.6
    const lado = 6 + (i % 4) * 3
    ctx.drawImage(brillo, ((i * 0.618) % 1) * ancho, ((i * 0.377) % 1) * alto * 0.62, lado, lado)
  }
  ctx.restore()
}

export function pintarCiudad(ctx: CanvasRenderingContext2D, dibujos: HTMLCanvasElement[], { viva, escudo }: Ciudad, { x, y }: Punto, tiempo: number): void {
  const dibujo = dibujos[viva ? (escudo ? 0 : 1) : 2]
  const alto = (CIUDAD.ancho * dibujo.height) / dibujo.width
  ctx.drawImage(dibujo, x - CIUDAD.ancho / 2, y - alto, CIUDAD.ancho, alto)
  if (!viva || !escudo) return
  const luz = 0.5 + 0.12 * Math.sin(tiempo * 3 + x)
  const burbuja = ctx.createRadialGradient(x, y - 20, 70, x, y - 20, 122)
  burbuja.addColorStop(0, 'rgb(120 220 255 / 0%)')
  burbuja.addColorStop(1, `rgb(120 220 255 / ${luz * 45}%)`)
  ctx.fillStyle = burbuja
  ctx.strokeStyle = `rgb(170 235 255 / ${luz * 100}%)`
  ctx.lineWidth = 2
  ctx.beginPath()
  ctx.ellipse(x, y, 112, 142, 0, Math.PI, 0)
  ctx.fill()
  ctx.stroke()
}

export interface Vuelo { sitio: Punto; angulo: number; color: string; tiempo: number }

export function pintarCometa(ctx: CanvasRenderingContext2D, { cometas, brillo }: Recursos, cometa: Cometa, vuelo: Vuelo): void {
  const { sitio: { x, y }, angulo, color, tiempo } = vuelo
  const aparece = Math.min(1, cometa.y * 14 + 0.25)
  const r = RADIO_COMETA * aparece
  ctx.save()
  ctx.translate(x, y)
  ctx.save()
  ctx.rotate(angulo)
  ctx.globalCompositeOperation = 'lighter'
  for (const [largo, ancho, tinte] of [[190, 0.95, color], [140, 0.66, '#ff9a3c'], [92, 0.4, '#fff1c4']] as const) {
    const vibra = 1 + Math.sin(tiempo * 31 + cometa.pieza.id * 3 + largo) * 0.1
    const cola = ctx.createLinearGradient(0, 0, -largo * vibra, 0)
    cola.addColorStop(0, tinte)
    cola.addColorStop(1, 'rgb(0 0 0 / 0%)')
    ctx.globalAlpha = 0.34
    ctx.fillStyle = cola
    ctx.beginPath()
    ctx.arc(0, 0, r * ancho * 1.15, -Math.PI / 2, Math.PI / 2)
    ctx.quadraticCurveTo(-largo * 0.45, r * ancho * 0.8, -largo * vibra, 0)
    ctx.quadraticCurveTo(-largo * 0.45, -r * ancho * 0.8, 0, -r * ancho * 1.15)
    ctx.fill()
  }
  ctx.globalAlpha = 0.45
  ctx.drawImage(brillo, -r * 1.9, -r * 1.9, r * 3.8, r * 3.8)
  ctx.restore()
  ctx.rotate(tiempo * (cometa.pieza.id % 2 ? 0.7 : -0.7))
  const dibujo = cometas[cometa.pieza.id % cometas.length]
  const escala = (r * 2) / Math.max(dibujo.width, dibujo.height)
  ctx.drawImage(dibujo, (-dibujo.width * escala) / 2, (-dibujo.height * escala) / 2, dibujo.width * escala, dibujo.height * escala)
  ctx.restore()
}

export interface Pose { vida: number; golpe: number; centro: number; tiempo: number; color: string }

export function pintarJefe(ctx: CanvasRenderingContext2D, dibujo: HTMLCanvasElement, brillo: HTMLCanvasElement, pose: Pose): void {
  const { vida, golpe, centro, tiempo, color } = pose
  const x = centro + Math.sin(tiempo * 0.7) * 26 + (Math.random() - 0.5) * golpe * 14
  const y = JEFE.y + Math.sin(tiempo * 1.1) * 8
  const lado = JEFE.tamano * (1 + golpe * 0.05)
  ctx.save()
  ctx.globalCompositeOperation = 'lighter'
  ctx.globalAlpha = 0.35 + (1 - vida) * 0.35
  ctx.drawImage(brillo, x - lado, y - lado, lado * 2, lado * 2)
  ctx.restore()
  ctx.drawImage(dibujo, x - lado / 2, y - lado / 2, lado, (lado * dibujo.height) / dibujo.width)
  const ancho = 300
  ctx.fillStyle = 'rgb(5 9 24 / 80%)'
  ctx.beginPath()
  ctx.roundRect(centro - ancho / 2, 10, ancho, 14, 7)
  ctx.fill()
  ctx.fillStyle = color
  ctx.beginPath()
  ctx.roundRect(centro - ancho / 2 + 2, 12, Math.max(0, (ancho - 4) * vida), 10, 5)
  ctx.fill()
}
