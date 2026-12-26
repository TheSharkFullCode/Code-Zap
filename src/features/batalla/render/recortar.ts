// Separa cada dibujo de una hoja. Si trae fondo liso en vez de transparente, también lo quita.
import { crearLienzo } from './azar'

export interface Caja { x: number; y: number; ancho: number; alto: number }

const LADO_MAXIMO = 1700
const TOLERANCIA = 69
/** El borde del dibujo viene mezclado con el fondo: se repasa con más margen. */
const TOLERANCIA_BORDE = 330
const PASADAS_BORDE = 2
const ALFA_CONTORNO = 120
const AREA_MINIMA = 0.12

const distancia = (datos: Uint8ClampedArray, p: number, fondo: readonly number[]): number =>
  Math.abs(datos[p] - fondo[0]) + Math.abs(datos[p + 1] - fondo[1]) + Math.abs(datos[p + 2] - fondo[2])

/** Quita el halo del color de fondo que queda pegado al contorno. */
function limpiarBorde(datos: Uint8ClampedArray, ancho: number, fondo: readonly number[]): void {
  for (let pasada = 0; pasada < PASADAS_BORDE; pasada++) {
    const quitar: number[] = []
    for (let i = ancho; i < datos.length / 4 - ancho; i++) {
      if (datos[i * 4 + 3] === 0 || distancia(datos, i * 4, fondo) >= TOLERANCIA_BORDE) continue
      if ([i - 1, i + 1, i - ancho, i + ancho].some((v) => datos[v * 4 + 3] === 0)) quitar.push(i)
    }
    for (const i of quitar) datos[i * 4 + 3] = 0
  }
  // Un contorno medio transparente evita los dientes de sierra.
  for (let i = ancho; i < datos.length / 4 - ancho; i++) {
    if (datos[i * 4 + 3] === 255 && [i - 1, i + 1, i - ancho, i + ancho].some((v) => datos[v * 4 + 3] === 0)) datos[i * 4 + 3] = ALFA_CONTORNO
  }
}

/** Borra el fondo empezando por los bordes: así no se come una barriga blanca en un fondo blanco. */
export function quitarFondo(datos: Uint8ClampedArray, ancho: number, alto: number): void {
  if (datos[3] === 0) return
  const fondo = [datos[0], datos[1], datos[2]]
  const visto = new Uint8Array(ancho * alto)
  const pila: number[] = []
  const probar = (i: number) => {
    if (visto[i] || distancia(datos, i * 4, fondo) >= TOLERANCIA) return
    visto[i] = 1
    pila.push(i)
  }
  for (let x = 0; x < ancho; x++) { probar(x); probar((alto - 1) * ancho + x) }
  for (let y = 0; y < alto; y++) { probar(y * ancho); probar(y * ancho + ancho - 1) }
  while (pila.length > 0) {
    const i = pila.pop() as number
    datos[i * 4 + 3] = 0
    const x = i % ancho
    if (x > 0) probar(i - 1)
    if (x < ancho - 1) probar(i + 1)
    if (i >= ancho) probar(i - ancho)
    if (i < ancho * (alto - 1)) probar(i + ancho)
  }
  limpiarBorde(datos, ancho, fondo)
}

/** Encuentra los dibujos sueltos, de izquierda a derecha, y descarta motas y marcas de agua. */
export function buscarDibujos(datos: Uint8ClampedArray, ancho: number, alto: number): Caja[] {
  const visto = new Uint8Array(ancho * alto)
  const grupos: (Caja & { area: number })[] = []
  for (let inicio = 0; inicio < visto.length; inicio++) {
    if (visto[inicio] || datos[inicio * 4 + 3] === 0) continue
    let [x0, x1, y0, y1, area] = [ancho, 0, alto, 0, 0]
    const pila = [inicio]
    visto[inicio] = 1
    while (pila.length > 0) {
      const i = pila.pop() as number
      const [x, y] = [i % ancho, Math.floor(i / ancho)]
      area++
      x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y)
      for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
        const [nx, ny] = [x + dx, y + dy]
        const n = ny * ancho + nx
        if (nx < 0 || ny < 0 || nx >= ancho || ny >= alto || visto[n] || datos[n * 4 + 3] === 0) continue
        visto[n] = 1
        pila.push(n)
      }
    }
    grupos.push({ x: x0, y: y0, ancho: x1 - x0 + 1, alto: y1 - y0 + 1, area })
  }
  const mayor = Math.max(0, ...grupos.map((g) => g.area))
  return grupos.filter((g) => g.area >= mayor * AREA_MINIMA).sort((a, b) => a.x - b.x)
    .map((g) => ({ x: g.x, y: g.y, ancho: g.ancho, alto: g.alto }))
}

export function recortarHoja(imagen: HTMLImageElement): HTMLCanvasElement[] {
  const escala = Math.min(1, LADO_MAXIMO / Math.max(imagen.naturalWidth, imagen.naturalHeight))
  const [hoja, ctx] = crearLienzo(imagen.naturalWidth * escala, imagen.naturalHeight * escala)
  ctx.drawImage(imagen, 0, 0, hoja.width, hoja.height)
  const pixeles = ctx.getImageData(0, 0, hoja.width, hoja.height)
  quitarFondo(pixeles.data, hoja.width, hoja.height)
  ctx.putImageData(pixeles, 0, 0)
  return buscarDibujos(pixeles.data, hoja.width, hoja.height).map((caja) => {
    const [dibujo, destino] = crearLienzo(caja.ancho, caja.alto)
    destino.drawImage(hoja, caja.x, caja.y, caja.ancho, caja.alto, 0, 0, caja.ancho, caja.alto)
    return dibujo
  })
}
