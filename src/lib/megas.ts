// Asteroides gigantes: un trozo de código entero que se escribe de principio a fin.
import { MEGA } from '../data/ajustes'
import { FACILES } from '../data/vocabulario'
import type { Gigante, Pieza, TrozoFila } from '../types/juego'
import { sacarPalabras } from './palabras'

export const esMega = (pieza: Pieza): boolean => pieza.gigante !== undefined

const sangriaDe = (linea: string): number => linea.length - linea.trimStart().length

/** Lo que se teclea de una línea: entera o, en modo palabras, solo sus palabras. El resto va sin inicio y se escribe solo. */
function trocearFila(linea: string, desde: number, soloPalabras: boolean): TrozoFila[] {
  if (!soloPalabras) return [{ texto: ' '.repeat(sangriaDe(linea)), inicio: null }, { texto: linea.trimStart(), inicio: desde }]
  const palabras = sacarPalabras([[linea, '']])
  if (palabras.length === 0) return [{ texto: linea, inicio: null }]
  let inicio = desde
  return palabras.flatMap(({ antes, texto, despues }) => {
    const fila: TrozoFila[] = [{ texto: antes, inicio: null }, { texto, inicio }, { texto: despues ?? '', inicio: null }]
    inicio += texto.length
    return fila
  })
}

const largoDe = (fila: readonly TrozoFila[]): number => fila.reduce((suma, { texto, inicio }) => suma + (inicio === null ? 0 : texto.length), 0)

/** desde: en qué línea del programa empieza, si es un trozo de él. */
export function crearMega(codigo: readonly string[], soloPalabras: boolean, titulo = '', desde = -1): Pieza {
  const margen = Math.min(...codigo.map(sangriaDe))
  let texto = ''
  const filas: TrozoFila[][] = []
  const grietas: number[] = []
  for (const linea of codigo) {
    const fila = trocearFila(linea.slice(margen), texto.length, soloPalabras)
    texto += fila.filter(({ inicio }) => inicio !== null).map((trozo) => trozo.texto).join('')
    if (largoDe(fila) > 0) grietas.push(texto.length)
    filas.push(fila.filter((trozo) => trozo.texto !== ''))
  }
  const tramos = filas.flat().flatMap(({ inicio }) => (inicio === null ? [] : [inicio]))
  const gigante: Gigante = { titulo, filas, tramos, grietas, lineas: [desde, desde + codigo.length] }
  return { id: 0, texto, gigante, linea: desde, antes: '', tipo: 'funcion' }
}

/** Los de supervivencia: si el programa da pocas palabras, lleva un comentario con otras cortas. */
export function crearMegaSuelto(codigo: readonly string[], soloPalabras: boolean, azar = Math.random): Pieza {
  const faltan = soloPalabras ? MEGA.palabras - sacarPalabras(codigo.map((linea) => [linea, ''])).length : 0
  if (faltan <= 0) return crearMega(codigo, soloPalabras)
  const extra = Array.from({ length: faltan }, () => FACILES[Math.floor(azar() * FACILES.length)].texto)
  return crearMega([...codigo, `// ${extra.join(' ')}`], soloPalabras)
}

/** Reparte los megas a partes iguales; el último sale al final del todo. Los id se rehacen. */
export function repartirMegas(piezas: readonly Pieza[], megas: readonly Pieza[]): Pieza[] {
  const tramo = piezas.length / megas.length
  return megas
    .flatMap((mega, i) => [...piezas.slice(Math.round(i * tramo), Math.round((i + 1) * tramo)), mega])
    .map((pieza, id) => ({ ...pieza, id }))
}

/** En qué letra empieza la palabra o la línea que se está escribiendo. */
export function inicioTramo({ gigante }: Pieza, escrito: number): number {
  return gigante?.tramos.findLast((inicio) => inicio <= escrito) ?? 0
}

/** Hasta dónde llega la línea que se está escribiendo. */
export function finLinea({ gigante, texto }: Pieza, escrito: number): number {
  return gigante?.grietas.find((fin) => fin > escrito) ?? texto.length
}
