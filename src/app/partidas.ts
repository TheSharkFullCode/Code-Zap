// Prepara cada tipo de partida y reparte los premios al terminar.
import { SUPERVIVENCIA } from '../data/modos'
import { buscarNivel, MUNDOS } from '../data/mundos'
import { crearEntrenamiento, crearSupervivencia, soloLetras } from '../lib/entrenamiento'
import type { ModoBatalla } from '../lib/motor/tipos'
import { calcularRango, type Rango } from '../lib/rangos'
import { sacarPalabras } from '../lib/palabras'
import { trocear } from '../lib/trocear'
import { guardarMarca, leerProgreso, sumarExperiencia } from '../store/progreso'
import type { Pieza, Resumen, Tema } from '../types/juego'

/** Un nivel, el entrenamiento de dedos o la supervivencia. */
export type Partida = { tipo: 'nivel'; id: string } | { tipo: 'dedos' } | { tipo: 'supervivencia' }
export interface Montaje { titulo: string; piezas: readonly Pieza[]; tema: Tema; modo: ModoBatalla; lineas: readonly string[] }
export interface Premio { record: boolean; ascenso: Rango | null }

export function montar(partida: Partida): Montaje | null {
  const { escritura, teclas } = leerProgreso()
  const palabras = escritura === 'palabras'
  const cortar = palabras ? sacarPalabras : trocear
  if (partida.tipo === 'nivel') {
    const encontrado = buscarNivel(partida.id)
    if (!encontrado) return null
    const { nivel, mundo } = encontrado
    return { titulo: nivel.titulo, piezas: cortar(nivel.lineas), tema: mundo.tema, modo: nivel.jefe ? 'jefe' : 'normal', lineas: nivel.lineas.map(([codigo]) => codigo) }
  }
  const todas = cortar(MUNDOS.flatMap((mundo) => mundo.niveles).flatMap((nivel) => nivel.lineas))
  if (partida.tipo === 'dedos') return { titulo: 'Entrenamiento', piezas: crearEntrenamiento(todas, palabras ? soloLetras(teclas) : teclas, Math.random, palabras), tema: 'selva', modo: 'normal', lineas: [] }
  return { titulo: 'Supervivencia', piezas: crearSupervivencia(todas), tema: 'tecno', modo: 'supervivencia', lineas: [] }
}

export function premiar(partida: Partida, resumen: Resumen): Premio {
  const { xp, marcas } = leerProgreso()
  const { estrellas, puntos, ppm, precision, victoria } = resumen
  const clave = partida.tipo === 'nivel' ? partida.id : partida.tipo === 'supervivencia' ? SUPERVIVENCIA : null
  const cuenta = clave !== null && (victoria || partida.tipo === 'supervivencia')
  const record = cuenta && puntos > (marcas[clave]?.puntos ?? 0)
  if (cuenta) guardarMarca(clave, { estrellas, puntos, ppm, precision })
  sumarExperiencia(puntos)
  const [antes, ahora] = [calcularRango(xp).actual, calcularRango(leerProgreso().xp).actual]
  return { record, ascenso: ahora === antes ? null : ahora }
}
