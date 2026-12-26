// Dibuja meteoritos con relieve, cráteres y grietas brillantes, píxel a píxel.
import { crearAzar } from '../../../lib/azar'
import { crearLienzo, crearRuido } from './azar'

export type Rgb = readonly [number, number, number]
export interface Roca { base: Rgb; grieta: Rgb }

export const ROCAS: readonly Roca[] = [
  { base: [118, 104, 100], grieta: [255, 128, 40] },
  { base: [104, 140, 176], grieta: [120, 225, 255] },
  { base: [84, 96, 104], grieta: [90, 255, 150] },
  { base: [70, 62, 78], grieta: [255, 205, 80] },
]
export const ROCA_JEFE: Roca = { base: [66, 48, 52], grieta: [255, 84, 26] }

/** Cuánto se difumina el contorno: poco, para que la roca se vea sólida. */
const SUAVIZADO = 85

interface Crater { x: number; y: number; r: number }

function alturaCrateres(x: number, y: number, crateres: Crater[]): number {
  let altura = 0
  for (const c of crateres) {
    const d = Math.hypot(x - c.x, y - c.y) / c.r
    if (d < 1) altura -= (1 - d * d) ** 2 * c.r * 0.7
    // Borde levantado y suave alrededor del hueco.
    altura += Math.exp(-(((d - 1.02) / 0.17) ** 2)) * c.r * 0.2
  }
  return altura
}

export function dibujarRoca({ base, grieta }: Roca, tamano: number, semilla: number): HTMLCanvasElement {
  const [lienzo, ctx] = crearLienzo(tamano, tamano)
  const ruido = crearRuido(semilla)
  const azar = crearAzar(semilla)
  const crateres = Array.from({ length: 9 }, () => ({ x: azar() * 1.6 - 0.8, y: azar() * 1.6 - 0.8, r: 0.1 + azar() * 0.2 }))
  const altura = (x: number, y: number) => ruido(x * 3 + 9, y * 3 + 9, 5) * 0.34 + alturaCrateres(x, y, crateres)
  const imagen = ctx.createImageData(tamano, tamano)
  const e = 2 / tamano

  for (let j = 0; j < tamano; j++) {
    for (let i = 0; i < tamano; i++) {
      const [x, y] = [(i / tamano) * 2 - 1, (j / tamano) * 2 - 1]
      const angulo = Math.atan2(y, x)
      const borde = 0.58 + ruido(Math.cos(angulo) * 1.5 + 5, Math.sin(angulo) * 1.5 + 5, 4) * 0.5
      const d = Math.hypot(x, y) / borde
      if (d >= 1) continue
      const h = altura(x, y)
      const nx = x / borde - ((altura(x + e, y) - h) / e) * 0.5
      const ny = y / borde - ((altura(x, y + e) - h) / e) * 0.5
      const nz = Math.sqrt(Math.max(0.02, 1 - d * d))
      const largo = Math.hypot(nx, ny, nz)
      const luz = Math.max(0, (nx * -0.55 + ny * -0.6 + nz * 0.58) / largo)
      const tono = (0.16 + luz * 1.45) * (0.75 + ruido(x * 9 + 30, y * 9 + 30, 3) * 0.5)
      const linea = Math.abs(ruido(x * 2.3 + 60, y * 2.3 + 60, 4) - 0.5)
      const brillo = Math.max(0, 1 - linea / 0.022) + Math.max(0, 1 - linea / 0.075) * 0.3
      const p = (j * tamano + i) * 4
      for (let c = 0; c < 3; c++) imagen.data[p + c] = Math.min(255, base[c] * tono + grieta[c] * brillo)
      imagen.data[p + 3] = Math.min(255, (1 - d) * tamano * SUAVIZADO)
    }
  }
  ctx.putImageData(imagen, 0, 0)
  return lienzo
}
