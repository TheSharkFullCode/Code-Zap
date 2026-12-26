// Dibuja las ciudades (intacta, dañada y destruida) cuando no hay imagen.
import { crearAzar } from '../../../lib/azar'
import { crearLienzo } from './azar'

export const CIUDAD = { ancho: 176, alto: 132 } as const
const NITIDEZ = 2

interface Edificio { x: number; ancho: number; alto: number }

function pintarVentanas(ctx: CanvasRenderingContext2D, e: Edificio, base: number, encendidas: number, azar: () => number): void {
  for (let y = base - e.alto + 8; y < base - 6; y += 8) {
    for (let x = e.x + 4; x < e.x + e.ancho - 5; x += 7) {
      const luz = azar() < encendidas
      ctx.fillStyle = luz ? (azar() < 0.6 ? '#ffdf94' : '#9ae6ff') : 'rgb(0 0 0 / 40%)'
      ctx.fillRect(x, y, 3.4, 4.4)
    }
  }
}

function pintarEdificio(ctx: CanvasRenderingContext2D, e: Edificio, estado: number, azar: () => number): void {
  const base = CIUDAD.alto
  const alto = estado === 2 ? e.alto * (0.2 + azar() * 0.3) : e.alto
  const y = base - alto
  const color = ctx.createLinearGradient(e.x, 0, e.x + e.ancho, 0)
  const tonos = estado === 2 ? ['#3a3440', '#1d1a24'] : ['#6d83b4', '#232f55']
  color.addColorStop(0, tonos[0])
  color.addColorStop(1, tonos[1])
  ctx.fillStyle = color
  ctx.beginPath()
  ctx.moveTo(e.x, base)
  ctx.lineTo(e.x, y)
  if (estado === 2) for (let i = 1; i < 5; i++) ctx.lineTo(e.x + (e.ancho * i) / 5, y + azar() * 16 - 8)
  ctx.lineTo(e.x + e.ancho, y + (estado === 2 ? 9 : 0))
  ctx.lineTo(e.x + e.ancho, base)
  ctx.fill()
  if (estado === 2) return
  ctx.fillStyle = 'rgb(200 225 255 / 45%)'
  ctx.fillRect(e.x, y, e.ancho, 1.5)
  if (e.alto > 90) ctx.fillRect(e.x + e.ancho / 2 - 0.7, y - 15, 1.4, 15)
  pintarVentanas(ctx, { ...e, alto }, base, estado === 0 ? 0.72 : 0.28, azar)
}

/** Devuelve las tres vistas: 0 intacta, 1 sin escudo, 2 en ruinas. */
export function dibujarCiudades(): HTMLCanvasElement[] {
  return [0, 1, 2].map((estado) => {
    const [lienzo, ctx] = crearLienzo(CIUDAD.ancho * NITIDEZ, CIUDAD.alto * NITIDEZ)
    ctx.scale(NITIDEZ, NITIDEZ)
    const azar = crearAzar(77)
    const atras = Array.from({ length: 7 }, (_, i) => ({ x: 6 + i * 23, ancho: 24, alto: 40 + azar() * 52 }))
    const delante = [58, 84, 112, 76, 50].map((alto, i) => ({ x: 12 + i * 31, ancho: 27, alto }))
    ctx.globalAlpha = 0.55
    for (const edificio of atras) pintarEdificio(ctx, edificio, estado, azar)
    ctx.globalAlpha = 1
    for (const edificio of delante) pintarEdificio(ctx, edificio, estado, azar)
    return lienzo
  })
}
