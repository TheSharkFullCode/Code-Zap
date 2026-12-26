// Modo palabras: de cada línea se escriben solo las palabras que no son muy largas. Los símbolos y números se ponen solos.
import type { Linea, Pieza } from '../types/juego'
import { LETRAS_MAXIMAS } from '../data/ajustes'
import { colorear, tipoPrincipal } from './colorear'

const PALABRA = /[A-Za-z]{2,15}/g

/** El color de una palabra depende de lo que la rodea: console.log( no es lo mismo que log. */
function tipoEn(codigo: string, inicio: number): Pieza['tipo'] {
  let sitio = 0
  for (const trozo of colorear(codigo)) {
    sitio += trozo.texto.length
    if (inicio < sitio) return trozo.tipo
  }
  return tipoPrincipal(codigo)
}

export function sacarPalabras(lineas: readonly Linea[]): Pieza[] {
  const piezas: Pieza[] = []
  lineas.forEach(([codigo], linea) => {
    let hasta = 0
    for (const { 0: texto, index } of codigo.matchAll(PALABRA)) {
      if (texto.length > LETRAS_MAXIMAS) continue
      const tipo = tipoEn(codigo, index)
      // Lo que va entre comillas no es programación: se escribe solo.
      if (tipo === 'texto') continue
      piezas.push({ id: piezas.length, texto, linea, antes: codigo.slice(hasta, index), tipo })
      hasta = index + texto.length
    }
    const ultima = piezas.at(-1)
    if (hasta > 0 && ultima) ultima.despues = codigo.slice(hasta)
  })
  return piezas
}
