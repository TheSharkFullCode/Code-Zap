// El código que llevan encima los asteroides gigantes: se ve entero y lo que ya has escrito queda marcado.
import { colorear } from '../../../lib/colorear'
import { estaEscondida } from '../../../lib/memoria'
import type { Cometa } from '../../../lib/motor/tipos'
import type { Gigante } from '../../../types/juego'
import type { Colores } from './colores'
import type { Punto } from './particulas'

/** Letra grande si hay pocas líneas; algo menor si el trozo es largo. */
const TAMANOS = [{ hasta: 6, letra: 28, renglon: 40 }, { hasta: Infinity, letra: 23, renglon: 32 }] as const
const MARGEN = 20
const TITULO = 26
const NOTA = { letra: 21, alto: 42 } as const
/** El cartel no baja de aquí para no tapar al piloto, y no sube de aquí para que se vea al villano. */
const LIMITES = { abajo: 0.66, arriba: 150 } as const
const HECHO = 'rgb(80 230 150 / 22%)'

function pintarFila(ctx: CanvasRenderingContext2D, fila: Gigante['filas'][number], previas: number, cometa: Cometa, caja: { x: number; y: number; paso: number; alto: number }, colores: Colores, sinMayusculas: boolean, pista: boolean): number {
  const tipos = colorear(fila.map(({ texto }) => texto).join('')).flatMap(({ texto, tipo }) => [...texto].map(() => tipo))
  let [columna, tecleadas] = [0, previas]
  for (const { texto, inicio } of fila) {
    for (const caracter of texto) {
      const x = caja.x + columna * caja.paso
      const toca = inicio !== null && tecleadas === cometa.escrito
      // Lo que se escribe solo se da por hecho al terminar la palabra anterior.
      const hecho = inicio === null ? cometa.escrito > 0 && cometa.escrito >= tecleadas : tecleadas < cometa.escrito
      if (toca || (hecho && caracter !== ' ')) {
        ctx.fillStyle = toca ? colores.acento : HECHO
        ctx.fillRect(x - 0.5, caja.y - caja.alto / 2 + 2, caja.paso + 1, caja.alto - 4)
      }
      ctx.globalAlpha = inicio === null && !hecho ? 0.45 : 1
      ctx.fillStyle = toca ? colores.oscuro : colores.tipos[tipos[columna]]
      const letra = sinMayusculas && inicio !== null ? caracter.toLowerCase() : caracter
      const falta = inicio !== null && !hecho && !(toca && pista) && estaEscondida(cometa.pieza, tecleadas)
      if (falta && !toca) ctx.fillStyle = colores.aviso
      // El espacio solo se marca cuando toca pulsarlo. Lo que hay que recordar es un hueco.
      ctx.fillText(falta ? (toca ? '?' : '_') : letra === ' ' && toca ? '␣' : letra, x, caja.y + 1)
      ctx.globalAlpha = 1
      columna++
      if (inicio !== null) tecleadas++
    }
  }
  return tecleadas
}

/** Lo que hace la línea recién escrita, en una franja con su centro en x y su borde de arriba en y. */
export function pintarNota(ctx: CanvasRenderingContext2D, nota: string, sitio: Punto, visible: number, colores: Colores, anchoEscena: number): void {
  ctx.save()
  ctx.globalAlpha = visible
  ctx.font = `600 ${NOTA.letra}px 'Space Grotesk', sans-serif`
  ctx.textBaseline = 'middle'
  const texto = `💬 ${nota}`
  const ancho = Math.min(anchoEscena - 16, ctx.measureText(texto).width + MARGEN * 2)
  const x = Math.min(anchoEscena - ancho - 8, Math.max(8, sitio.x - ancho / 2))
  ctx.beginPath()
  ctx.roundRect(x, sitio.y, ancho, NOTA.alto, 12)
  ctx.fillStyle = 'rgb(8 40 34 / 94%)'
  ctx.fill()
  ctx.lineWidth = 2
  ctx.strokeStyle = colores.bien
  ctx.stroke()
  ctx.fillStyle = colores.texto
  ctx.fillText(texto, x + MARGEN, sitio.y + NOTA.alto / 2 + 1, ancho - MARGEN * 2)
  ctx.restore()
}

/** Devuelve el centro del borde de abajo del cartel, donde va la nota. */
export function pintarLibreto(ctx: CanvasRenderingContext2D, cometa: Cometa, sitio: Punto, colores: Colores, medidas: { ancho: number; alto: number }, { sinMayusculas, pista }: { sinMayusculas: boolean; pista: boolean }): Punto {
  const { gigante } = cometa.pieza
  if (!gigante) return sitio
  const { filas } = gigante
  const titulo = gigante.huecos ? `🧠 DE MEMORIA · ${gigante.titulo}` : gigante.titulo
  const tamano = TAMANOS.find(({ hasta }) => filas.length <= hasta) ?? TAMANOS[1]
  ctx.save()
  ctx.font = `700 ${tamano.letra}px 'JetBrains Mono', monospace`
  ctx.textBaseline = 'middle'
  const pasoNormal = ctx.measureText('m').width
  const letras = Math.max(titulo.length, ...filas.map((fila) => fila.reduce((suma, { texto }) => suma + texto.length, 0)))
  // En ventanas estrechas la letra encoge hasta que la línea más larga cabe entera.
  const escala = Math.min(1, (medidas.ancho - 16 - MARGEN * 2) / (letras * pasoNormal))
  const [paso, renglon] = [pasoNormal * escala, tamano.renglon * escala]
  ctx.font = `700 ${tamano.letra * escala}px 'JetBrains Mono', monospace`
  const cabecera = titulo ? TITULO : 0
  const [ancho, alto] = [letras * paso + MARGEN * 2, filas.length * renglon + MARGEN + cabecera]
  const x = Math.min(medidas.ancho - ancho - 8, Math.max(8, sitio.x - ancho / 2))
  const y = Math.max(34, Math.min(medidas.alto * LIMITES.abajo - alto, Math.max(LIMITES.arriba, sitio.y - alto / 2)))
  ctx.beginPath()
  ctx.roundRect(x, y, ancho, alto, 14)
  ctx.fillStyle = 'rgb(5 9 24 / 86%)'
  ctx.fill()
  ctx.lineWidth = 3
  ctx.strokeStyle = colores.aviso
  ctx.stroke()
  let tecleadas = 0
  filas.forEach((fila, n) => {
    const centro = y + cabecera + MARGEN / 2 + renglon * (n + 0.5)
    tecleadas = pintarFila(ctx, fila, tecleadas, cometa, { x: x + MARGEN, y: centro, paso, alto: renglon }, colores, sinMayusculas, pista)
  })
  if (titulo) {
    ctx.font = "700 15px 'JetBrains Mono', monospace"
    ctx.fillStyle = colores.aviso
    ctx.fillText(titulo, x + MARGEN, y + TITULO / 2 + 5)
  }
  ctx.restore()
  return { x: x + ancho / 2, y: y + alto + 6 }
}
