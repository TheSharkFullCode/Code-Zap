// Monta un desafío: cometas con las piezas de cada parte y, detrás, el villano con esa parte del código entera.
import { DESAFIO, MEZCLA_FACILES } from '../data/ajustes'
import type { Linea, Pieza } from '../types/juego'
import { mezclarFaciles } from './faciles'
import { crearMega } from './megas'
import { contiene, esconder } from './memoria'
import { sacarPalabras } from './palabras'
import { trocear } from './trocear'

/** Parte el programa en dos o tres trozos parecidos, cortando donde menos se rompe un bloque. Devuelve dónde empieza cada uno. */
export function partir(codigo: readonly string[]): number[] {
  const partes = codigo.length <= DESAFIO.lineasParaDos ? 2 : 3
  const coste = (corte: number, ideal: number) => {
    const linea = codigo[corte]
    const cierra = /^\s*[})\]]|^\s*<\//.test(linea) ? DESAFIO.costeCierre : 0
    return (linea.length - linea.trimStart().length) * DESAFIO.costeSangria + cierra + Math.abs(corte - ideal)
  }
  const cortes = [0]
  for (let i = 1; i < partes; i++) {
    const ideal = (codigo.length * i) / partes
    const quedan = partes - i
    const posibles = codigo.map((_, corte) => corte).filter((corte) => corte >= cortes[i - 1] + DESAFIO.lineasMinimas && corte <= codigo.length - quedan * DESAFIO.lineasMinimas && Math.abs(corte - ideal) <= DESAFIO.holgura)
    cortes.push(posibles.reduce((mejor, corte) => (coste(corte, ideal) < coste(mejor, ideal) ? corte : mejor)))
  }
  return cortes
}

/** Unas pocas piezas distintas, repartidas por todo el trozo. El resto se escribe en el gigante. */
function elegir(piezas: readonly Pieza[]): Pieza[] {
  const unicas = [...new Map(piezas.map((pieza) => [pieza.texto, pieza])).values()]
  const cuantas = Math.min(unicas.length, DESAFIO.cometasPorParte)
  return Array.from({ length: cuantas }, (_, i) => unicas[Math.floor((i * unicas.length) / cuantas)])
}

/** memoria: a los gigantes les faltan palabras, y los cometas no las chivan. */
export function crearDesafio(lineas: readonly Linea[], soloPalabras: boolean, azar = Math.random, memoria = false): Pieza[] {
  const codigo = lineas.map(([texto]) => texto)
  const cortes = partir(codigo)
  const piezas = soloPalabras ? sacarPalabras(lineas) : trocear(lineas)
  return cortes
    .flatMap((desde, i) => {
      const hasta = cortes[i + 1] ?? codigo.length
      const entero = crearMega(codigo.slice(desde, hasta), soloPalabras, { titulo: `PARTE ${i + 1} DE ${cortes.length}`, desde, notas: lineas.slice(desde, hasta).map(([, nota]) => nota) })
      const { pieza: gigante, escondidas } = memoria ? esconder(entero, azar) : { pieza: entero, escondidas: [] }
      const cometas = elegir(piezas.filter(({ linea, texto }) => linea >= desde && linea < hasta && !contiene(texto, escondidas)))
      const mezcla = soloPalabras && !memoria ? mezclarFaciles(cometas, azar, MEZCLA_FACILES.topeNivel / cortes.length) : cometas
      return [...mezcla, gigante]
    })
    .map((pieza, id) => ({ ...pieza, id }))
}
