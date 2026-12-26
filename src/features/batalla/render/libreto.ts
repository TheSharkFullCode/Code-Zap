// El código que llevan encima los asteroides gigantes, en varias líneas y con sus colores.
import { colorear } from '../../../lib/colorear'
import type { Cometa } from '../../../lib/motor/tipos'
import type { Colores } from './colores'
import type { Punto } from './particulas'

const LETRA = 23
const RENGLON = 33
const MARGEN = 18
/** Las palabras sueltas se juntan en filas de hasta tantas letras. */
const FILA = 20
const SOLO_PALABRA = /^[A-Za-z]+$/

interface Fila { sangria: number; trozos: { texto: string; inicio: number }[] }

/** Coloca cada renglón en su fila. inicio es la posición de su primera letra dentro del texto entero. */
export function hacerFilas(renglones: readonly string[]): Fila[] {
  const sueltas = renglones.every((renglon) => SOLO_PALABRA.test(renglon))
  const filas: Fila[] = []
  let inicio = 0
  renglones.forEach((texto, i) => {
    const ultima = filas.at(-1)
    const largo = ultima?.trozos.reduce((suma, trozo) => suma + trozo.texto.length + 1, 0) ?? 0
    if (sueltas && ultima && largo + texto.length <= FILA) ultima.trozos.push({ texto, inicio })
    else filas.push({ sangria: !sueltas && i > 0 && !/^[})]|^<\//.test(texto) ? 2 : 0, trozos: [{ texto, inicio }] })
    inicio += texto.length
  })
  return filas
}

export function pintarLibreto(ctx: CanvasRenderingContext2D, cometa: Cometa, sitio: Punto, colores: Colores, medidas: { ancho: number; alto: number }, sinMayusculas: boolean): void {
  const filas = hacerFilas(cometa.pieza.renglones ?? [])
  ctx.save()
  ctx.font = `700 ${LETRA}px 'JetBrains Mono', monospace`
  ctx.textBaseline = 'middle'
  const paso = ctx.measureText('m').width
  const letras = Math.max(...filas.map(({ sangria, trozos }) => sangria + trozos.reduce((suma, { texto }) => suma + texto.length + 1, -1)))
  const [ancho, alto] = [letras * paso + MARGEN * 2, filas.length * RENGLON + MARGEN]
  const x = Math.min(medidas.ancho - ancho - 8, Math.max(8, sitio.x - ancho / 2))
  const y = Math.min(medidas.alto * 0.66 - alto, Math.max(34, sitio.y - alto / 2))
  ctx.beginPath()
  ctx.roundRect(x, y, ancho, alto, 14)
  ctx.fillStyle = 'rgb(5 9 24 / 84%)'
  ctx.fill()
  ctx.lineWidth = 3
  ctx.strokeStyle = colores.aviso
  ctx.stroke()
  filas.forEach(({ sangria, trozos }, n) => {
    let columna = sangria
    const centro = y + MARGEN / 2 + RENGLON * (n + 0.5)
    for (const { texto, inicio } of trozos) {
      const tipos = colorear(texto).flatMap((trozo) => [...trozo.texto].map(() => trozo.tipo))
      for (let i = 0; i < texto.length; i++) {
        const letraX = x + MARGEN + (columna + i) * paso
        const toca = inicio + i === cometa.escrito
        if (toca) {
          ctx.fillStyle = colores.acento
          ctx.fillRect(letraX - 1, centro - RENGLON / 2 + 2, paso + 2, RENGLON - 4)
        }
        ctx.globalAlpha = inicio + i < cometa.escrito ? 0.28 : 1
        ctx.fillStyle = toca ? colores.oscuro : colores.tipos[tipos[i]]
        const letra = sinMayusculas ? texto[i].toLowerCase() : texto[i]
        // El espacio solo se marca cuando toca pulsarlo.
        ctx.fillText(letra === ' ' && toca ? '␣' : letra, letraX, centro + 1)
        ctx.globalAlpha = 1
      }
      columna += texto.length + 1
    }
  })
  ctx.restore()
}
