// Reto de memoria: esconde palabras del código de un gigante para escribirlas de cabeza.
import { MEMORIA } from '../data/ajustes'
import { FACILES, LARGAS } from '../data/vocabulario'
import type { Hueco, Pieza } from '../types/juego'
import { colorear } from './colorear'

const PALABRA = /[A-Za-z]{2,}/g
const VOCABULARIO = new Set([...FACILES, ...LARGAS].map(({ texto }) => texto))

/** Las palabras que se teclean de un gigante y dónde está cada una. Lo que va entre comillas no cuenta: no es programación. */
function buscarPalabras({ gigante }: Pieza): { texto: string; hueco: Hueco }[] {
  return (gigante?.filas ?? []).flatMap((fila) => {
    const tipos = colorear(fila.map(({ texto }) => texto).join('')).flatMap(({ texto, tipo }) => [...texto].map(() => tipo))
    let columna = 0
    return fila.flatMap(({ texto, inicio }) => {
      const suyas = inicio === null ? [] : [...texto.matchAll(PALABRA)]
        .filter(({ index }) => tipos[columna + index] !== 'texto')
        .map(({ 0: palabra, index }) => ({ texto: palabra, hueco: [(inicio ?? 0) + index, (inicio ?? 0) + index + palabra.length] as const }))
      columna += texto.length
      return suyas
    })
  })
}

/** Esconde unas cuantas palabras, cada una en todos los sitios donde sale: si no, bastaría con mirar la de al lado. */
export function esconder(pieza: Pieza, azar = Math.random): { pieza: Pieza; escondidas: readonly string[] } {
  const palabras = buscarPalabras(pieza)
  const conocidas = palabras.filter(({ texto }) => VOCABULARIO.has(texto))
  const candidatas = [...new Set((conocidas.length > 0 ? conocidas : palabras).map(({ texto }) => texto))]
  const cuantas = Math.max(1, Math.round(candidatas.length * MEMORIA.parte))
  const escondidas: string[] = []
  while (escondidas.length < cuantas && candidatas.length > 0) escondidas.push(...candidatas.splice(Math.floor(azar() * candidatas.length), 1))
  if (!pieza.gigante || escondidas.length === 0) return { pieza, escondidas }
  const huecos = palabras.filter(({ texto }) => escondidas.includes(texto)).map(({ hueco }) => hueco)
  return { pieza: { ...pieza, gigante: { ...pieza.gigante, huecos } }, escondidas }
}

/** ¿Esta letra hay que saberla de memoria? */
export const estaEscondida = ({ gigante }: Pieza, letra: number): boolean => gigante?.huecos?.some(([desde, hasta]) => letra >= desde && letra < hasta) ?? false

/** ¿El trozo contiene, como palabra suelta, alguna de estas? */
export const contiene = (texto: string, palabras: readonly string[]): boolean => (texto.match(PALABRA) ?? []).some((palabra) => palabras.includes(palabra))
