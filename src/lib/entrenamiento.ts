// Entrenamiento de dedos: elige piezas de código con las teclas que más fallas.
import { PIEZAS_ENTRENAMIENTO } from '../data/ajustes'
import type { DatoTecla, Pieza } from '../types/juego'

const MIN_PULSACIONES = 5

export function porcentajeFallo({ bien, mal }: DatoTecla): number {
  const total = bien + mal
  return total > 0 ? mal / total : 0
}

export function teclasFlojas(teclas: Record<string, DatoTecla>, cuantas = 6): string[] {
  return Object.entries(teclas)
    .filter(([, dato]) => dato.mal > 0 && dato.bien + dato.mal >= MIN_PULSACIONES)
    .sort(([, a], [, b]) => porcentajeFallo(b) - porcentajeFallo(a))
    .slice(0, cuantas)
    .map(([tecla]) => tecla)
}

/** Las piezas con más teclas flojas, sin repetir texto. Sin datos todavía, salen al azar. */
export function crearEntrenamiento(todas: readonly Pieza[], teclas: Record<string, DatoTecla>, azar = Math.random): Pieza[] {
  const flojas = new Set(teclasFlojas(teclas))
  const unicas = [...new Map(todas.map((pieza) => [pieza.texto, pieza])).values()]
  const peso = (texto: string) => [...texto].filter((letra) => flojas.has(letra)).length / texto.length
  return unicas
    .map((pieza) => ({ pieza, orden: peso(pieza.texto) + azar() * 0.25 }))
    .sort((a, b) => b.orden - a.orden)
    .slice(0, PIEZAS_ENTRENAMIENTO)
    .map(({ pieza }, id) => ({ ...pieza, id, linea: id, antes: '' }))
}
