// Separa una línea de código en trozos y dice de qué tipo es cada uno, para pintarlos de su color.
import type { TipoPieza } from '../types/juego'

export interface Trozo { texto: string; tipo: TipoPieza }

const PALABRAS = new Set(('const let var function return if else for while of in import export default from async await ' +
  'try catch finally throw new true false null undefined typeof break continue').split(' '))
const PATRON = /("[^"]*"?|'[^']*'?)|(<\/?[A-Za-z][\w]*|\/?>(?=$|[^=\s\d]))|(\d+(?:\.\d+)?)|([A-Za-z_$ñÑ][\w$ñÑ]*)|(\s+)|(.)/g
const PRIORIDAD: readonly TipoPieza[] = ['palabra', 'etiqueta', 'funcion', 'texto', 'numero', 'nombre', 'simbolo']

export function colorear(codigo: string): Trozo[] {
  const trozos: Trozo[] = []
  for (const parte of codigo.matchAll(PATRON)) {
    const [texto, cadena, etiqueta, numero, nombre] = parte
    let tipo: TipoPieza = 'simbolo'
    if (cadena) tipo = 'texto'
    else if (etiqueta) tipo = /[A-Za-z]/.test(etiqueta) ? 'etiqueta' : 'simbolo'
    else if (numero) tipo = 'numero'
    else if (nombre) {
      if (PALABRAS.has(nombre)) tipo = 'palabra'
      else tipo = codigo[parte.index + texto.length] === '(' ? 'funcion' : 'nombre'
    }
    trozos.push({ texto, tipo })
  }
  return trozos
}

/** El tipo que manda en un trozo con varias cosas mezcladas. */
export function tipoPrincipal(codigo: string): TipoPieza {
  const tipos = new Set(colorear(codigo).filter((x) => x.texto.trim()).map((x) => x.tipo))
  return PRIORIDAD.find((tipo) => tipos.has(tipo)) ?? 'simbolo'
}
