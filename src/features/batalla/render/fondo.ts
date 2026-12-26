// Pinta el cielo de cada mundo: nebulosa, galaxia espiral, estrellas, planeta y montañas.
import type { Paisaje } from '../../../data/paisajes'
import type { Tema } from '../../../types/juego'
import { crearAzar } from '../../../lib/azar'
import { crearLienzo, crearRuido } from './azar'
import type { Rgb } from './rocas'

interface Cielo { noche: Rgb; nube: Rgb; brillo: Rgb; planeta: Rgb; suelo: Rgb; semilla: number }

const CIELOS: Record<Tema, Cielo> = {
  hielo: { noche: [7, 12, 32], nube: [44, 88, 190], brillo: [130, 220, 255], planeta: [120, 170, 220], suelo: [16, 34, 62], semilla: 11 },
  selva: { noche: [4, 16, 22], nube: [20, 120, 110], brillo: [140, 255, 190], planeta: [90, 170, 120], suelo: [8, 38, 36], semilla: 23 },
  dorado: { noche: [18, 10, 20], nube: [160, 78, 36], brillo: [255, 214, 130], planeta: [222, 168, 104], suelo: [52, 30, 26], semilla: 37 },
  tecno: { noche: [12, 7, 34], nube: [106, 46, 190], brillo: [240, 150, 255], planeta: [130, 110, 230], suelo: [28, 18, 62], semilla: 41 },
  volcan: { noche: [18, 5, 10], nube: [176, 34, 30], brillo: [255, 170, 100], planeta: [170, 70, 58], suelo: [46, 12, 16], semilla: 53 },
}
const RESOLUCION = 4

function pintarNebulosa(ctx: CanvasRenderingContext2D, ancho: number, alto: number, cielo: Cielo): void {
  const [chico, pincel] = crearLienzo(ancho / RESOLUCION, alto / RESOLUCION)
  const ruido = crearRuido(cielo.semilla)
  const imagen = pincel.createImageData(chico.width, chico.height)
  for (let j = 0; j < chico.height; j++) {
    for (let i = 0; i < chico.width; i++) {
      const [x, y] = [i / chico.height, j / chico.height]
      const doblez = ruido(x * 2.2, y * 2.2, 4)
      const nube = Math.max(0, ruido(x * 2.6 + doblez * 2.4, y * 2.6 + doblez * 1.7, 5) - 0.42) * 2.3
      const luz = Math.max(0, ruido(x * 4 + 20, y * 4 + doblez * 3, 5) - 0.56) * 2.6
      // Galaxia espiral inclinada, arriba a la derecha.
      const gx = (i / chico.width - 0.76) * 2.6
      const gy = (j / chico.height - 0.26) * 3.4 + gx * 0.35
      const r = Math.hypot(gx, gy)
      const brazos = 0.5 + 0.5 * Math.cos(2 * Math.atan2(gy, gx) - 5.2 * Math.log(r + 0.05))
      const galaxia = Math.exp(-r * 4.2) * (0.35 + brazos) * (0.6 + doblez) + Math.exp(-r * 17) * 1.2
      const p = (j * chico.width + i) * 4
      for (let c = 0; c < 3; c++) {
        imagen.data[p + c] = cielo.noche[c] + cielo.nube[c] * nube + cielo.brillo[c] * (luz * nube * 0.8 + galaxia * 0.75)
      }
      imagen.data[p + 3] = 255
    }
  }
  pincel.putImageData(imagen, 0, 0)
  ctx.imageSmoothingQuality = 'high'
  ctx.drawImage(chico, 0, 0, ancho, alto)
}

function pintarEstrellas(ctx: CanvasRenderingContext2D, ancho: number, alto: number, azar: () => number): void {
  for (let i = 0; i < 420; i++) {
    const r = azar() ** 5 * 1.7 + 0.35
    ctx.globalAlpha = 0.25 + azar() * 0.75
    ctx.fillStyle = azar() < 0.25 ? '#ffe2c0' : '#e6f0ff'
    ctx.beginPath()
    ctx.arc(azar() * ancho, azar() * alto * 0.9, r, 0, Math.PI * 2)
    ctx.fill()
  }
  ctx.globalAlpha = 1
}

