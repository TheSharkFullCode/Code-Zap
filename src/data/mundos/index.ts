// Lista de mundos en orden. Para añadir uno: créalo en su archivo y ponlo aquí.
import type { Mundo, Nivel } from '../../types/juego'
import { arrays } from './arrays'
import { basico } from './basico'
import { bucles } from './bucles'
import { proyectos } from './proyectos'
import { react } from './react'

export const MUNDOS: readonly Mundo[] = [basico, bucles, arrays, react, proyectos]

export function buscarNivel(id: string): { mundo: Mundo; nivel: Nivel; indice: number } | null {
  for (const mundo of MUNDOS) {
    const indice = mundo.niveles.findIndex((nivel) => nivel.id === id)
    if (indice >= 0) return { mundo, nivel: mundo.niveles[indice], indice }
  }
  return null
}

/** El nivel que sigue, saltando al mundo siguiente si hace falta. */
export function siguienteNivel(id: string): string | null {
  const todos = MUNDOS.flatMap((mundo) => mundo.niveles.map((nivel) => nivel.id))
  return todos[todos.indexOf(id) + 1] ?? null
}
