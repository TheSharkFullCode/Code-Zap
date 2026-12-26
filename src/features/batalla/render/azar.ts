// Ruido suave para los dibujos y creación de lienzos.
import { crearAzar } from '../../../lib/azar'

const mezclar = (a: number, b: number, t: number) => a + (b - a) * t * t * (3 - 2 * t)

/** Ruido de varias capas entre 0 y 1. */
export function crearRuido(semilla: number): (x: number, y: number, capas?: number) => number {
  const azar = crearAzar(semilla)
  const tabla = Float32Array.from({ length: 4096 }, azar)
  const punto = (x: number, y: number) => tabla[((x & 63) + (y & 63) * 64) & 4095]
  const capa = (x: number, y: number) => {
    const [ix, iy] = [Math.floor(x), Math.floor(y)]
    const [fx, fy] = [x - ix, y - iy]
    return mezclar(mezclar(punto(ix, iy), punto(ix + 1, iy), fx), mezclar(punto(ix, iy + 1), punto(ix + 1, iy + 1), fx), fy)
  }
  return (x, y, capas = 4) => {
    let [suma, peso, total] = [0, 1, 0]
    for (let i = 0; i < capas; i++) {
      suma += capa(x * 2 ** i, y * 2 ** i) * peso
      total += peso
      peso /= 2
    }
    return suma / total
  }
}

export function crearLienzo(ancho: number, alto: number): [HTMLCanvasElement, CanvasRenderingContext2D] {
  const lienzo = document.createElement('canvas')
  lienzo.width = Math.max(1, Math.round(ancho))
  lienzo.height = Math.max(1, Math.round(alto))
  const ctx = lienzo.getContext('2d')
  if (!ctx) throw new Error('El navegador no permite dibujar en canvas')
  return [lienzo, ctx]
}
