// Convierte las líneas de código en piezas: cada pieza será un cometa.
import type { Linea, Pieza } from '../types/juego'
import { tipoPrincipal } from './colorear'

const MINIMO = 3
const MAXIMO = 15
/** Un texto entre comillas solo se parte si pasa de aquí. */
const MAXIMO_TEXTO = 26
/** Puntos donde se puede partir una palabra larga sin que quede raro. */
const CORTES = /(?<=[({[,>])(?=.)|(?<!\.)(?=\.\w)|(?=<\/)/
const CORTES_URL = /(?<=\/\/)|(?=\.\w)/

interface Parte { texto: string; antes: string }

function partirLarga(palabra: string): string[] {
  if (palabra.length <= MAXIMO) return [palabra]
  const trozos = palabra.split(/("[^"]*")/).flatMap((parte) => {
    if (!parte.startsWith('"')) return parte.split(CORTES)
    return parte.length > MAXIMO_TEXTO ? parte.split(CORTES_URL) : [parte]
  })
  const partes: string[] = []
  for (const trozo of trozos.filter(Boolean)) {
    const ultima = partes.length - 1
    if (ultima >= 0 && partes[ultima].length + trozo.length <= MAXIMO) partes[ultima] += trozo
    else partes.push(trozo)
  }
  return partes
}

function separar(codigo: string): Parte[] {
  const sangria = codigo.match(/^\s*/)?.[0] ?? ''
  return codigo.trim().split(' ').flatMap((palabra, i) =>
    partirLarga(palabra).map((texto, j) => ({ texto, antes: j > 0 ? '' : i === 0 ? sangria : ' ' })))
}

/** Junta las partes muy cortas con su vecina para no lanzar cometas de una letra. */
function juntar(partes: Parte[]): Parte[] {
  const piezas: Parte[] = []
  for (const parte of partes) {
    const ultima = piezas.at(-1)
    const cabe = ultima && ultima.texto.length + parte.antes.length + parte.texto.length <= MAXIMO
    if (ultima && cabe && (ultima.texto.length < MINIMO || parte.texto.length < MINIMO)) {
      ultima.texto += parte.antes + parte.texto
    } else piezas.push({ ...parte })
  }
  return piezas
}

export function trocearLinea(codigo: string): Parte[] {
  return juntar(separar(codigo))
}

export function trocear(lineas: readonly Linea[]): Pieza[] {
  return lineas
    .flatMap(([codigo], linea) => trocearLinea(codigo).map((parte) => ({ ...parte, linea })))
    .map((parte, id) => ({ ...parte, id, tipo: tipoPrincipal(parte.texto) }))
}
