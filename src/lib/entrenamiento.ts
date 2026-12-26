// Elige las piezas del entrenamiento de dedos y del modo supervivencia.
import { PIEZAS_ENTRENAMIENTO, PIEZAS_SUPERVIVENCIA } from '../data/ajustes'
import { FACILES, LARGAS } from '../data/vocabulario'
import type { DatoTecla, Pieza } from '../types/juego'

const MIN_PULSACIONES = 5

export function porcentajeFallo({ bien, mal }: DatoTecla): number {
  const total = bien + mal
  return total > 0 ? mal / total : 0
}

/** En modo palabras solo cuentan las letras, y la mayúscula es la misma tecla que la minúscula. */
export function soloLetras(teclas: Record<string, DatoTecla>): Record<string, DatoTecla> {
  const letras: Record<string, DatoTecla> = {}
  for (const [tecla, { bien, mal }] of Object.entries(teclas)) {
    const letra = tecla.toLowerCase()
    if (!/^[a-z]$/.test(letra)) continue
    letras[letra] = { bien: (letras[letra]?.bien ?? 0) + bien, mal: (letras[letra]?.mal ?? 0) + mal }
  }
  return letras
}

export function teclasFlojas(teclas: Record<string, DatoTecla>, cuantas = 6): string[] {
  return Object.entries(teclas)
    .filter(([, dato]) => dato.mal > 0 && dato.bien + dato.mal >= MIN_PULSACIONES)
    .sort(([, a], [, b]) => porcentajeFallo(b) - porcentajeFallo(a))
    .slice(0, cuantas)
    .map(([tecla]) => tecla)
}

/** Las piezas con más teclas flojas, sin repetir texto. Sin datos todavía, salen al azar. */
export function crearEntrenamiento(todas: readonly Pieza[], teclas: Record<string, DatoTecla>, azar = Math.random, sinMayusculas = false): Pieza[] {
  const flojas = new Set(teclasFlojas(teclas))
  const unicas = sinRepetir(todas)
  const peso = (texto: string) => [...texto].filter((letra) => flojas.has(letra) || (sinMayusculas && flojas.has(letra.toLowerCase()))).length / texto.length
  return unicas
    .map((pieza) => ({ pieza, orden: peso(pieza.texto) + azar() * 0.25 }))
    .sort((a, b) => b.orden - a.orden)
    .slice(0, PIEZAS_ENTRENAMIENTO)
    .map(({ pieza }, id) => ({ ...pieza, id, linea: id, antes: '', despues: undefined }))
}

/** El vocabulario de programación como piezas sueltas. */
export const sacarVocabulario = (): Pieza[] => [...FACILES, ...LARGAS].map((palabra, id) => ({ ...palabra, id, linea: id, antes: '' }))

const sinRepetir = (piezas: readonly Pieza[]): Pieza[] => [...new Map(piezas.map((pieza) => [pieza.texto, pieza])).values()]

export const barajar = <T>(lista: readonly T[], azar = Math.random): T[] =>
  lista.map((cosa) => ({ cosa, orden: azar() })).sort((a, b) => a.orden - b.orden).map(({ cosa }) => cosa)

/** Baraja todas las palabras, sin repetir ninguna hasta que han salido todas. */
export function crearSupervivencia(todas: readonly Pieza[], azar = Math.random): Pieza[] {
  const unicas = sinRepetir(todas)
  const piezas: Pieza[] = []
  while (todas.length > 0 && piezas.length < PIEZAS_SUPERVIVENCIA) piezas.push(...barajar(unicas, azar))
  return piezas.slice(0, PIEZAS_SUPERVIVENCIA).map((pieza, id) => ({ ...pieza, id, linea: id, antes: '', despues: undefined }))
}
