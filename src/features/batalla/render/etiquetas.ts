// Los carteles con el código de cada cometa. Si dos chocan, uno se aparta.
import type { Cometa } from '../../../lib/motor/tipos'
import type { Colores } from './colores'
import type { Punto } from './particulas'

const LETRA = 25
const MARGEN = 11
const ALTO = 40
const SEPARACION = 6
const INTENTOS = 12

interface Hueco { x: number; y: number; ancho: number }

const chocan = (a: Hueco, b: Hueco) =>
  Math.abs(a.x - b.x) < (a.ancho + b.ancho) / 2 + SEPARACION && Math.abs(a.y - b.y) < ALTO + SEPARACION

function pintarUno(ctx: CanvasRenderingContext2D, cometa: Cometa, hueco: Hueco, elegido: boolean, colores: Colores, sinMayusculas: boolean): void {
  const { tipo } = cometa.pieza
  // Si da igual la mayúscula, se enseña en minúscula: lo que se ve es lo que se pulsa.
  const texto = sinMayusculas ? cometa.pieza.texto.toLowerCase() : cometa.pieza.texto
  const color = colores.tipos[tipo]
  const [x, y] = [hueco.x - hueco.ancho / 2, hueco.y - ALTO / 2]
  ctx.beginPath()
  ctx.roundRect(x, y, hueco.ancho, ALTO, 10)
  ctx.fillStyle = 'rgb(5 9 24 / 88%)'
  ctx.fill()
  ctx.lineWidth = elegido ? 3 : 1.5
  ctx.strokeStyle = elegido ? colores.acento : color
  ctx.stroke()
  const paso = (hueco.ancho - MARGEN * 2) / texto.length
  for (let i = 0; i < texto.length; i++) {
    const letraX = x + MARGEN + i * paso
    if (i === cometa.escrito && elegido) {
      ctx.fillStyle = colores.acento
      ctx.fillRect(letraX - 1, y + 5, paso + 2, ALTO - 10)
    }
    ctx.globalAlpha = i < cometa.escrito ? 0.28 : 1
    ctx.fillStyle = i === cometa.escrito && elegido ? colores.oscuro : color
    ctx.fillText(texto[i] === ' ' ? '␣' : texto[i], letraX, hueco.y + 1)
    ctx.globalAlpha = 1
  }
}

export function pintarEtiquetas(
  ctx: CanvasRenderingContext2D, cometas: readonly Cometa[], sitio: (c: Cometa) => Punto, objetivo: number | null, colores: Colores, ancho: number, sinMayusculas: boolean,
): void {
  ctx.save()
  ctx.font = `700 ${LETRA}px 'JetBrains Mono', monospace`
  ctx.textBaseline = 'middle'
  const ocupados: Hueco[] = []
  // Primero los que están más cerca de caer: son los que no se deben mover.
  const orden = [...cometas].sort((a, b) => b.y - a.y)
  const huecos = orden.map((cometa) => {
    const punto = sitio(cometa)
    const largo = ctx.measureText(cometa.pieza.texto).width + MARGEN * 2
    const hueco = { x: Math.min(ancho - largo / 2 - 6, Math.max(largo / 2 + 6, punto.x)), y: Math.max(ALTO, punto.y), ancho: largo }
    // Se aparta hacia arriba mientras quepa; si no, hacia abajo.
    const paso = hueco.y > ALTO * 3 ? -ALTO / 2 : ALTO / 2
    for (let i = 0; i < INTENTOS && ocupados.some((otro) => chocan(hueco, otro)); i++) hueco.y += hueco.y + paso < ALTO ? 0 : paso
    ocupados.push(hueco)
    return { cometa, hueco }
  })
  for (const { cometa, hueco } of huecos.reverse()) pintarUno(ctx, cometa, hueco, cometa.pieza.id === objetivo, colores, sinMayusculas)
  ctx.restore()
}
