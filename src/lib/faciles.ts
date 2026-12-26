// Mezcla palabras fáciles entre las piezas del código, en sitios al azar.
import { MEZCLA_FACILES } from '../data/ajustes'
import { FACILES } from '../data/vocabulario'
import type { Pieza } from '../types/juego'

/** El código conserva su orden; las fáciles no son de ninguna línea. Los id se rehacen: el motor los usa como posición.
 * tope: cuántas fáciles salen, de media, como mucho. */
export function mezclarFaciles(piezas: readonly Pieza[], azar = Math.random, tope = Infinity): Pieza[] {
  const suerte = Math.min(MEZCLA_FACILES.suerte, tope / (piezas.length * MEZCLA_FACILES.hasta))
  let bolsa: (typeof FACILES)[number][] = []
  // Como una baraja: no se repite ninguna hasta que han salido todas.
  const sacar = () => {
    if (bolsa.length === 0) bolsa = [...FACILES]
    return bolsa.splice(Math.floor(azar() * bolsa.length), 1)[0]
  }
  return piezas
    .flatMap((pieza) => {
      const cuantas = Array.from({ length: MEZCLA_FACILES.hasta }, azar).filter((n) => n < suerte).length
      return [...Array.from({ length: cuantas }, () => ({ ...sacar(), id: 0, linea: -1, antes: '', facil: true })), pieza]
    })
    .map((pieza, id) => ({ ...pieza, id }))
}