function pintarPlaneta(ctx: CanvasRenderingContext2D, ancho: number, cielo: Cielo): void {
  const r = 74
  const [bola, pincel] = crearLienzo(r * 2, r * 2)
  const ruido = crearRuido(cielo.semilla + 7)
  const imagen = pincel.createImageData(bola.width, bola.height)
  for (let j = 0; j < bola.height; j++) {
    for (let i = 0; i < bola.width; i++) {
      const [x, y] = [i / r - 1, j / r - 1]
      const d = x * x + y * y
      if (d >= 1) continue
      const z = Math.sqrt(1 - d)
      const luz = Math.max(0.04, x * -0.62 + y * -0.42 + z * 0.62)
      const franja = 0.6 + ruido(x * 1.4 + 4, y * 5 + ruido(x * 2, y * 2) * 1.5, 4) * 0.8
      const p = (j * bola.width + i) * 4
      for (let c = 0; c < 3; c++) imagen.data[p + c] = cielo.planeta[c] * luz * franja * 1.25 + (1 - z) ** 3 * luz * 190
      imagen.data[p + 3] = Math.min(255, (1 - Math.sqrt(d)) * r * 220)
    }
  }
  pincel.putImageData(imagen, 0, 0)
  ctx.drawImage(bola, ancho * 0.09, 96)
}

function pintarMontanas(ctx: CanvasRenderingContext2D, ancho: number, alto: number, cielo: Cielo): void {
  const ruido = crearRuido(cielo.semilla + 3)
  const capas = [{ y: 190, a: 130, f: 3.2, luz: 1.25 }, { y: 128, a: 92, f: 5.5, luz: 0.8 }, { y: 58, a: 22, f: 2, luz: 0.42 }]
  capas.forEach(({ y, a, f, luz }, n) => {
    const [cr, cg, cb] = cielo.suelo.map((c) => c * luz)
    const color = ctx.createLinearGradient(0, alto - y - a, 0, alto)
    color.addColorStop(0, `rgb(${cr * 1.7} ${cg * 1.7} ${cb * 1.7})`)
    color.addColorStop(1, `rgb(${cr * 0.5} ${cg * 0.5} ${cb * 0.5})`)
    ctx.fillStyle = color
    ctx.beginPath()
    ctx.moveTo(0, alto)
    for (let x = 0; x <= ancho; x += 3) ctx.lineTo(x, alto - y - (ruido((x / alto) * f + n * 11, n * 5, 5) - 0.4) * a * 2)
    ctx.lineTo(ancho, alto)
    ctx.fill()
  })
}

type Luz = Pick<Paisaje, 'espejo' | 'tono'>

/** Imagen a pantalla completa sin deformarla, recortando lo que sobre. Puede ir del revés y con otra luz. */
function cubrir(ctx: CanvasRenderingContext2D, imagen: HTMLImageElement, ancho: number, alto: number, { espejo, tono }: Luz): void {
  const escala = Math.max(ancho / imagen.naturalWidth, alto / imagen.naturalHeight)
  const [w, h] = [imagen.naturalWidth * escala, imagen.naturalHeight * escala]
  ctx.save()
  if (espejo) {
    ctx.translate(ancho, 0)
    ctx.scale(-1, 1)
  }
  if (tono) ctx.filter = `hue-rotate(${tono}deg)`
  ctx.drawImage(imagen, (ancho - w) / 2, (alto - h) / 2, w, h)
  ctx.restore()
}

export function crearFondo(tema: Tema, ancho: number, alto: number, imagen: HTMLImageElement | null, luz: Luz = {}): HTMLCanvasElement {
  const [lienzo, ctx] = crearLienzo(ancho, alto)
  if (imagen) {
    cubrir(ctx, imagen, ancho, alto, luz)
    return lienzo
  }
  const cielo = CIELOS[tema]
  pintarNebulosa(ctx, ancho, alto, cielo)
  pintarEstrellas(ctx, ancho, alto, crearAzar(cielo.semilla))
  pintarPlaneta(ctx, ancho, cielo)
  pintarMontanas(ctx, ancho, alto, cielo)
  return lienzo
}
