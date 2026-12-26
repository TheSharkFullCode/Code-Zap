// Dibuja cada cosa de la batalla por separado: estrellas vivas, ciudades, cometas y jefe.
import { PELIGRO } from '../../../data/ajustes'
import type { Batalla, Ciudad, Cometa } from '../../../lib/motor/tipos'
import { CIUDAD } from './ciudades'
import { crearAzar } from '../../../lib/azar'
import type { Punto } from './particulas'
import type { Recursos } from './recursos'

const RADIO_COMETA = 46
/** El jefe baja hacia la ciudad según pierde vida: cuanto más cerca de ganar, más cerca lo tienes. */
export const JEFE = { y: 165, baja: 70, tamano: 300 } as const
const DORADO = '#ffcf3f'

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

/** Grietas de luz que salen del centro, siempre las mismas para cada cometa. */
function pintarGrietas(ctx: CanvasRenderingContext2D, r: number, roto: number, semilla: number): void {
  const azar = crearAzar(semilla + 1)
  ctx.globalAlpha = 0.9
  ctx.strokeStyle = '#fff6d8'
  ctx.lineWidth = 2.2
  ctx.beginPath()
  for (let i = 0; i < Math.ceil(roto * 7); i++) {
    let angulo = azar() * Math.PI * 2
    ctx.moveTo(0, 0)
    for (let paso = 1; paso <= 4; paso++) {
      angulo += (azar() - 0.5) * 0.7
      const lejos = (paso / 4) * r * 0.86 * Math.min(1, roto + 0.35)
      ctx.lineTo(Math.cos(angulo) * lejos, Math.sin(angulo) * lejos)
    }
  }
  ctx.stroke()
}

export interface Vuelo { sitio: Punto; angulo: number; color: string; tiempo: number }

export function pintarCometa(ctx: CanvasRenderingContext2D, { cometas, brillo }: Recursos, cometa: Cometa, vuelo: Vuelo): void {
  const { sitio: { x, y }, angulo, tiempo } = vuelo
  const color = cometa.dorado ? DORADO : vuelo.color
  const aparece = Math.min(1, cometa.y * 14 + 0.25)
  const r = RADIO_COMETA * aparece
  ctx.save()
  ctx.translate(x, y)
  ctx.save()
  ctx.rotate(angulo)
  ctx.globalCompositeOperation = 'lighter'
  for (const [largo, ancho, tinte] of [[190, 0.95, color], [140, 0.66, '#ff9a3c'], [92, 0.4, '#fff1c4']] as const) {
    const vibra = (cometa.rapido ? 1.7 : 1) + Math.sin(tiempo * 31 + cometa.pieza.id * 3 + largo) * 0.1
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
  if (cometa.dorado) {
    ctx.strokeStyle = DORADO
    ctx.lineWidth = 3
    ctx.globalAlpha = 0.6 + Math.sin(tiempo * 8) * 0.35
    ctx.beginPath()
    ctx.arc(0, 0, r * 1.28, 0, Math.PI * 2)
    ctx.stroke()
    ctx.globalAlpha = 1
  }
  ctx.rotate(tiempo * (cometa.pieza.id % 2 ? 0.7 : -0.7))
  const dibujo = cometas[cometa.pieza.id % cometas.length]
  const escala = (r * 2) / Math.max(dibujo.width, dibujo.height)
  const sitioRoca = [(-dibujo.width * escala) / 2, (-dibujo.height * escala) / 2, dibujo.width * escala, dibujo.height * escala] as const
  ctx.drawImage(dibujo, ...sitioRoca)
  const roto = cometa.escrito / cometa.pieza.texto.length
  if (roto > 0) {
    // Cuanto más se ha escrito, más incandescente se pone: está a punto de reventar.
    ctx.globalCompositeOperation = 'lighter'
    ctx.globalAlpha = roto * (0.75 + Math.sin(tiempo * 34) * 0.2)
    ctx.drawImage(dibujo, ...sitioRoca)
    pintarGrietas(ctx, r, roto, cometa.pieza.id)
  }
  ctx.restore()
}

export interface Pose { vida: number; golpe: number; centro: number; tiempo: number; color: string }

export function pintarJefe(ctx: CanvasRenderingContext2D, dibujo: HTMLCanvasElement, brillo: HTMLCanvasElement, pose: Pose): void {
  const { vida, golpe, centro, tiempo, color } = pose
  const x = centro + Math.sin(tiempo * 0.7) * 26 + (Math.random() - 0.5) * golpe * 14
  const y = JEFE.y + (1 - vida) * JEFE.baja + Math.sin(tiempo * 1.1) * 9
  const lado = JEFE.tamano * (1 + golpe * 0.06 + Math.sin(tiempo * 2.2) * 0.015)
  ctx.save()
  ctx.globalCompositeOperation = 'lighter'
  ctx.globalAlpha = 0.35 + (1 - vida) * 0.35
  ctx.drawImage(brillo, x - lado, y - lado, lado * 2, lado * 2)
  ctx.restore()
  const alto = (lado * dibujo.height) / dibujo.width
  ctx.drawImage(dibujo, x - lado / 2, y - alto / 2, lado, alto)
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

/** Bordes rojos cuando un cometa está a punto de caer. */
export function pintarPeligro(ctx: CanvasRenderingContext2D, b: Batalla, tiempo: number, ancho: number, alto: number): void {
  const cerca = Math.max(0, ...b.cometas.map((cometa) => cometa.y))
  if (cerca < PELIGRO.alto) return
  const fuerza = ((cerca - PELIGRO.alto) / (1 - PELIGRO.alto)) * (0.7 + 0.3 * Math.sin(tiempo * 9))
  const rojo = ctx.createRadialGradient(ancho / 2, alto / 2, alto * 0.42, ancho / 2, alto / 2, ancho * 0.62)
  rojo.addColorStop(0, 'rgb(255 40 60 / 0%)')
  rojo.addColorStop(1, `rgb(255 40 60 / ${Math.max(0, fuerza) * 50}%)`)
  ctx.fillStyle = rojo
  ctx.fillRect(0, 0, ancho, alto)
}
