// Asteroides gigantes: una pieza con varios renglones, que se escribe entera de principio a fin.
import { MEGA } from '../data/ajustes'
import type { Programa } from '../data/megas'
import { FACILES } from '../data/vocabulario'
import type { Pieza } from '../types/juego'
import { sacarPalabras } from './palabras'

export const esMega = (pieza: Pieza): boolean => pieza.renglones !== undefined

/** Las palabras del programa y, si son pocas, otras cortas hasta llegar al mínimo. */
function palabrasDe(programa: Programa, azar: () => number): string[] {
  const palabras = sacarPalabras(programa.map((codigo) => [codigo, ''])).map(({ texto }) => texto).slice(0, MEGA.palabras.maximo)
  while (palabras.length < MEGA.palabras.minimo) {
    const libres = FACILES.filter(({ texto }) => !palabras.includes(texto))
    palabras.push(libres[Math.floor(azar() * libres.length)].texto)
  }
  return palabras
}

/** El texto es siempre la suma de los renglones. En modo palabras, cada palabra es un renglón. */
export function crearMega(programa: Programa, soloPalabras: boolean, azar = Math.random): Pieza {
  const renglones = soloPalabras ? palabrasDe(programa, azar) : [...programa]
  return { id: 0, texto: renglones.join(''), renglones, linea: -1, antes: '', tipo: 'funcion', facil: true }
}

/** Reparte los megas a partes iguales; el último sale al final del todo. Los id se rehacen. */
export function repartirMegas(piezas: readonly Pieza[], megas: readonly Pieza[]): Pieza[] {
  const tramo = piezas.length / megas.length
  return megas
    .flatMap((mega, i) => [...piezas.slice(Math.round(i * tramo), Math.round((i + 1) * tramo)), mega])
    .map((pieza, id) => ({ ...pieza, id }))
}

/** En qué letra empieza el renglón que se está escribiendo. */
export function inicioRenglon({ renglones = [] }: Pieza, escrito: number): number {
  let inicio = 0
  for (const renglon of renglones) {
    if (escrito < inicio + renglon.length) return inicio
    inicio += renglon.length
  }
  return inicio
}
